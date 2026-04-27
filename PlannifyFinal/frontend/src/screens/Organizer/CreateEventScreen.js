// ============================================================
// src/screens/Organizer/CreateEventScreen.js
// Fixed: pre-fills all fields correctly when editing
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Alert,
  KeyboardAvoidingView, Platform, StyleSheet, Modal,
  TextInput, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS, EVENT_CATEGORIES } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import InputField   from '../../components/InputField';
import CustomButton from '../../components/CustomButton';
import { createEvent, updateEvent } from '../../services/eventService';
import { generateEventDescription } from '../../services/aiService';
import { format } from 'date-fns';

// Helper to convert Firestore Timestamp or Date to YYYY-MM-DD string
const toDateString = (dateInput) => {
  if (!dateInput) return '';
  try {
    const d = dateInput?.toDate ? dateInput.toDate() : new Date(dateInput);
    return format(d, 'yyyy-MM-dd');
  } catch { return ''; }
};

// ---- 24-hour Time Picker Modal ----
const TimePicker = ({ visible, value, onConfirm, onCancel }) => {
  const [hour,   setHour]   = useState(value ? parseInt(value.split(':')[0]) : 9);
  const [minute, setMinute] = useState(value ? parseInt(value.split(':')[1]) : 0);
  const hours   = Array.from({ length: 24 }, (_, i) => i);
  const minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  const pad     = n => String(n).padStart(2, '0');

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={tpS.overlay}>
        <View style={tpS.container}>
          <LinearGradient colors={[COLORS.secondary, '#1A2151']} style={tpS.header}>
            <Text style={tpS.title}>Select Time (24-hour)</Text>
            <Text style={tpS.preview}>{pad(hour)}:{pad(minute)}</Text>
            <Text style={tpS.ampm}>
              {hour === 0 ? '12:'+pad(minute)+' AM' : hour < 12 ? pad(hour)+':'+pad(minute)+' AM' : hour === 12 ? '12:'+pad(minute)+' PM' : pad(hour-12)+':'+pad(minute)+' PM'}
            </Text>
          </LinearGradient>
          <View style={tpS.cols}>
            <View style={tpS.col}>
              <Text style={tpS.colLabel}>Hour (00–23)</Text>
              <ScrollView style={tpS.scroll} showsVerticalScrollIndicator={false}>
                {hours.map(h => (
                  <TouchableOpacity key={h} onPress={() => setHour(h)}
                    style={[tpS.item, hour === h && tpS.itemActive]}>
                    <Text style={[tpS.itemTxt, hour === h && tpS.itemTxtActive]}>{pad(h)}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <Text style={tpS.colon}>:</Text>
            <View style={tpS.col}>
              <Text style={tpS.colLabel}>Minute</Text>
              <ScrollView style={tpS.scroll} showsVerticalScrollIndicator={false}>
                {minutes.map(m => (
                  <TouchableOpacity key={m} onPress={() => setMinute(m)}
                    style={[tpS.item, minute === m && tpS.itemActive]}>
                    <Text style={[tpS.itemTxt, minute === m && tpS.itemTxtActive]}>{pad(m)}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
          <View style={tpS.period}>
            <Text style={tpS.periodTxt}>
              {hour < 6 ? '🌙 Night' : hour < 12 ? '🌅 Morning' : hour < 17 ? '☀️ Afternoon' : hour < 20 ? '🌆 Evening' : '🌙 Night'}
            </Text>
          </View>
          <View style={tpS.actions}>
            <TouchableOpacity onPress={onCancel}  style={tpS.cancelBtn}><Text style={tpS.cancelTxt}>Cancel</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => onConfirm(pad(hour)+':'+pad(minute))} style={tpS.confirmBtn}><Text style={tpS.confirmTxt}>Set Time ✓</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const tpS = StyleSheet.create({
  overlay:    { flex:1, backgroundColor:'rgba(0,0,0,0.6)', justifyContent:'flex-end' },
  container:  { backgroundColor:COLORS.white, borderTopLeftRadius:24, borderTopRightRadius:24, overflow:'hidden' },
  header:     { padding:SPACING.lg, alignItems:'center' },
  title:      { fontSize:FONTS.md, fontWeight:FONTS.bold, color:'rgba(255,255,255,0.7)', marginBottom:4 },
  preview:    { fontSize:52, fontWeight:'900', color:COLORS.white, letterSpacing:4 },
  ampm:       { fontSize:FONTS.sm, color:COLORS.primary, marginTop:4 },
  cols:       { flexDirection:'row', alignItems:'center', justifyContent:'center', padding:SPACING.lg },
  col:        { alignItems:'center', width:110 },
  colLabel:   { fontSize:FONTS.xs, color:COLORS.gray, fontWeight:FONTS.bold, marginBottom:SPACING.sm },
  scroll:     { height:200 },
  item:       { paddingVertical:10, paddingHorizontal:SPACING.lg, borderRadius:RADIUS.md, alignItems:'center', marginBottom:2, minWidth:70 },
  itemActive: { backgroundColor:COLORS.primary },
  itemTxt:    { fontSize:FONTS.xl, color:COLORS.secondary, fontWeight:FONTS.medium },
  itemTxtActive:{ color:COLORS.white, fontWeight:FONTS.extraBold },
  colon:      { fontSize:44, fontWeight:'900', color:COLORS.primary, marginHorizontal:SPACING.md, marginTop:SPACING.xl },
  period:     { alignItems:'center', paddingVertical:SPACING.sm, backgroundColor:COLORS.offWhite },
  periodTxt:  { fontSize:FONTS.md, color:COLORS.darkGray, fontWeight:FONTS.medium },
  actions:    { flexDirection:'row', padding:SPACING.lg, gap:SPACING.sm },
  cancelBtn:  { flex:1, padding:14, borderRadius:RADIUS.md, alignItems:'center', backgroundColor:COLORS.offWhite },
  cancelTxt:  { color:COLORS.darkGray, fontWeight:FONTS.bold },
  confirmBtn: { flex:1, padding:14, borderRadius:RADIUS.md, alignItems:'center', backgroundColor:COLORS.primary },
  confirmTxt: { color:COLORS.white, fontWeight:FONTS.bold },
});

const getCategoryImage = (cat) => {
  const imgs = {
    music: 'https://images.unsplash.com/photo-1501386761578-eaa54b5b41da?w=800&q=80',
    sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&q=80',
    tech: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
    arts: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800&q=80',
    food: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80',
    education: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=800&q=80',
    business: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80',
    comedy: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=800&q=80',
    other: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80',
  };
  return imgs[cat] || imgs.other;
};

export default function CreateEventScreen({ route, navigation }) {
  const { user, userProfile } = useAuth();
  const existing = route.params?.event;

  // Pre-fill all fields when editing
  const [title,    setTitle]    = useState(existing?.title        || '');
  const [desc,     setDesc]     = useState(existing?.description  || '');
  const [date,     setDate]     = useState(existing ? toDateString(existing.date) : '');
  const [time,     setTime]     = useState(existing?.time         || '');
  const [venue,    setVenue]    = useState(existing?.venue        || '');
  const [category, setCategory] = useState(existing?.category     || 'other');
  const [price,    setPrice]    = useState(existing?.ticketPrice  != null ? String(existing.ticketPrice)  : '0');
  const [tickets,  setTickets]  = useState(existing?.totalTickets != null ? String(existing.totalTickets) : '');
  const [imageUrl, setImageUrl] = useState(existing?.imageUrl     || '');

  const [errors,   setErrors]   = useState({});
  const [loading,  setLoading]  = useState(false);
  const [aiLoading,setAiLoading]= useState(false);
  const [showTime, setShowTime] = useState(false);
  const [showMap,  setShowMap]  = useState(false);
  const [mapSearch,setMapSearch]= useState('');

  const pad = n => String(n).padStart(2, '0');
  const formatTimeDisplay = (t) => {
    if (!t) return 'Tap to select time';
    const [h, m] = t.split(':').map(Number);
    return `${pad(h)}:${pad(m)}  (${h === 0 ? '12' : h > 12 ? pad(h-12) : pad(h)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'})`;
  };

  const validate = () => {
    const e = {};
    if (!title.trim())  e.title   = 'Title is required';
    if (!desc.trim())   e.desc    = 'Description is required';
    if (!date)          e.date    = 'Date is required (YYYY-MM-DD)';
    if (!time)          e.time    = 'Please select a time';
    if (!venue.trim())  e.venue   = 'Venue is required';
    if (!tickets || isNaN(Number(tickets)) || Number(tickets) < 1) e.tickets = 'Enter valid number of tickets';
    if (isNaN(Number(price)) || Number(price) < 0) e.price = 'Enter valid price (0 = free)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAIDescription = async () => {
    if (!title.trim()) {
      Alert.alert('Tip 💡', 'Enter the event title first so AI can write a relevant description!');
      return;
    }
    setAiLoading(true);
    const result = await generateEventDescription({ title, category, date, venue, ticketPrice: price });
    setAiLoading(false);
    if (result.success) setDesc(result.description);
    else Alert.alert('AI Error', result.error || 'Check your Gemini API key in aiService.js');
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const data = {
        title:       title.trim(),
        description: desc.trim(),
        date:        new Date(date),
        time,
        venue:       venue.trim(),
        category,
        ticketPrice:  Number(price),
        totalTickets: Number(tickets),
        imageUrl:     imageUrl.trim() || getCategoryImage(category),
        organizerId:   user.uid,
        organizerName: userProfile?.name || user.displayName,
        organizerEmail:user.email,
      };

      if (existing) {
        await updateEvent(existing.id, data);
        Alert.alert('Updated! ✅', `"${title}" has been updated successfully.`, [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        await createEvent(data);
        Alert.alert('Published! 🎉', `"${title}" is now live and visible to attendees.`, [
          { text: 'View Dashboard', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (err) {
      console.error('Save event error:', err);
      Alert.alert('Error', `Failed to save event: ${err.message}`);
    } finally { setLoading(false); }
  };

  const mapUrl = `https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyqan7zGN5oiMRFEZSThxTEXdFk0&q=${encodeURIComponent(mapSearch || venue || 'Nairobi Kenya')}&zoom=13`;

  return (
    <SafeAreaView style={{ flex:1, backgroundColor:COLORS.background }} edges={['bottom']}>
      <TimePicker
        visible={showTime}
        value={time}
        onConfirm={(t) => { setTime(t); setShowTime(false); }}
        onCancel={() => setShowTime(false)}
      />

      {/* Map picker modal */}
      <Modal visible={showMap} transparent animationType="slide">
        <View style={styles.mapOverlay}>
          <View style={styles.mapModal}>
            <View style={styles.mapHeader}>
              <Text style={styles.mapTitle}>📍 Set Event Location</Text>
              <TouchableOpacity onPress={() => setShowMap(false)}>
                <Text style={{ color:COLORS.error, fontSize:18, fontWeight:FONTS.bold }}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.mapSearchRow}>
              <TextInput
                style={styles.mapSearchInput}
                value={mapSearch}
                onChangeText={setMapSearch}
                placeholder="Search venue in Kenya..."
                placeholderTextColor={COLORS.gray}
              />
            </View>
            {Platform.OS === 'web' ? (
              <iframe src={mapUrl} style={{ width:'100%', height:280, border:'none' }} title="Map" />
            ) : (
              <View style={{ height:250, backgroundColor:COLORS.lightGray, alignItems:'center', justifyContent:'center', margin:SPACING.md, borderRadius:RADIUS.md }}>
                <Text style={{ fontSize:32, marginBottom:8 }}>📍</Text>
                <Text style={{ color:COLORS.gray, textAlign:'center', paddingHorizontal:SPACING.lg }}>
                  Map preview on web. Enter venue name above.
                </Text>
              </View>
            )}
            <View style={{ padding:SPACING.md }}>
              <TouchableOpacity
                onPress={() => {
                  if (mapSearch.trim()) setVenue(mapSearch.trim());
                  setShowMap(false);
                }}
                style={[tpS.confirmBtn, { margin:0 }]}
              >
                <Text style={tpS.confirmTxt}>✓ Confirm Location</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ padding:SPACING.lg, paddingBottom:SPACING.xxl }}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom:SPACING.md }}>
            <Text style={{ color:COLORS.primary, fontSize:FONTS.md }}>← Back</Text>
          </TouchableOpacity>

          <Text style={{ fontSize:30, fontWeight:'800', color:COLORS.secondary }}>
            {existing ? 'Edit Event ✏️' : 'Create Event 🎉'}
          </Text>
          <Text style={{ fontSize:FONTS.md, color:COLORS.gray, marginBottom:SPACING.lg }}>
            {existing ? `Editing: "${existing.title}"` : 'Fill in the details to publish your event'}
          </Text>

          {/* BASIC INFO */}
          <SH title="📝 Basic Information" />
          <InputField label="Event Title *" value={title} onChangeText={setTitle} placeholder="e.g. Annual Tech Summit 2025" autoCapitalize="words" error={errors.title} />

          {/* Description + AI button */}
          <View style={{ marginBottom:SPACING.md }}>
            <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
              <Text style={{ fontSize:FONTS.sm, fontWeight:FONTS.semiBold, color:COLORS.darkGray }}>Description *</Text>
              <TouchableOpacity onPress={handleAIDescription} disabled={aiLoading} style={styles.aiBtn}>
                {aiLoading
                  ? <ActivityIndicator size="small" color={COLORS.white} />
                  : <Text style={{ color:COLORS.white, fontSize:FONTS.xs, fontWeight:FONTS.bold }}>🤖 AI Write</Text>
                }
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.textArea, !!errors.desc && { borderColor:COLORS.error }]}
              value={desc} onChangeText={setDesc} multiline numberOfLines={5} textAlignVertical="top"
              placeholder="Describe your event... or tap 🤖 AI Write"
              placeholderTextColor={COLORS.gray}
            />
            {!!errors.desc && <Text style={styles.errTxt}>⚠️ {errors.desc}</Text>}
          </View>

          {/* DATE & TIME */}
          <SH title="📅 Date & Time" />
          <InputField label="Date * (YYYY-MM-DD)" value={date} onChangeText={setDate} placeholder="e.g. 2025-12-25" icon="📅" error={errors.date} />

          <View style={{ marginBottom:SPACING.md }}>
            <Text style={{ fontSize:FONTS.sm, fontWeight:FONTS.semiBold, color:COLORS.darkGray, marginBottom:6 }}>Time * (24-hour)</Text>
            <TouchableOpacity onPress={() => setShowTime(true)} style={[styles.pickerBtn, !!errors.time && { borderColor:COLORS.error }]}>
              <Text style={{ fontSize:18, marginRight:SPACING.sm }}>🕐</Text>
              <Text style={{ fontSize:FONTS.md, color:time ? COLORS.secondary : COLORS.gray, flex:1 }}>
                {formatTimeDisplay(time)}
              </Text>
              <Text style={{ color:COLORS.primary, fontSize:FONTS.sm, fontWeight:FONTS.bold }}>Select</Text>
            </TouchableOpacity>
            {!!errors.time && <Text style={styles.errTxt}>⚠️ {errors.time}</Text>}
          </View>

          {/* LOCATION */}
          <SH title="📍 Location" />
          <View style={{ marginBottom:SPACING.md }}>
            <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
              <Text style={{ fontSize:FONTS.sm, fontWeight:FONTS.semiBold, color:COLORS.darkGray }}>Venue *</Text>
              <TouchableOpacity onPress={() => { setMapSearch(venue); setShowMap(true); }} style={styles.mapBtn}>
                <Text style={{ color:COLORS.white, fontSize:FONTS.xs, fontWeight:FONTS.bold }}>📍 Pick on Map</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.inputBox, !!errors.venue && { borderColor:COLORS.error }]}
              value={venue} onChangeText={setVenue}
              placeholder="e.g. KICC Nairobi, Hall A"
              placeholderTextColor={COLORS.gray}
            />
            {!!errors.venue && <Text style={styles.errTxt}>⚠️ {errors.venue}</Text>}
          </View>

          {/* CATEGORY */}
          <SH title="🏷️ Category" />
          <View style={{ flexDirection:'row', flexWrap:'wrap', gap:SPACING.sm, marginBottom:SPACING.md }}>
            {EVENT_CATEGORIES.map(cat => (
              <TouchableOpacity key={cat.id} onPress={() => setCategory(cat.id)}
                style={{ flexDirection:'row', alignItems:'center', paddingHorizontal:SPACING.md, paddingVertical:SPACING.sm, borderRadius:RADIUS.round, borderWidth:1.5, borderColor: category===cat.id ? cat.color : COLORS.lightGray, backgroundColor: category===cat.id ? cat.color+'20' : COLORS.white }}>
                <Text style={{ fontSize:16, marginRight:4 }}>{cat.icon}</Text>
                <Text style={{ fontSize:FONTS.sm, color: category===cat.id ? cat.color : COLORS.darkGray, fontWeight: category===cat.id ? FONTS.bold : FONTS.regular }}>{cat.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* IMAGE */}
          <SH title="🖼️ Banner Image" />
          <InputField label="Image URL (optional)" value={imageUrl} onChangeText={setImageUrl} placeholder="https://images.unsplash.com/..." icon="🖼️" />
          <Text style={{ fontSize:FONTS.xs, color:COLORS.gray, marginTop:-SPACING.sm, marginBottom:SPACING.md }}>
            💡 Leave blank — a beautiful photo is auto-selected by category
          </Text>

          {/* TICKETING */}
          <SH title="🎟️ Ticketing" />
          <View style={{ flexDirection:'row', gap:SPACING.sm }}>
            <InputField label="Total Tickets *" value={tickets} onChangeText={setTickets} placeholder="e.g. 200" keyboardType="numeric" icon="🎟️" error={errors.tickets} style={{ flex:1 }} />
            <InputField label="Price KES (0=Free)" value={price} onChangeText={setPrice} placeholder="e.g. 1500" keyboardType="numeric" icon="💰" error={errors.price} style={{ flex:1 }} />
          </View>

          {/* Preview */}
          {title ? (
            <View style={styles.previewCard}>
              <Text style={{ fontSize:FONTS.xs, color:COLORS.primary, fontWeight:FONTS.bold, marginBottom:4 }}>✨ PREVIEW</Text>
              <Text style={{ fontSize:FONTS.xl, fontWeight:FONTS.extraBold, color:COLORS.white, marginBottom:SPACING.sm }}>{title}</Text>
              <Text style={{ fontSize:FONTS.sm, color:'rgba(255,255,255,0.7)', lineHeight:22 }}>
                📅 {date || 'Date TBD'}  🕐 {time || 'Time TBD'}{'\n'}
                📍 {venue || 'Venue TBD'}{'\n'}
                🎟️ {tickets || '?'} tickets  💰 {Number(price) === 0 ? 'FREE' : 'KES ' + price}
              </Text>
            </View>
          ) : null}

          <CustomButton
            title={existing ? '✅ Update Event' : '🚀 Publish Event'}
            onPress={handleSubmit}
            loading={loading}
            style={{ marginTop:SPACING.md }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const SH = ({ title }) => (
  <View style={{ paddingVertical:4, borderBottomWidth:2, borderBottomColor:COLORS.primary+'40', marginBottom:SPACING.md, marginTop:SPACING.sm }}>
    <Text style={{ fontSize:FONTS.md, fontWeight:FONTS.bold, color:COLORS.secondary }}>{title}</Text>
  </View>
);

const styles = StyleSheet.create({
  aiBtn:       { backgroundColor:COLORS.primary, paddingHorizontal:SPACING.sm, paddingVertical:4, borderRadius:RADIUS.round },
  mapBtn:      { backgroundColor:COLORS.info, paddingHorizontal:SPACING.sm, paddingVertical:4, borderRadius:RADIUS.round },
  textArea:    { backgroundColor:COLORS.offWhite, borderWidth:1.5, borderColor:COLORS.lightGray, borderRadius:RADIUS.md, padding:SPACING.md, fontSize:FONTS.md, color:COLORS.secondary, minHeight:120 },
  inputBox:    { backgroundColor:COLORS.offWhite, borderWidth:1.5, borderColor:COLORS.lightGray, borderRadius:RADIUS.md, paddingHorizontal:SPACING.md, height:50, fontSize:FONTS.md, color:COLORS.secondary },
  pickerBtn:   { flexDirection:'row', alignItems:'center', backgroundColor:COLORS.offWhite, borderWidth:1.5, borderColor:COLORS.lightGray, borderRadius:RADIUS.md, paddingHorizontal:SPACING.md, height:50 },
  errTxt:      { fontSize:FONTS.xs, color:COLORS.error, marginTop:4 },
  previewCard: { backgroundColor:COLORS.secondary, borderRadius:RADIUS.lg, padding:SPACING.md, marginTop:SPACING.sm },
  mapOverlay:  { flex:1, backgroundColor:'rgba(0,0,0,0.6)', justifyContent:'flex-end' },
  mapModal:    { backgroundColor:COLORS.white, borderTopLeftRadius:24, borderTopRightRadius:24, overflow:'hidden', maxHeight:'90%' },
  mapHeader:   { flexDirection:'row', justifyContent:'space-between', alignItems:'center', padding:SPACING.lg, borderBottomWidth:1, borderBottomColor:COLORS.lightGray },
  mapTitle:    { fontSize:FONTS.lg, fontWeight:FONTS.bold, color:COLORS.secondary },
  mapSearchRow:{ flexDirection:'row', padding:SPACING.md, gap:SPACING.sm },
  mapSearchInput:{ flex:1, backgroundColor:COLORS.offWhite, borderRadius:RADIUS.md, paddingHorizontal:SPACING.md, height:44, fontSize:FONTS.md, color:COLORS.secondary, borderWidth:1, borderColor:COLORS.lightGray },
});
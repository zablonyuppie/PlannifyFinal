// ============================================================
// src/screens/AI/AIAssistantScreen.js
// Uses fetch instead of axios — fixes CORS on web
// ============================================================

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import {
  getEventRecommendations, analyzeBudget,
  getVenueRecommendations, generateEventDescription,
  getEventManagementAdvice,
} from '../../services/aiService';

const GEMINI_API_KEY = 'AIzaSyAlAk_cFGjX20tQbWLebV1g_di1X8ZGC9Q';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${GEMINI_API_KEY}`;
const QUICK_ACTIONS = [
  { id: 'recommend',   icon: '🎯', label: 'Event Recommendations',  desc: 'Get personalized picks' },
  { id: 'venue',       icon: '🏛️', label: 'Find Best Venues',       desc: 'AI venue suggestions in Kenya' },
  { id: 'budget',      icon: '💰', label: 'Budget Analysis',        desc: 'Optimize your spending' },
  { id: 'description', icon: '✍️',  label: 'Write Description',      desc: 'AI-generated event copy' },
  { id: 'management',  icon: '📋', label: 'Event Planning Tips',    desc: 'Professional advice' },
];

const MessageBubble = ({ msg }) => {
  const isAI = msg.role === 'ai';
  return (
    <View style={[styles.msgRow, isAI && styles.msgRowAI]}>
      {isAI && <View style={styles.aiAvatar}><Text style={{ fontSize: 14 }}>🤖</Text></View>}
      <View style={[styles.bubble, isAI ? styles.aiBubble : styles.userBubble]}>
        {msg.loading
          ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <ActivityIndicator size="small" color={COLORS.primary} />
              <Text style={styles.aiText}>Thinking...</Text>
            </View>
          : <Text style={isAI ? styles.aiText : styles.userText}>{msg.text}</Text>
        }
        {msg.timestamp && (
          <Text style={styles.msgTime}>
            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        )}
      </View>
      {!isAI && (
        <View style={styles.userAvatar}>
          <Text style={{ color: COLORS.white, fontWeight: FONTS.bold, fontSize: 12 }}>{msg.initials || 'U'}</Text>
        </View>
      )}
    </View>
  );
};

export default function AIAssistantScreen({ navigation }) {
  const { userProfile } = useAuth();
  const scrollRef = useRef(null);
  const initials  = userProfile?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const [messages,  setMessages]  = useState([{
    id: 1, role: 'ai', timestamp: Date.now(),
    text: `Hello ${userProfile?.name?.split(' ')[0] || 'there'}! 👋 I'm your AI Event Planning Assistant.\n\nI can help with:\n• 🎯 Event recommendations\n• 🏛️ Venue suggestions in Kenya\n• 💰 Budget analysis\n• ✍️ Event descriptions\n• 📋 Planning checklists\n\nWhat would you like help with?`,
  }]);
  const [input,     setInput]     = useState('');
  const [loading,   setLoading]   = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const [venueForm, setVenueForm] = useState({ type: '', guests: '', city: 'Nairobi', budget: '' });
  const [descForm,  setDescForm]  = useState({ title: '', category: '', date: '', venue: '', price: '' });

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages]);

  const addMessage = (role, text, isLoading = false) => {
    const id = Date.now() + Math.random();
    setMessages(prev => [...prev, { id, role, text, loading: isLoading, timestamp: Date.now(), initials }]);
    return id;
  };

  const updateMessage = (id, text) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, text, loading: false } : m));
  };

  // Free-text chat using fetch
  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    addMessage('user', text);
    const loadId = addMessage('ai', '', true);
    setLoading(true);

    try {
      const systemCtx = `You are an expert AI Event Planning Assistant for Plannify Events Kenya. User: ${userProfile?.name}, Role: ${userProfile?.role}. Be concise, practical, Kenya-aware (KES prices, M-Pesa, local venues).`;

      const response = await fetch(GEMINI_URL, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          contents: [{ parts: [{ text: `${systemCtx}\n\nUser: ${text}` }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 800 },
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.error?.message || `HTTP error ${response.status}`);
      }

      const data    = await response.json();
      const aiText  = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response. Try again.';
      updateMessage(loadId, aiText);

    } catch (err) {
      updateMessage(loadId, `⚠️ ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = async (actionId) => {
    if (actionId === 'venue')       { setActiveTab('venue');       return; }
    if (actionId === 'description') { setActiveTab('description'); return; }
    setActiveTab('chat');
    setLoading(true);

    if (actionId === 'recommend') {
      addMessage('user', 'Show me personalized event recommendations');
      const id = addMessage('ai', '', true);
      const r  = await getEventRecommendations(userProfile);
      updateMessage(id, r.success ? r.recommendations : `⚠️ ${r.error}`);
    } else if (actionId === 'budget') {
      addMessage('user', 'Analyze a sample event budget');
      const id = addMessage('ai', '', true);
      const r  = await analyzeBudget({ totalBudget: 100000, totalSpent: 45000, remaining: 55000, usedPercent: 45 }, { title: 'Sample Event' });
      updateMessage(id, r.success ? r.analysis : `⚠️ ${r.error}`);
    } else if (actionId === 'management') {
      addMessage('user', 'Give me event management tips');
      const id = addMessage('ai', '', true);
      const r  = await getEventManagementAdvice({ title: 'My Event', category: 'general', totalTickets: 100, venue: 'Nairobi', ticketPrice: 1000 });
      updateMessage(id, r.success ? r.advice : `⚠️ ${r.error}`);
    }
    setLoading(false);
  };

  const handleVenueSearch = async () => {
    if (!venueForm.type || !venueForm.guests) return;
    setActiveTab('chat');
    addMessage('user', `Find venues in ${venueForm.city} for a ${venueForm.type} event with ${venueForm.guests} guests, budget KES ${venueForm.budget}`);
    const id = addMessage('ai', '', true);
    setLoading(true);
    const r = await getVenueRecommendations(venueForm.type, venueForm.guests, venueForm.city, venueForm.budget);
    updateMessage(id, r.success ? r.venues : `⚠️ ${r.error}`);
    setLoading(false);
  };

  const handleGenerateDesc = async () => {
    if (!descForm.title) return;
    setActiveTab('chat');
    addMessage('user', `Generate a description for: ${descForm.title}`);
    const id = addMessage('ai', '', true);
    setLoading(true);
    const r = await generateEventDescription(descForm);
    updateMessage(id, r.success ? r.description : `⚠️ ${r.error}`);
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LinearGradient colors={[COLORS.secondary, '#1A2151']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: FONTS.md }}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.aiIcon}><Text style={{ fontSize: 18 }}>🤖</Text></View>
          <View>
            <Text style={styles.headerTitle}>AI Assistant</Text>
            <Text style={styles.headerSub}>Gemini 1.5 Flash</Text>
          </View>
        </View>
        <View style={[styles.onlineDot, { backgroundColor: COLORS.success }]} />
      </LinearGradient>

      <View style={styles.tabs}>
        {[
          { id: 'chat',        label: '💬 Chat' },
          { id: 'actions',     label: '⚡ Quick' },
          { id: 'venue',       label: '🏛️ Venues' },
          { id: 'description', label: '✍️ Write' },
        ].map(t => (
          <TouchableOpacity key={t.id} onPress={() => setActiveTab(t.id)}
            style={[styles.tab, activeTab === t.id && styles.tabActive]}>
            <Text style={[styles.tabText, activeTab === t.id && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'chat' && (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView ref={scrollRef} style={styles.chatArea}
            contentContainerStyle={{ padding: SPACING.md, paddingBottom: SPACING.xxl }}>
            {messages.map(msg => <MessageBubble key={msg.id} msg={msg} />)}
          </ScrollView>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.chatInput}
              value={input}
              onChangeText={setInput}
              placeholder="Ask me anything about event planning..."
              placeholderTextColor={COLORS.gray}
              multiline
            />
            <TouchableOpacity onPress={handleSend} disabled={!input.trim() || loading}
              style={[styles.sendBtn, (!input.trim() || loading) && { opacity: 0.5 }]}>
              <Text style={{ color: COLORS.white, fontSize: 18 }}>➤</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}

      {activeTab === 'actions' && (
        <ScrollView contentContainerStyle={{ padding: SPACING.lg }}>
          <Text style={styles.secTitle}>Quick AI Actions</Text>
          <Text style={styles.secSub}>Tap any action for instant AI-powered insights</Text>
          {QUICK_ACTIONS.map(a => (
            <TouchableOpacity key={a.id} onPress={() => handleQuickAction(a.id)}
              style={styles.actionCard} activeOpacity={0.8}>
              <View style={styles.actionIcon}><Text style={{ fontSize: 26 }}>{a.icon}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.actionLabel}>{a.label}</Text>
                <Text style={styles.actionDesc}>{a.desc}</Text>
              </View>
              <Text style={{ color: COLORS.primary, fontSize: 22 }}>›</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {activeTab === 'venue' && (
        <ScrollView contentContainerStyle={{ padding: SPACING.lg }}>
          <Text style={styles.secTitle}>AI Venue Finder</Text>
          <Text style={styles.secSub}>Describe your needs and AI finds the best Kenyan venues</Text>
          <FF label="Event Type *"       value={venueForm.type}   onChangeText={v => setVenueForm(p => ({...p, type: v}))}   placeholder="e.g. Wedding, Conference" />
          <FF label="Expected Guests *"  value={venueForm.guests} onChangeText={v => setVenueForm(p => ({...p, guests: v}))} placeholder="e.g. 200" keyboardType="numeric" />
          <FF label="City in Kenya"      value={venueForm.city}   onChangeText={v => setVenueForm(p => ({...p, city: v}))}   placeholder="e.g. Nairobi, Mombasa" />
          <FF label="Venue Budget (KES)" value={venueForm.budget} onChangeText={v => setVenueForm(p => ({...p, budget: v}))} placeholder="e.g. 50000" keyboardType="numeric" />
          <TouchableOpacity onPress={handleVenueSearch} style={styles.submitBtn} disabled={loading}>
            {loading
              ? <ActivityIndicator color={COLORS.white} />
              : <Text style={styles.submitBtnText}>🏛️ Find Best Venues →</Text>
            }
          </TouchableOpacity>
        </ScrollView>
      )}

      {activeTab === 'description' && (
        <ScrollView contentContainerStyle={{ padding: SPACING.lg }}>
          <Text style={styles.secTitle}>AI Description Writer</Text>
          <Text style={styles.secSub}>Fill in details and AI writes your event description</Text>
          <FF label="Event Title *"      value={descForm.title}    onChangeText={v => setDescForm(p => ({...p, title: v}))}    placeholder="e.g. Annual Tech Summit" />
          <FF label="Category"           value={descForm.category} onChangeText={v => setDescForm(p => ({...p, category: v}))} placeholder="e.g. Technology, Music" />
          <FF label="Date"               value={descForm.date}     onChangeText={v => setDescForm(p => ({...p, date: v}))}     placeholder="e.g. March 28, 2026" />
          <FF label="Venue"              value={descForm.venue}    onChangeText={v => setDescForm(p => ({...p, venue: v}))}    placeholder="e.g. KICC Nairobi" />
          <FF label="Ticket Price (KES)" value={descForm.price}    onChangeText={v => setDescForm(p => ({...p, price: v}))}    placeholder="e.g. 2000" keyboardType="numeric" />
          <TouchableOpacity onPress={handleGenerateDesc} style={styles.submitBtn} disabled={loading}>
            {loading
              ? <ActivityIndicator color={COLORS.white} />
              : <Text style={styles.submitBtnText}>✍️ Generate Description →</Text>
            }
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const FF = ({ label, value, onChangeText, placeholder, keyboardType = 'default' }) => (
  <View style={{ marginBottom: SPACING.md }}>
    <Text style={{ fontSize: FONTS.sm, fontWeight: FONTS.semiBold, color: COLORS.darkGray, marginBottom: 6 }}>{label}</Text>
    <TextInput
      style={{ backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.lightGray, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, height: 48, fontSize: FONTS.md, color: COLORS.secondary }}
      value={value} onChangeText={onChangeText} placeholder={placeholder}
      placeholderTextColor={COLORS.gray} keyboardType={keyboardType}
    />
  </View>
);

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: COLORS.background },
  header:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  headerCenter:  { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  aiIcon:        { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,107,53,0.2)', alignItems: 'center', justifyContent: 'center' },
  headerTitle:   { color: COLORS.white, fontSize: FONTS.md, fontWeight: FONTS.bold },
  headerSub:     { color: 'rgba(255,255,255,0.5)', fontSize: FONTS.xs },
  onlineDot:     { width: 10, height: 10, borderRadius: 5 },
  tabs:          { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  tab:           { flex: 1, paddingVertical: SPACING.sm, alignItems: 'center' },
  tabActive:     { borderBottomWidth: 2, borderBottomColor: COLORS.primary },
  tabText:       { fontSize: FONTS.xs, color: COLORS.gray },
  tabTextActive: { color: COLORS.primary, fontWeight: FONTS.bold },
  chatArea:      { flex: 1 },
  msgRow:        { flexDirection: 'row', alignItems: 'flex-end', marginBottom: SPACING.md, justifyContent: 'flex-end' },
  msgRowAI:      { justifyContent: 'flex-start' },
  aiAvatar:      { width: 30, height: 30, borderRadius: 15, backgroundColor: COLORS.primary + '20', alignItems: 'center', justifyContent: 'center', marginRight: 6 },
  userAvatar:    { width: 30, height: 30, borderRadius: 15, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginLeft: 6 },
  bubble:        { maxWidth: '78%', borderRadius: RADIUS.lg, padding: SPACING.md },
  aiBubble:      { backgroundColor: COLORS.white, borderBottomLeftRadius: 4, ...SHADOWS.small },
  userBubble:    { backgroundColor: COLORS.primary, borderBottomRightRadius: 4 },
  aiText:        { fontSize: FONTS.sm, color: COLORS.secondary, lineHeight: 20 },
  userText:      { fontSize: FONTS.sm, color: COLORS.white, lineHeight: 20 },
  msgTime:       { fontSize: 10, color: COLORS.gray, marginTop: 4, textAlign: 'right' },
  inputRow:      { flexDirection: 'row', alignItems: 'flex-end', padding: SPACING.md, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.lightGray, gap: SPACING.sm },
  chatInput:     { flex: 1, backgroundColor: COLORS.offWhite, borderRadius: RADIUS.lg, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, fontSize: FONTS.sm, color: COLORS.secondary, maxHeight: 100, borderWidth: 1, borderColor: COLORS.lightGray },
  sendBtn:       { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  secTitle:      { fontSize: FONTS.xl, fontWeight: FONTS.bold, color: COLORS.secondary, marginBottom: 4 },
  secSub:        { fontSize: FONTS.sm, color: COLORS.gray, marginBottom: SPACING.lg },
  actionCard:    { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.sm, ...SHADOWS.small, gap: SPACING.md },
  actionIcon:    { width: 50, height: 50, borderRadius: 14, backgroundColor: COLORS.primary + '12', alignItems: 'center', justifyContent: 'center' },
  actionLabel:   { fontSize: FONTS.md, fontWeight: FONTS.bold, color: COLORS.secondary, marginBottom: 2 },
  actionDesc:    { fontSize: FONTS.xs, color: COLORS.gray },
  submitBtn:     { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, padding: 14, alignItems: 'center', marginTop: SPACING.sm },
  submitBtnText: { color: COLORS.white, fontWeight: FONTS.bold, fontSize: FONTS.md },
});
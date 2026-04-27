// ============================================================
// src/screens/Attendee/CalendarScreen.js
// Real calendar view of all events using react-native-calendars
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS, EVENT_CATEGORIES } from '../../constants/theme';
import { getAllEvents } from '../../services/eventService';
import { formatEventDate, formatEventTime } from '../../utils/helpers';
import { formatCurrency } from '../../services/paymentService';
import { format } from 'date-fns';

// ---- Calendar component — web safe ----
let CalendarComponent = null;
try {
  CalendarComponent = require('react-native-calendars').Calendar;
} catch { }

export default function CalendarScreen({ navigation }) {
  const [events,       setEvents]       = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [markedDates,  setMarkedDates]  = useState({});
  const [dayEvents,    setDayEvents]    = useState([]);

  useEffect(() => { loadEvents(); }, []);

  const loadEvents = async () => {
    try {
      const data = await getAllEvents();
      setEvents(data);

      // Build marked dates object for the calendar
      const marked = {};
      data.forEach(event => {
        if (!event.date) return;
        const dateStr = formatDateKey(event.date);
        if (!dateStr) return;

        const cat = EVENT_CATEGORIES.find(c => c.id === event.category) ?? EVENT_CATEGORIES[EVENT_CATEGORIES.length - 1];

        if (marked[dateStr]) {
          marked[dateStr].dots.push({ color: cat.color, key: event.id });
        } else {
          marked[dateStr] = {
            dots:     [{ color: cat.color, key: event.id }],
            marked:   true,
          };
        }
      });

      // Highlight today
      const today = format(new Date(), 'yyyy-MM-dd');
      marked[today] = { ...(marked[today] || {}), today: true };

      setMarkedDates(marked);
      updateDayEvents(selectedDate, data);
    } catch (e) {
      console.error('Calendar load error:', e);
    } finally {
      setLoading(false);
    }
  };

  const formatDateKey = (dateInput) => {
    if (!dateInput) return null;
    try {
      const d = dateInput?.toDate ? dateInput.toDate() : new Date(dateInput);
      return format(d, 'yyyy-MM-dd');
    } catch { return null; }
  };

  const updateDayEvents = (dateStr, eventsData = events) => {
    const day = eventsData.filter(e => formatDateKey(e.date) === dateStr);
    setDayEvents(day);
  };

  const onDayPress = (day) => {
    setSelectedDate(day.dateString);
    updateDayEvents(day.dateString);

    // Update calendar selection styling
    const updated = { ...markedDates };
    Object.keys(updated).forEach(k => { delete updated[k].selected; });
    updated[day.dateString] = {
      ...(updated[day.dateString] || {}),
      selected: true,
      selectedColor: COLORS.primary,
    };
    setMarkedDates(updated);
  };

  // Web fallback calendar (simple HTML calendar)
  const WebCalendar = () => {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const days   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const now    = new Date(selectedDate);
    const year   = now.getFullYear();
    const month  = now.getMonth();
    const firstDay    = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    return (
      <View style={styles.webCal}>
        {/* Month navigation */}
        <View style={styles.calHeader}>
          <TouchableOpacity onPress={() => {
            const d = new Date(selectedDate);
            d.setMonth(d.getMonth() - 1);
            setSelectedDate(format(d, 'yyyy-MM-dd'));
            updateDayEvents(format(d, 'yyyy-MM-dd'));
          }} style={styles.calNavBtn}>
            <Text style={styles.calNavTxt}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.calMonthTxt}>{months[month]} {year}</Text>
          <TouchableOpacity onPress={() => {
            const d = new Date(selectedDate);
            d.setMonth(d.getMonth() + 1);
            setSelectedDate(format(d, 'yyyy-MM-dd'));
            updateDayEvents(format(d, 'yyyy-MM-dd'));
          }} style={styles.calNavBtn}>
            <Text style={styles.calNavTxt}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Day labels */}
        <View style={styles.calDayLabels}>
          {days.map(d => <Text key={d} style={styles.calDayLabel}>{d}</Text>)}
        </View>

        {/* Calendar grid */}
        <View style={styles.calGrid}>
          {cells.map((d, i) => {
            if (!d) return <View key={`e${i}`} style={styles.calCell} />;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const isSelected = dateStr === selectedDate;
            const isToday    = dateStr === format(new Date(), 'yyyy-MM-dd');
            const hasEvents  = markedDates[dateStr]?.dots?.length > 0;
            const dotColor   = markedDates[dateStr]?.dots?.[0]?.color;

            return (
              <TouchableOpacity
                key={`d${d}`}
                style={[styles.calCell, isSelected && styles.calCellSelected, isToday && !isSelected && styles.calCellToday]}
                onPress={() => onDayPress({ dateString: dateStr })}
              >
                <Text style={[styles.calDayNum, isSelected && { color: COLORS.white }, isToday && !isSelected && { color: COLORS.primary }]}>{d}</Text>
                {hasEvents && <View style={[styles.calDot, { backgroundColor: isSelected ? COLORS.white : dotColor }]} />}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ marginTop: 12, color: COLORS.gray }}>Loading calendar...</Text>
      </View>
    );
  }

  const selectedDateFormatted = format(new Date(selectedDate), 'EEEE, MMMM d, yyyy');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: COLORS.primary, fontSize: FONTS.md }}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Event Calendar</Text>
        <TouchableOpacity onPress={() => { const t = format(new Date(), 'yyyy-MM-dd'); setSelectedDate(t); updateDayEvents(t); }}>
          <Text style={{ color: COLORS.primary, fontSize: FONTS.sm }}>Today</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Calendar */}
        {Platform.OS === 'web' || !CalendarComponent ? (
          <WebCalendar />
        ) : (
          <CalendarComponent
            current={selectedDate}
            onDayPress={onDayPress}
            markingType="multi-dot"
            markedDates={markedDates}
            theme={{
              backgroundColor:           COLORS.white,
              calendarBackground:        COLORS.white,
              selectedDayBackgroundColor:COLORS.primary,
              selectedDayTextColor:      COLORS.white,
              todayTextColor:            COLORS.primary,
              dayTextColor:              COLORS.secondary,
              textDisabledColor:         COLORS.lightGray,
              dotColor:                  COLORS.primary,
              monthTextColor:            COLORS.secondary,
              arrowColor:                COLORS.primary,
              textDayFontSize:           14,
              textMonthFontSize:         16,
              textDayHeaderFontSize:     12,
              'stylesheet.calendar.header': {
                header: { paddingTop: 8, paddingBottom: 8 },
              },
            }}
          />
        )}

        {/* Legend */}
        <View style={styles.legend}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: SPACING.sm }}>
            {EVENT_CATEGORIES.map(cat => (
              <View key={cat.id} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: cat.color }]} />
                <Text style={styles.legendText}>{cat.label}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Selected day events */}
        <View style={styles.daySection}>
          <Text style={styles.dayTitle}>{selectedDateFormatted}</Text>
          <Text style={styles.dayCount}>
            {dayEvents.length === 0 ? 'No events on this day' : `${dayEvents.length} event${dayEvents.length > 1 ? 's' : ''}`}
          </Text>

          {dayEvents.length === 0 ? (
            <View style={styles.emptyDay}>
              <Text style={{ fontSize: 48, marginBottom: SPACING.md }}>📅</Text>
              <Text style={{ color: COLORS.gray, textAlign: 'center' }}>No events scheduled. Browse all events to find something exciting!</Text>
              <TouchableOpacity onPress={() => navigation.navigate('AttendeeHome')} style={styles.browseBtn}>
                <Text style={styles.browseBtnText}>Browse Events →</Text>
              </TouchableOpacity>
            </View>
          ) : (
            dayEvents.map(event => {
              const cat = EVENT_CATEGORIES.find(c => c.id === event.category) ?? EVENT_CATEGORIES[EVENT_CATEGORIES.length - 1];
              return (
                <TouchableOpacity
                  key={event.id}
                  style={styles.eventCard}
                  onPress={() => navigation.navigate('EventDetail', { eventId: event.id })}
                  activeOpacity={0.85}
                >
                  <View style={[styles.eventColorBar, { backgroundColor: cat.color }]} />
                  <View style={styles.eventCardContent}>
                    <View style={styles.eventCardTop}>
                      <Text style={styles.eventCardTitle} numberOfLines={1}>{event.title}</Text>
                      <Text style={styles.eventCardPrice}>{formatCurrency(event.ticketPrice)}</Text>
                    </View>
                    <Text style={styles.eventCardTime}>🕐 {formatEventTime(event.time)}</Text>
                    <Text style={styles.eventCardVenue} numberOfLines={1}>📍 {event.venue}</Text>
                    <View style={styles.eventCardBottom}>
                      <View style={[styles.catBadge, { backgroundColor: cat.color + '20' }]}>
                        <Text style={[styles.catBadgeText, { color: cat.color }]}>{cat.icon} {cat.label}</Text>
                      </View>
                      <Text style={styles.availText}>{event.availableTickets} left</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: COLORS.background },
  header:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  headerTitle:   { fontSize: FONTS.xl, fontWeight: FONTS.bold, color: COLORS.secondary },
  legend:        { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm },
  legendItem:    { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot:     { width: 8, height: 8, borderRadius: 4 },
  legendText:    { fontSize: 10, color: COLORS.gray },
  daySection:    { padding: SPACING.lg },
  dayTitle:      { fontSize: FONTS.lg, fontWeight: FONTS.bold, color: COLORS.secondary, marginBottom: 2 },
  dayCount:      { fontSize: FONTS.sm, color: COLORS.gray, marginBottom: SPACING.md },
  emptyDay:      { alignItems: 'center', paddingVertical: SPACING.xxl },
  browseBtn:     { marginTop: SPACING.md, backgroundColor: COLORS.primary, paddingHorizontal: SPACING.xl, paddingVertical: 10, borderRadius: RADIUS.round },
  browseBtnText: { color: COLORS.white, fontWeight: FONTS.bold },
  eventCard:     { flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: RADIUS.lg, marginBottom: SPACING.sm, overflow: 'hidden', ...SHADOWS.medium },
  eventColorBar: { width: 5 },
  eventCardContent:{ flex: 1, padding: SPACING.md },
  eventCardTop:  { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  eventCardTitle:{ fontSize: FONTS.md, fontWeight: FONTS.bold, color: COLORS.secondary, flex: 1 },
  eventCardPrice:{ fontSize: FONTS.md, fontWeight: FONTS.bold, color: COLORS.primary, marginLeft: SPACING.sm },
  eventCardTime: { fontSize: FONTS.xs, color: COLORS.gray, marginBottom: 2 },
  eventCardVenue:{ fontSize: FONTS.xs, color: COLORS.gray, marginBottom: SPACING.sm },
  eventCardBottom:{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catBadge:      { paddingHorizontal: SPACING.sm, paddingVertical: 2, borderRadius: RADIUS.round },
  catBadgeText:  { fontSize: 10, fontWeight: FONTS.bold },
  availText:     { fontSize: FONTS.xs, color: COLORS.success, fontWeight: FONTS.semiBold },
  // Web calendar
  webCal:        { backgroundColor: COLORS.white, margin: SPACING.md, borderRadius: RADIUS.lg, padding: SPACING.md, ...SHADOWS.small },
  calHeader:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  calNavBtn:     { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.offWhite, alignItems: 'center', justifyContent: 'center' },
  calNavTxt:     { fontSize: 20, color: COLORS.primary, fontWeight: FONTS.bold },
  calMonthTxt:   { fontSize: FONTS.lg, fontWeight: FONTS.bold, color: COLORS.secondary },
  calDayLabels:  { flexDirection: 'row', marginBottom: SPACING.sm },
  calDayLabel:   { flex: 1, textAlign: 'center', fontSize: FONTS.xs, color: COLORS.gray, fontWeight: FONTS.medium },
  calGrid:       { flexDirection: 'row', flexWrap: 'wrap' },
  calCell:       { width: `${100/7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  calCellSelected:{ backgroundColor: COLORS.primary, borderRadius: RADIUS.round },
  calCellToday:  { borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: RADIUS.round },
  calDayNum:     { fontSize: FONTS.sm, color: COLORS.secondary },
  calDot:        { width: 4, height: 4, borderRadius: 2, marginTop: 2 },
});

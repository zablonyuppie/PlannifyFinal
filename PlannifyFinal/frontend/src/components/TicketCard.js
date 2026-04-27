// ============================================================
// src/components/TicketCard.js
// Beautiful event ticket card with QR code
// QR contains full booking info as JSON
// ============================================================

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import QRCode from 'react-qr-code';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS, EVENT_CATEGORIES } from '../constants/theme';
import { formatEventDate, formatEventTime } from '../utils/helpers';
import { formatCurrency } from '../services/paymentService';

// Build full QR payload with all booking info
const buildQRPayload = (ticket) => {
  const payload = {
    ref:        ticket.bookingRef   || ticket.id?.slice(0, 8).toUpperCase(),
    event:      ticket.eventTitle   || '',
    date:       ticket.eventDate    ? formatEventDate(ticket.eventDate) : '',
    venue:      ticket.eventVenue   || '',
    holder:     ticket.userName     || '',
    email:      ticket.userEmail    || '',
    phone:      ticket.userPhone    || '',
    qty:        ticket.quantity     || 1,
    amount:     ticket.totalAmount  || 0,
    method:     ticket.paymentMethod?.toUpperCase() || '',
    status:     ticket.status       || 'confirmed',
    ticketId:   ticket.id           || '',
    verified:   'PLANNIFY-EVENTS',
  };
  return JSON.stringify(payload);
};

const TicketCard = ({ ticket, onPress, showDownload = false }) => {
  const cat         = EVENT_CATEGORIES.find(c => c.id === ticket.eventCategory) ?? EVENT_CATEGORIES[EVENT_CATEGORIES.length - 1];
  const statusColor = { confirmed: COLORS.success, cancelled: COLORS.error, used: COLORS.gray }[ticket.status] ?? COLORS.gray;
  const qrPayload   = buildQRPayload(ticket);
  const bookingRef  = ticket.bookingRef || ticket.id?.slice(0, 8).toUpperCase() || 'N/A';

  // Download ticket as HTML page (web only)
  const handleDownload = () => {
    if (Platform.OS !== 'web') return;
    const html = generateTicketHTML(ticket, cat, qrPayload, bookingRef);
    const blob = new Blob([html], { type: 'text/html' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `ticket-${bookingRef}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={onPress ? 0.9 : 1}
    >
      {/* ── TOP BAND: Event photo / gradient ── */}
      <LinearGradient
        colors={ticket.eventImageUrl
          ? ['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.75)']
          : [cat.color, COLORS.secondary]
        }
        style={[styles.banner, ticket.eventImageUrl && { position: 'relative' }]}
      >
        {/* Background image on web */}
        {ticket.eventImageUrl && Platform.OS === 'web' && (
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: `url(${ticket.eventImageUrl})`,
            backgroundSize: 'cover', backgroundPosition: 'center',
            zIndex: 0,
          }} />
        )}

        <View style={styles.bannerContent}>
          {/* Category badge */}
          <View style={[styles.catBadge, { backgroundColor: cat.color }]}>
            <Text style={styles.catBadgeText}>{cat.icon} {cat.label}</Text>
          </View>

          {/* Status badge */}
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusBadgeText}>
              {ticket.status === 'confirmed' ? '✅ CONFIRMED' :
               ticket.status === 'used'      ? '☑️ USED'      : '❌ CANCELLED'}
            </Text>
          </View>

          {/* Event title */}
          <Text style={styles.eventTitle} numberOfLines={2}>{ticket.eventTitle}</Text>

          {/* Date + venue */}
          <View style={styles.bannerMeta}>
            <Text style={styles.bannerMetaText}>
              📅 {ticket.eventDate ? formatEventDate(ticket.eventDate) : 'Date on file'}
            </Text>
            <Text style={styles.bannerMetaText}>
              🕐 {ticket.eventTime ? formatEventTime(ticket.eventTime) : ''}
            </Text>
            <Text style={styles.bannerMetaText} numberOfLines={1}>
              📍 {ticket.eventVenue || 'Venue on file'}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* ── TEAR LINE ── */}
      <View style={styles.tear}>
        <View style={styles.tearCircleLeft} />
        {[...Array(16)].map((_, i) => (
          <View key={i} style={styles.tearDash} />
        ))}
        <View style={styles.tearCircleRight} />
      </View>

      {/* ── BODY: QR + Details ── */}
      <View style={styles.body}>

        {/* QR CODE — contains full booking JSON */}
        <View style={styles.qrSection}>
          <View style={styles.qrWrapper}>
            <QRCode
              value={qrPayload}
              size={110}
              fgColor={COLORS.secondary}
              bgColor={COLORS.white}
            />
          </View>
          <Text style={styles.qrScan}>Scan to verify</Text>
          <Text style={styles.qrRef}>{bookingRef}</Text>
        </View>

        {/* BOOKING DETAILS */}
        <View style={styles.details}>
          <DetailRow icon="👤" label="Holder"   value={ticket.userName} />
          <DetailRow icon="📧" label="Email"    value={ticket.userEmail} small />
          <DetailRow icon="📱" label="Phone"    value={ticket.userPhone || '—'} />
          <DetailRow icon="🎟️" label="Quantity" value={`${ticket.quantity} ticket(s)`} />
          <DetailRow icon="💰" label="Paid"     value={formatCurrency(ticket.totalAmount)} highlight />
          <DetailRow icon="💳" label="Via"      value={ticket.paymentMethod?.toUpperCase()} />
          <DetailRow icon="📅" label="Booked"   value={ticket.bookedAt ? formatEventDate(ticket.bookedAt) : 'Today'} small />
        </View>
      </View>

      {/* ── FOOTER ── */}
      <LinearGradient
        colors={[COLORS.secondary, '#1A2151']}
        style={styles.footer}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
      >
        <View style={styles.footerLeft}>
          <Text style={styles.footerLabel}>BOOKING REFERENCE</Text>
          <Text style={styles.footerRef}>{bookingRef}</Text>
        </View>
        <View style={styles.footerRight}>
          <Text style={styles.footerLabel}>POWERED BY</Text>
          <Text style={styles.footerBrand}>✦ Plannify Events</Text>
        </View>
      </LinearGradient>

      {/* ── DOWNLOAD BUTTON (web only) ── */}
      {showDownload && Platform.OS === 'web' && (
        <TouchableOpacity onPress={handleDownload} style={styles.downloadBtn} activeOpacity={0.8}>
          <Text style={styles.downloadBtnText}>⬇️ Download Ticket</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

// ── Detail row component ──
const DetailRow = ({ icon, label, value, small = false, highlight = false }) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailIcon}>{icon}</Text>
    <View style={{ flex: 1 }}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[
        styles.detailValue,
        small     && { fontSize: 10 },
        highlight && { color: COLORS.success, fontWeight: FONTS.extraBold, fontSize: FONTS.md },
      ]} numberOfLines={1}>
        {value || '—'}
      </Text>
    </View>
  </View>
);

// ── Generate downloadable HTML ticket ──
const generateTicketHTML = (ticket, cat, qrPayload, bookingRef) => {
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(qrPayload)}`;
  const bgColor = cat?.color || '#FF6B35';
  const imgStyle = ticket.eventImageUrl
    ? `background-image:url(${ticket.eventImageUrl});background-size:cover;background-position:center;`
    : `background:linear-gradient(135deg,${bgColor},#0A0E27);`;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Ticket – ${ticket.eventTitle}</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box;}
    body{font-family:'Segoe UI',sans-serif;background:#F0F2F8;display:flex;justify-content:center;align-items:center;min-height:100vh;padding:20px;}
    .ticket{width:420px;border-radius:20px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.25);background:#fff;}
    .banner{height:220px;${imgStyle}position:relative;display:flex;flex-direction:column;justify-content:flex-end;padding:20px;}
    .overlay{position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,0.1),rgba(0,0,0,0.75));}
    .banner-content{position:relative;z-index:1;}
    .cat-badge{display:inline-block;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:700;color:#fff;margin-bottom:8px;background:${bgColor};}
    .event-title{color:#fff;font-size:22px;font-weight:900;margin-bottom:8px;line-height:1.3;}
    .meta{color:rgba(255,255,255,0.8);font-size:12px;line-height:1.8;}
    .tear{display:flex;align-items:center;background:#F0F2F8;position:relative;}
    .tear-circle{width:20px;height:20px;border-radius:50%;background:#F0F2F8;flex-shrink:0;}
    .tear-line{flex:1;height:2px;border-top:2px dashed #E0E0E0;margin:0 4px;}
    .body{display:flex;padding:20px;gap:16px;}
    .qr-section{display:flex;flex-direction:column;align-items:center;gap:6px;flex-shrink:0;}
    .qr-img{border:3px solid #0A0E27;border-radius:12px;padding:4px;}
    .qr-label{font-size:10px;color:#9BA3BF;text-align:center;}
    .qr-ref{font-size:12px;font-weight:900;color:#0A0E27;letter-spacing:1px;}
    .details{flex:1;}
    .detail-row{display:flex;align-items:flex-start;margin-bottom:10px;}
    .detail-icon{font-size:14px;margin-right:8px;margin-top:1px;}
    .detail-label{font-size:10px;color:#9BA3BF;display:block;}
    .detail-value{font-size:13px;font-weight:600;color:#0A0E27;}
    .detail-value.highlight{color:#00C896;font-weight:800;font-size:15px;}
    .footer{background:linear-gradient(90deg,#0A0E27,#1A2151);padding:14px 20px;display:flex;justify-content:space-between;align-items:center;}
    .footer-label{font-size:9px;color:rgba(255,255,255,0.5);letter-spacing:1px;display:block;margin-bottom:3px;}
    .footer-ref{color:#FF6B35;font-size:16px;font-weight:900;letter-spacing:2px;}
    .footer-brand{color:#fff;font-size:13px;font-weight:700;}
    .print-btn{display:block;width:100%;padding:14px;background:#FF6B35;color:#fff;border:none;font-size:15px;font-weight:700;cursor:pointer;text-align:center;}
    .print-btn:hover{background:#E55A25;}
    @media print{.print-btn{display:none;}}
  </style>
</head>
<body>
<div class="ticket">
  <div class="banner">
    <div class="overlay"></div>
    <div class="banner-content">
      <span class="cat-badge">${cat?.icon || '🎟️'} ${cat?.label || 'Event'}</span>
      <div class="event-title">${ticket.eventTitle || ''}</div>
      <div class="meta">
        📅 ${ticket.eventDate ? new Date(ticket.eventDate?.seconds ? ticket.eventDate.seconds * 1000 : ticket.eventDate).toDateString() : 'Date on file'}<br>
        📍 ${ticket.eventVenue || 'Venue on file'}
      </div>
    </div>
  </div>
  <div class="tear">
    <div class="tear-circle" style="margin-left:-10px;"></div>
    <div class="tear-line"></div>
    <div class="tear-circle" style="margin-right:-10px;"></div>
  </div>
  <div class="body">
    <div class="qr-section">
      <img class="qr-img" src="${qrUrl}" width="130" height="130" alt="QR Code">
      <div class="qr-label">Scan to verify</div>
      <div class="qr-ref">${bookingRef}</div>
    </div>
    <div class="details">
      ${[
        { icon:'👤', label:'Holder',   value: ticket.userName,                          cls:'' },
        { icon:'📧', label:'Email',    value: ticket.userEmail,                         cls:'' },
        { icon:'📱', label:'Phone',    value: ticket.userPhone || '—',                  cls:'' },
        { icon:'🎟️', label:'Quantity', value: `${ticket.quantity} ticket(s)`,           cls:'' },
        { icon:'💰', label:'Amount',   value: `KES ${Number(ticket.totalAmount||0).toLocaleString()}`, cls:'highlight' },
        { icon:'💳', label:'Payment',  value: (ticket.paymentMethod||'').toUpperCase(), cls:'' },
      ].map(r => `
        <div class="detail-row">
          <span class="detail-icon">${r.icon}</span>
          <div>
            <span class="detail-label">${r.label}</span>
            <span class="detail-value ${r.cls}">${r.value}</span>
          </div>
        </div>`).join('')}
    </div>
  </div>
  <div class="footer">
    <div>
      <span class="footer-label">BOOKING REFERENCE</span>
      <span class="footer-ref">${bookingRef}</span>
    </div>
    <div>
      <span class="footer-label">POWERED BY</span>
      <span class="footer-brand">✦ Plannify</span>
    </div>
  </div>
  <button class="print-btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
</div>
</body>
</html>`;
};

export default TicketCard;

const styles = StyleSheet.create({
  card:              { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, marginBottom: SPACING.lg, overflow: 'hidden', ...SHADOWS.large },
  banner:            { minHeight: 180, justifyContent: 'flex-end' },
  bannerContent:     { padding: SPACING.md, paddingTop: SPACING.xl, zIndex: 1 },
  catBadge:          { alignSelf: 'flex-start', paddingHorizontal: SPACING.sm, paddingVertical: 3, borderRadius: RADIUS.round, marginBottom: SPACING.sm },
  catBadgeText:      { color: COLORS.white, fontSize: FONTS.xs, fontWeight: FONTS.bold },
  statusBadge:       { position: 'absolute', top: SPACING.sm, right: SPACING.sm, paddingHorizontal: SPACING.sm, paddingVertical: 3, borderRadius: RADIUS.round },
  statusBadgeText:   { color: COLORS.white, fontSize: 10, fontWeight: FONTS.bold },
  eventTitle:        { fontSize: FONTS.xl, fontWeight: FONTS.extraBold, color: COLORS.white, marginBottom: SPACING.sm, lineHeight: 26 },
  bannerMeta:        { gap: 2 },
  bannerMetaText:    { color: 'rgba(255,255,255,0.85)', fontSize: FONTS.xs, lineHeight: 18 },
  tear:              { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, height: 24 },
  tearCircleLeft:    { width: 22, height: 22, borderRadius: 11, backgroundColor: COLORS.background, marginLeft: -11 },
  tearDash:          { flex: 1, height: 1.5, backgroundColor: COLORS.lightGray, marginHorizontal: 1 },
  tearCircleRight:   { width: 22, height: 22, borderRadius: 11, backgroundColor: COLORS.background, marginRight: -11 },
  body:              { flexDirection: 'row', padding: SPACING.md, gap: SPACING.md, alignItems: 'flex-start' },
  qrSection:         { alignItems: 'center', width: 130 },
  qrWrapper:         { padding: 6, backgroundColor: COLORS.white, borderRadius: RADIUS.md, borderWidth: 2.5, borderColor: COLORS.secondary, ...SHADOWS.small },
  qrScan:            { fontSize: 10, color: COLORS.gray, marginTop: 6, textAlign: 'center' },
  qrRef:             { fontSize: FONTS.xs, fontWeight: FONTS.extraBold, color: COLORS.secondary, letterSpacing: 1, textAlign: 'center', marginTop: 2 },
  details:           { flex: 1 },
  detailRow:         { flexDirection: 'row', alignItems: 'flex-start', marginBottom: SPACING.sm },
  detailIcon:        { fontSize: 13, marginRight: 6, marginTop: 2, width: 18 },
  detailLabel:       { fontSize: 9, color: COLORS.gray, letterSpacing: 0.5, marginBottom: 1 },
  detailValue:       { fontSize: FONTS.sm, fontWeight: FONTS.semiBold, color: COLORS.secondary },
  footer:            { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.md },
  footerLeft:        { flex: 1 },
  footerRight:       { alignItems: 'flex-end' },
  footerLabel:       { fontSize: 9, color: 'rgba(255,255,255,0.5)', letterSpacing: 1, marginBottom: 3 },
  footerRef:         { fontSize: FONTS.lg, fontWeight: FONTS.extraBold, color: COLORS.primary, letterSpacing: 2 },
  footerBrand:       { fontSize: FONTS.sm, fontWeight: FONTS.bold, color: COLORS.white },
  downloadBtn:       { backgroundColor: COLORS.secondary, padding: SPACING.md, alignItems: 'center', borderTopWidth: 1, borderTopColor: COLORS.lightGray },
  downloadBtnText:   { color: COLORS.white, fontWeight: FONTS.bold, fontSize: FONTS.md },
});
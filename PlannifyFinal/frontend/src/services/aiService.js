import { db } from './firebase';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';

const GEMINI_API_KEY = 'AIzaSyAlAk_cFGjX20tQbWLebV1g_di1X8ZGC9Q';

// Updated model name — gemini-2.0-flash is the current free model
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`;
const callGemini = async (prompt) => {
  const response = await fetch(GEMINI_URL, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `HTTP ${response.status}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from AI');
  return text;
};

export const getEventRecommendations = async (userProfile) => {
  try {
    const snap   = await getDocs(query(collection(db, 'events'), where('status', '==', 'active'), limit(10)));
    const events = snap.docs.map(d => d.data());
    const list   = events.map(e => `- ${e.title} (${e.category}, KES ${e.ticketPrice}, ${e.venue})`).join('\n');
    const prompt = `You are an event recommendation engine for Kenya.\nUser: ${userProfile.name}, Role: ${userProfile.role}\n\nAvailable events:\n${list || 'No events yet'}\n\nRecommend the top 3 events with reasons. Keep it concise.`;
    return { success: true, recommendations: await callGemini(prompt) };
  } catch (e) { return { success: false, error: e.message }; }
};

export const analyzeBudget = async (budgetData, eventDetails) => {
  try {
    const prompt = `You are a financial advisor for Kenyan events.\n\nEvent: ${eventDetails.title}\nBudget: KES ${budgetData.totalBudget}\nSpent: KES ${budgetData.totalSpent}\nRemaining: KES ${budgetData.remaining}\nUsed: ${budgetData.usedPercent}%\n\nGive: 1) Budget health 2) Top 3 savings tips 3) Risk assessment. Be concise.`;
    return { success: true, analysis: await callGemini(prompt) };
  } catch (e) { return { success: false, error: e.message }; }
};

export const getVenueRecommendations = async (eventType, guests, city = 'Nairobi', budget) => {
  try {
    const prompt = `You are a venue expert in Kenya.\n\nEvent: ${eventType}, Guests: ${guests}, City: ${city}, Budget: KES ${budget}\n\nRecommend 5 real venues in ${city} Kenya. Include name, capacity, cost range, and why it suits this event.`;
    return { success: true, venues: await callGemini(prompt) };
  } catch (e) { return { success: false, error: e.message }; }
};

export const generateEventDescription = async (details) => {
  try {
    const prompt = `Write a professional 3-paragraph event description for:\nTitle: ${details.title}\nCategory: ${details.category}\nDate: ${details.date}\nVenue: ${details.venue}\nPrice: KES ${details.ticketPrice || details.price}\n\nMake it exciting and suitable for a Kenyan audience. Max 150 words.`;
    return { success: true, description: await callGemini(prompt) };
  } catch (e) { return { success: false, error: e.message }; }
};

export const getEventManagementAdvice = async (eventData, stage = 'planning') => {
  try {
    const prompt = `You are an expert Kenyan event manager.\n\nEvent: ${eventData.title}, Category: ${eventData.category}, Guests: ${eventData.totalTickets}, Venue: ${eventData.venue}, Stage: ${stage}\n\nGive: 1) Priority tasks 2) Common mistakes to avoid 3) Pro tips 4) Success metrics. Be practical and Kenya-specific.`;
    return { success: true, advice: await callGemini(prompt) };
  } catch (e) { return { success: false, error: e.message }; }
};

export const smartGuestListOptimization = async (guestStats, capacity, eventType) => {
  try {
    const prompt = `Guest management for a ${eventType} event in Kenya.\n\nInvited: ${guestStats.total}, Confirmed: ${guestStats.confirmed}, Declined: ${guestStats.declined}, Pending: ${guestStats.pending}, Capacity: ${capacity}\n\nGive: 1) RSVP analysis 2) Should we invite more? 3) Follow-up tips 4) Attendance prediction.`;
    return { success: true, optimization: await callGemini(prompt) };
  } catch (e) { return { success: false, error: e.message }; }
};
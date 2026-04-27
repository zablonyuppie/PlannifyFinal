// ============================================================
// src/navigation/RootNavigator.js
// Fixed: organizer role correctly routes to OrganizerStack
// ============================================================

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator }   from '@react-navigation/bottom-tabs';
import { Text, View, ActivityIndicator } from 'react-native';
import { COLORS, FONTS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

// Auth screens
import SplashScreen      from '../screens/Auth/SplashScreen';
import LoginScreen       from '../screens/Auth/LoginScreen';
import RegisterScreen    from '../screens/Auth/RegisterScreen';
import PhoneAuthScreen   from '../screens/Auth/PhoneAuthScreen';
import SetPasswordScreen from '../screens/Auth/SetPasswordScreen';

// Landing
import LandingScreen from '../screens/Landing/LandingScreen';

// Attendee screens
import AttendeeHomeScreen        from '../screens/Attendee/HomeScreen';
import EventDetailScreen         from '../screens/Attendee/EventDetailScreen';
import BookingScreen             from '../screens/Attendee/BookingScreen';
import BookingConfirmationScreen from '../screens/Attendee/BookingConfirmationScreen';
import MyTicketsScreen           from '../screens/Attendee/MyTicketsScreen';
import CalendarScreen            from '../screens/Attendee/CalendarScreen';

// Organizer screens
import OrganizerHomeScreen from '../screens/Organizer/OrganizerHomeScreen';
import CreateEventScreen   from '../screens/Organizer/CreateEventScreen';
import ManageEventScreen   from '../screens/Organizer/ManageEventScreen';

// Shared
import ProfileScreen     from '../screens/Shared/ProfileScreen';

// New features
import EventMapScreen    from '../screens/Map/EventMapScreen';
import AIAssistantScreen from '../screens/AI/AIAssistantScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

const TabIcon = ({ emoji, label, focused }) => (
  <View style={{ alignItems: 'center' }}>
    <Text style={{ fontSize: focused ? 22 : 18 }}>{emoji}</Text>
    <Text style={{
      fontSize: 10,
      color: focused ? COLORS.primary : COLORS.gray,
      fontWeight: focused ? FONTS.bold : FONTS.regular,
      marginTop: 2,
    }}>
      {label}
    </Text>
  </View>
);

const tabBarStyle = {
  headerShown:     false,
  tabBarShowLabel: false,
  tabBarStyle:     {
    backgroundColor: COLORS.white,
    borderTopColor:  COLORS.lightGray,
    height:          65,
    paddingBottom:   8,
  },
};

// Attendee bottom tabs
const AttendeeTabs = () => (
  <Tab.Navigator screenOptions={tabBarStyle}>
    <Tab.Screen name="AttendeeHome"    component={AttendeeHomeScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" label="Home"     focused={focused} /> }} />
    <Tab.Screen name="CalendarTab"     component={CalendarScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="📅" label="Calendar" focused={focused} /> }} />
    <Tab.Screen name="MyTickets"       component={MyTicketsScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🎟️" label="Tickets"  focused={focused} /> }} />
    <Tab.Screen name="AITab"           component={AIAssistantScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🤖" label="AI"       focused={focused} /> }} />
    <Tab.Screen name="AttendeeProfile" component={ProfileScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="👤" label="Profile"  focused={focused} /> }} />
  </Tab.Navigator>
);

// Organizer bottom tabs
const OrganizerTabs = () => (
  <Tab.Navigator screenOptions={tabBarStyle}>
    <Tab.Screen name="OrganizerDashboard" component={OrganizerHomeScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="📊" label="Events"   focused={focused} /> }} />
    <Tab.Screen name="AITab"              component={AIAssistantScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🤖" label="AI"       focused={focused} /> }} />
    <Tab.Screen name="OrganizerProfile"   component={ProfileScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="👤" label="Profile"  focused={focused} /> }} />
  </Tab.Navigator>
);

// Auth stack — starts with Landing page
const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Landing"     component={LandingScreen} />
    <Stack.Screen name="Splash"      component={SplashScreen} />
    <Stack.Screen name="Login"       component={LoginScreen} />
    <Stack.Screen name="Register"    component={RegisterScreen} />
    <Stack.Screen name="PhoneAuth"   component={PhoneAuthScreen} />
    <Stack.Screen name="SetPassword" component={SetPasswordScreen} />
  </Stack.Navigator>
);

// Attendee full stack
const AttendeeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="AttendeeMain"        component={AttendeeTabs} />
    <Stack.Screen name="EventDetail"         component={EventDetailScreen} />
    <Stack.Screen name="Booking"             component={BookingScreen} />
    <Stack.Screen name="BookingConfirmation" component={BookingConfirmationScreen} />
    <Stack.Screen name="EventMap"            component={EventMapScreen} />
    <Stack.Screen name="Calendar"            component={CalendarScreen} />
    <Stack.Screen name="AIAssistant"         component={AIAssistantScreen} />
    <Stack.Screen name="SetPassword"         component={SetPasswordScreen} />
  </Stack.Navigator>
);

// Organizer full stack
const OrganizerStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="OrganizerMain" component={OrganizerTabs} />
    <Stack.Screen name="CreateEvent"   component={CreateEventScreen} />
    <Stack.Screen name="ManageEvent"   component={ManageEventScreen} />
    <Stack.Screen name="EventMap"      component={EventMapScreen} />
    <Stack.Screen name="AIAssistant"   component={AIAssistantScreen} />
    <Stack.Screen name="SetPassword"   component={SetPasswordScreen} />
  </Stack.Navigator>
);

// Loading screen while auth state resolves
const SplashLoading = () => (
  <View style={{ flex: 1, backgroundColor: COLORS.secondary, alignItems: 'center', justifyContent: 'center' }}>
    <Text style={{ fontSize: 52, marginBottom: 20 }}>🎟️</Text>
    <ActivityIndicator color={COLORS.primary} size="large" />
    <Text style={{ color: 'rgba(255,255,255,0.5)', marginTop: 16, fontSize: 14 }}>Starting Plannify Events...</Text>
  </View>
);

const RootNavigator = () => {
  const { user, userProfile, loading } = useAuth();

  // Show loading while Firebase resolves auth state
  if (loading) return <SplashLoading />;

  return (
    <NavigationContainer>
      {!user
        // Not logged in — show auth screens
        ? <AuthStack />
        // Logged in — route by role
        // IMPORTANT: wait for userProfile to load before routing
        // This prevents organizers being sent to AttendeeStack
        : !userProfile
          ? <SplashLoading />
          : userProfile.role === 'organizer'
            ? <OrganizerStack />
            : <AttendeeStack />
      }
    </NavigationContainer>
  );
};

export default RootNavigator;
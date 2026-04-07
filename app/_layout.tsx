import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ConvexProvider, ConvexReactClient, useQuery } from 'convex/react';
import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { api } from '@/convex/_generated/api';
import { registerForPushNotifications } from '@/hooks/use-notifications';

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL as string);

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function AnnouncementWatcher() {
  const announcements = useQuery(api.announcements.list, { activeOnly: true });
  const prevCountRef = useRef<number | null>(null);

  useEffect(() => {
    if (!announcements) return;
    const count = announcements.length;

    if (prevCountRef.current !== null && count > prevCountRef.current) {
      const newest = announcements[0];
      Notifications.scheduleNotificationAsync({
        content: {
          title: '📢 New Announcement',
          body: newest.title,
          data: { type: 'announcement' },
        },
        trigger: null, // fire immediately
      });
    }
    prevCountRef.current = count;
  }, [announcements]);

  return null;
}

function AppProviders({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    registerForPushNotifications();
  }, []);

  return (
    <>
      <AnnouncementWatcher />
      {children}
    </>
  );
}

export default function RootLayout() {
  return (
    <ConvexProvider client={convex}>
      <AppProviders>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="university/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="department/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="compare" options={{ headerShown: false }} />
        </Stack>
        <StatusBar style="dark" />
      </AppProviders>
    </ConvexProvider>
  );
}

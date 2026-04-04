import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ConvexProvider, ConvexReactClient } from 'convex/react';

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL as string);

export default function RootLayout() {
  return (
    <ConvexProvider client={convex}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="university/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="department/[id]" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="dark" />
    </ConvexProvider>
  );
}

import "@/themes/unistyles";
import "@/translations/i18n";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { ThemeProvider } from "expo-router/react-navigation";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";

import { Approval } from "@/constants/Approval";
import { OS } from "@/constants/Os";
import { useAccount } from "@/hooks/useAccount";
import useNavigationTheme from "@/hooks/useTheme";
import { queryClient } from "@/queryClient";
import { isVersionAboveOrEqualToSupported } from "@/services/firebase/app-version";
import { onAuthStateChanged } from "@/services/firebase/auth";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Platform } from "react-native";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const navigationTheme = useNavigationTheme();
  // expo-font config plugin only embeds fonts for native; web needs runtime loading
  const [fontsLoaded] = useFonts({
    "Google Sans Flex": require("@expo-google-fonts/google-sans-flex/400Regular/GoogleSansFlex_400Regular.ttf"),
    Niramit: require("@expo-google-fonts/niramit/400Regular/Niramit_400Regular.ttf"),
  });

  const isSupported = useQuery(
    {
      queryKey: ["supported"],
      queryFn: isVersionAboveOrEqualToSupported,
    },
    queryClient,
  );

  const { data: account, isLoading: isAccountLoading } = useAccount(
    queryClient,
    userId,
  );

  useEffect(() => {
    return onAuthStateChanged((user) => {
      if (!user) {
        queryClient.clear();
      }

      setUserId((user as { uid: string } | null)?.uid ?? null);
      setIsLoggedIn(!!user);
      setAuthReady((prev) => {
        if (!prev) SplashScreen.hideAsync();
        return true;
      });
    });
  }, []);

  const showApp =
    authReady && fontsLoaded && (!isLoggedIn || !isAccountLoading);

  return (
    <ThemeProvider value={navigationTheme}>
      <QueryClientProvider client={queryClient}>
        {showApp && (
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Protected
              guard={
                Platform.OS === OS.Android &&
                isSupported.isSuccess &&
                isSupported.data === false
              }
            >
              <Stack.Screen
                name="app-update"
                options={{
                  headerShown: false,
                  gestureEnabled: false,
                }}
              />
            </Stack.Protected>

            <Stack.Protected
              guard={
                !isLoggedIn &&
                !(
                  Platform.OS === OS.Android &&
                  isSupported.isSuccess &&
                  isSupported.data === false
                )
              }
            >
              <Stack.Screen name="index" />
              <Stack.Screen name="sign-up" />
            </Stack.Protected>

            <Stack.Protected
              guard={isLoggedIn && account?.approval === Approval.Accepted}
            >
              <Stack.Screen name="(tabs)" />
            </Stack.Protected>

            <Stack.Protected
              guard={isLoggedIn && account?.approval !== Approval.Accepted}
            >
              <Stack.Screen name="verify" />
            </Stack.Protected>

            <Stack.Screen
              name="what-is-new"
              options={{
                headerShown: false,
                gestureEnabled: false,
              }}
            />
          </Stack>
        )}
      </QueryClientProvider>
    </ThemeProvider>
  );
}

import "@/themes/unistyles";
import "@/translations/i18n";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { ThemeProvider } from "expo-router/react-navigation";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";

import { Approval } from "@/constants/Approval";
import { OS } from "@/constants/Os";
import useNavigationTheme from "@/hooks/useTheme";
import { queryClient } from "@/queryClient";
import { getAccount } from "@/services/firebase/accounts";
import { isVersionAboveOrEqualToSupported } from "@/services/firebase/app-version";
import { onAuthStateChanged } from "@/services/firebase/auth";
import { useAppStore } from "@/store/appStore";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Platform } from "react-native";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [remounting, setRemounting] = useState(false);
  const navigationTheme = useNavigationTheme();
  const approval = useAppStore((s) => s.approval);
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

  useEffect(() => {
    const { setAccount, clearAccount } = useAppStore.getState();
    return onAuthStateChanged(async (user) => {
      const firebaseUser = user as { uid: string; email: string | null } | null;
      if (firebaseUser) {
        const account = await getAccount(firebaseUser.uid);
        if (account) {
          setAccount({
            role: account.role,
            approval: account.approval,
          });
        }
      } else {
        // Workaround for expo-router Stack.Protected bug (expo/expo#37316):
        // Unmount the Stack before guards change true→false, then remount fresh.
        setRemounting(true);
        clearAccount();
      }
      setIsLoggedIn(!!user);
      if (!authReady) {
        setAuthReady(true);
        SplashScreen.hideAsync();
      }
    });
  }, [authReady]);

  // Remount the Stack after logout unmounted it
  useEffect(() => {
    if (!remounting) return;
    const id = setTimeout(() => setRemounting(false), 0);
    return () => clearTimeout(id);
  }, [remounting]);

  return (
    <ThemeProvider value={navigationTheme}>
      <QueryClientProvider client={queryClient}>
        {authReady && fontsLoaded && !remounting && (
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
              guard={isLoggedIn && approval === Approval.Accepted}
            >
              <Stack.Screen name="(tabs)" />
            </Stack.Protected>

            <Stack.Protected
              guard={isLoggedIn && approval !== Approval.Accepted}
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

import { HapticTab } from "@/components/HapticTap";
import { ThemedText } from "@/components/ThemedText";
import WhatIsNewBottomSheet from "@/components/WhatIsNew/WhatIsNewBottomSheet.web";
import { accountsCollection } from "@/config/firebase";
import { Approval } from "@/constants/Approval";
import { Role } from "@/constants/Role";
import { useIsWebKeyboardShown } from "@/hooks/useIsWebKeyboardShown";
import { fetchAllAccounts } from "@/services/firebase/accounts";
import { deletePastEvents } from "@/services/firebase/events";
import { useAppStore } from "@/store/appStore";
import { useTranslation } from "@/translations/i18n";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { query, where } from "@react-native-firebase/firestore";
import { skipToken, useQuery } from "@tanstack/react-query";
import { Tabs } from "expo-router";
import { ComponentProps, useEffect } from "react";
import { useUnistyles } from "react-native-unistyles";

type BottomTabNavigationOptions = NonNullable<
  ComponentProps<typeof Tabs>["screenOptions"]
>;

export default function TabsLayout() {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const role = useAppStore((s) => s.role);
  const isKeyboardShown = useIsWebKeyboardShown();
  const { data } = useQuery({
    queryKey: ["not-approved-users-number"],
    queryFn:
      role === Role.BoardMember || role === Role.Advisor
        ? () =>
            fetchAllAccounts(
              query(
                accountsCollection,
                where("approval", "==", Approval.Unknown),
              ),
            )
        : skipToken,
  });

  const screenOptions: BottomTabNavigationOptions = {
    tabBarInactiveTintColor: theme.tabBar.inactiveTintColor,
    tabBarActiveTintColor: theme.tabBar.activeTintColor,
    headerShown: false,
    tabBarButton: HapticTab,
    tabBarLabel: ({ color, children }) => (
      <ThemedText type="menu" style={[{ color }]}>
        {children}
      </ThemedText>
    ),
    tabBarIconStyle: {
      overflow: "visible",
    },
    tabBarStyle: {
      borderTopWidth: 0,
      backgroundColor: theme.tabBar.backgroundColor,
      boxShadow: theme.tabBar.shadow,
      // `tabBarHideOnKeyboard` relies on React Native's keyboard events, which never fire on web.
      display: isKeyboardShown ? "none" : "flex",
    },
  };

  useEffect(() => {
    deletePastEvents().catch(console.error);
  }, []);

  return (
    <>
      <Tabs screenOptions={screenOptions}>
        <Tabs.Screen
          name="home"
          options={{
            title: t("tabs.home"),
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="cabin" size={24} color={color} />
            ),
            tabBarLabelStyle: { fontFamily: "Google Sans Flex" },
          }}
        />

        <Tabs.Screen
          name="bestuur"
          options={{
            title: t("tabs.bestuur.title"),
            tabBarBadge:
              data && data.length !== 0
                ? data.length > 9
                  ? "9+"
                  : String(data.length)
                : undefined,
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="groups" size={24} color={color} />
            ),
            tabBarLabelStyle: {
              backgroundColor: theme.colors.warnings["error"],
            },
            href:
              role === Role.BoardMember || role === Role.Advisor
                ? "/bestuur"
                : null,
          }}
        />

        <Tabs.Screen
          name="settings"
          options={{
            title: t("tabs.settings.main"),
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="settings" size={24} color={color} />
            ),
            tabBarLabelStyle: { fontFamily: "Google Sans Flex" },
          }}
        />
      </Tabs>
      <WhatIsNewBottomSheet />
    </>
  );
}

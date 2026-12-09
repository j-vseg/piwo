import {
  getInitialNotification,
  getMessaging,
  onNotificationOpenedApp,
} from "@react-native-firebase/messaging";
import { useQueryClient } from "@tanstack/react-query";
import { endOfWeek, startOfToday, startOfWeek } from "date-fns";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect } from "react";

import { fetchAllOccurrences } from "@/services/firebase/events";

// Android can report a single tap through both Firebase and expo-notifications.
const DUPLICATE_TAP_WINDOW_MS = 1000;

/**
 * Custom data that marks the "Aanwezigheid" notification. Add it in the
 * Firebase Console campaign under Additional options → Custom data.
 */
export const NOTIFICATION_ACTION_KEY = "action";
export const THIS_WEEK_AVAILABILITY_ACTION = "this-week-availability";

function isThisWeekAvailability(data: unknown): boolean {
  return (
    typeof data === "object" &&
    data !== null &&
    (data as Record<string, unknown>)[NOTIFICATION_ACTION_KEY] ===
      THIS_WEEK_AVAILABILITY_ACTION
  );
}

/**
 * When the user opens the "Aanwezigheid" notification: open the activity's
 * detail screen if there is exactly one activity this week, otherwise show the
 * home overview. Other notifications just open the app as usual.
 */
export function useNotificationNavigation() {
  const queryClient = useQueryClient();

  useEffect(() => {
    let lastHandledAt = 0;

    const openThisWeek = async (data: unknown, source: string) => {
      console.log("[notification-nav] tap from", source, "data:", data);
      if (!isThisWeekAvailability(data)) {
        console.log(
          "[notification-nav] no action=this-week-availability, ignoring",
        );
        return;
      }

      const now = Date.now();
      if (now - lastHandledAt < DUPLICATE_TAP_WINDOW_MS) return;
      lastHandledAt = now;

      router.navigate("/home");

      try {
        const start = startOfWeek(startOfToday(), { weekStartsOn: 1 });
        const end = endOfWeek(startOfToday(), { weekStartsOn: 1 });
        // Same query key as ThisWeek, so the result is shared with the home screen.
        const occurrences = await queryClient.query({
          queryKey: ["this-week-occurrences", start, end],
          queryFn: () => fetchAllOccurrences(start, end),
        });

        console.log(
          "[notification-nav] activities this week:",
          occurrences.map((o) => o.id),
        );
        if (occurrences.length === 1) {
          router.push({
            pathname: "/(tabs)/home/activity",
            params: { id: occurrences[0].id },
          });
        }
      } catch (error) {
        console.error("Failed to resolve notification destination", error);
      }
    };

    const messaging = getMessaging();

    // App was launched from a quit state by tapping a push notification.
    getInitialNotification(messaging).then((message) => {
      if (message) openThisWeek(message.data, "getInitialNotification");
    });

    // App was brought back from the background by tapping a push notification.
    const unsubscribeOpened = onNotificationOpenedApp(messaging, (message) =>
      openThisWeek(message.data, "onNotificationOpenedApp"),
    );

    // Tap on a notification the app showed itself while in the foreground.
    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener((response) =>
        openThisWeek(
          response.notification.request.content.data,
          "expo-notifications",
        ),
      );

    return () => {
      unsubscribeOpened();
      responseSubscription.remove();
    };
  }, [queryClient]);
}

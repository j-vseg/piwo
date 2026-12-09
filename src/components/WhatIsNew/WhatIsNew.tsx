import { Group } from "@/components/Group";
import { IconName, IconSymbol } from "@/components/IconSymbol/IconSymbol";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { OS } from "@/constants/Os";
import { Role } from "@/constants/Role";
import { useAppStore } from "@/store/appStore";
import { Platform } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

type FeatureItem = {
  icon: IconName;
  webIcon: string;
  title: string;
  description: string;
  adminOnly?: boolean;
};

export const FEATURES_VERSION = 4;

const features: FeatureItem[] = [
  {
    icon: "keyboard",
    webIcon: "keyboard",
    title: "Makkelijker typen",
    description:
      "Het toetsenbord bedekt geen invoervelden meer. Spring met 'volgende' naar het volgende veld en verstuur met 'gereed'.",
  },
  {
    icon: "notifications_active",
    webIcon: "notifications-active",
    title: "Direct naar je activiteit",
    description:
      "Alleen op Android: tik op de melding voor je beschikbaarheid deze week en je komt meteen bij de activiteit.",
  },
];

function getIcon(feature: FeatureItem): IconName {
  return Platform.OS === OS.Web ? (feature.webIcon as IconName) : feature.icon;
}

export default function WhatIsNewOverview() {
  const { theme } = useUnistyles();
  const role = useAppStore((s) => s.role);
  const isAdmin = role === Role.BoardMember || role === Role.Advisor;

  const visibleFeatures = features.filter((f) => !f.adminOnly || isAdmin);

  return (
    <ThemedView style={styles.featureList}>
      {visibleFeatures.map((feature, index) => (
        <Group key={index}>
          <ThemedView style={styles.featureItem}>
            <ThemedView style={styles.iconContainer}>
              <IconSymbol
                size={24}
                name={getIcon(feature)}
                color={theme.colors.dark["black"]}
              />
            </ThemedView>
            <ThemedView style={styles.textContainer}>
              <ThemedText type="h4">{feature.title}</ThemedText>
              <ThemedText type="bodySmall" style={styles.description}>
                {feature.description}
              </ThemedText>
            </ThemedView>
          </ThemedView>
        </Group>
      ))}
    </ThemedView>
  );
}
const styles = StyleSheet.create((theme) => ({
  featureList: {
    gap: theme.spacing(3),
  },
  featureItem: {
    flexDirection: "row",
    gap: theme.spacing(4),
    padding: theme.spacing(4),
    backgroundColor: theme.colors.light["white"],
    alignItems: "flex-start",
  },
  iconContainer: {
    backgroundColor: theme.colors.transparent,
    paddingTop: 2,
  },
  textContainer: {
    flex: 1,
    backgroundColor: theme.colors.transparent,
    gap: theme.spacing(1),
  },
  description: {
    color: theme.colors.dark.greyMedium,
  },
}));

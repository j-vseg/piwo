import WhatIsNewOverview, {
  FEATURES_VERSION,
} from "@/components/WhatIsNew/WhatIsNew";
import { useTranslation } from "@/translations/i18n";
import { useState } from "react";
import BottomSheet from "../BottomSheet/BottomSheet";
import Button from "../Button";
import { ThemedText } from "../ThemedText";

const STORAGE_KEY = "lastSeenFeaturesVersion";

function getLastSeenVersion(): number | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value !== null ? Number(value) : null;
  } catch {
    return null;
  }
}

export default function WhatIsNewBottomSheet() {
  const { t } = useTranslation();

  const shouldShow = getLastSeenVersion() !== FEATURES_VERSION;
  const [isPresented, setIsPresented] = useState(shouldShow);

  const handleDismiss = () => {
    setIsPresented(false);
    try {
      localStorage.setItem(STORAGE_KEY, String(FEATURES_VERSION));
    } catch {}
  };

  if (!shouldShow && !isPresented) return null;

  return (
    <BottomSheet
      title={t("tabs.settings.whatIsNew.title")}
      isPresented={isPresented}
      onDismiss={handleDismiss}
      initialSnapIndex={1}
    >
      <ThemedText>{t("tabs.settings.whatIsNew.intro")}</ThemedText>
      <WhatIsNewOverview />

      <Button
        content={t("tabs.settings.whatIsNew.button")}
        accessibilityLabel={t("tabs.settings.whatIsNew.button")}
        accessibilityHint={t("tabs.settings.whatIsNew.button")}
        onPress={handleDismiss}
      />
    </BottomSheet>
  );
}

import { useForm } from "react-hook-form";
import { StyleSheet } from "react-native-unistyles";

import { Alert } from "@/components/Alert";
import Button from "@/components/Button";
import TextInput from "@/components/TextInput";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { OS } from "@/constants/Os";
import { signInWithEmail } from "@/services/firebase/auth";
import { requestUserPermission } from "@/services/notifications";
import { useTranslation } from "@/translations/i18n";
import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, useWindowDimensions } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { EmailSheet } from "../components/EmailSheet";

type LoginForm = {
  email: string;
  password: string;
};

export default function LoginScreen() {
  const { t } = useTranslation();
  const { height } = useWindowDimensions();
  const { control, handleSubmit, setFocus } = useForm<LoginForm>({
    defaultValues: { email: "", password: "" },
  });
  const [emailOpen, setEmailOpen] = useState(false);

  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: async (data: LoginForm) =>
      signInWithEmail(data.email, data.password),
    onSuccess: async () => {
      if (Platform.OS === OS.Web) {
        const { requestWebNotificationPermission } =
          await import("@/services/notifications.web");
        requestWebNotificationPermission();
      } else {
        requestUserPermission();
      }
    },
  });

  return (
    <>
      <KeyboardAwareScrollView
        keyboardDismissMode="interactive"
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { minHeight: height }]}
      >
        <ThemedView style={styles.form}>
          <ThemedText type="h1">{t("tabs.login")}</ThemedText>
          {isSuccess && (
            <Alert
              variant="success"
              size="regular"
              description={t("login.success")}
            />
          )}
          {isError && (
            <Alert
              variant="warning"
              size="regular"
              description={t("login.error")}
            />
          )}

          <TextInput
            label={t("login.emailLabel")}
            control={control}
            name="email"
            rules={{
              required: t("login.emailRequired"),
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: t("login.emailInvalid"),
              },
            }}
            inputProps={{
              placeholder: t("login.emailPlaceholder"),
              autoCapitalize: "none",
              keyboardType: "email-address",
              autoComplete: "email",
              returnKeyType: "next",
              submitBehavior: "submit",
              onSubmitEditing: () => setFocus("password"),
            }}
          />

          <TextInput
            label={t("login.passwordLabel")}
            control={control}
            name="password"
            rules={{
              required: t("login.passwordRequired"),
              minLength: {
                value: 8,
                message: t("login.passwordMinLength"),
              },
            }}
            inputProps={{
              placeholder: t("login.passwordPlaceholder"),
              secureTextEntry: true,
              autoComplete: "password",
              autoCorrect: false,
              autoCapitalize: "none",
              returnKeyType: "done",
              submitBehavior: "submit",
              onSubmitEditing: handleSubmit((data) => mutate(data)),
            }}
          />

          <ThemedView style={styles.spacing}>
            <Button
              content={t("login.loginButton")}
              isPending={isPending}
              onPress={handleSubmit((data) => mutate(data))}
              accessibilityLabel={t("login.loginButton")}
              accessibilityHint={t("login.accessibilityHint")}
            />

            <ThemedView style={styles.spacing}>
              <TextInput
                label={t("login.passwordLabel")}
                control={control}
                name="password"
                rules={{
                  required: t("login.passwordRequired"),
                  minLength: {
                    value: 8,
                    message: t("login.passwordMinLength"),
                  },
                }}
                inputProps={{
                  placeholder: t("login.passwordPlaceholder"),
                  secureTextEntry: true,
                  autoComplete: "password",
                  autoCorrect: false,
                  autoCapitalize: "none",
                }}
              />
              <Pressable hitSlop={10} onPress={() => setEmailOpen(!emailOpen)}>
                <ThemedText
                  style={{ textDecorationLine: "underline" }}
                  type="bodySmaller"
                  selectable={false}
                >
                  {t("login.forgotPassword.title")}
                </ThemedText>
              </Pressable>
            </ThemedView>

            <ThemedView style={styles.spacing}>
              <Button
                content={t("login.loginButton")}
                isPending={isPending}
                onPress={handleSubmit((data) => mutate(data))}
                accessibilityLabel={t("login.loginButton")}
                accessibilityHint={t("login.accessibilityHint")}
              />
              <Pressable hitSlop={10} onPress={() => router.push("/sign-up")}>
                <ThemedText
                  style={{ textDecorationLine: "underline" }}
                  type="bodySmaller"
                  selectable={false}
                >
                  {t("login.noAccount")}
                </ThemedText>
              </Pressable>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </KeyboardAwareScrollView>

      <EmailSheet open={emailOpen} setOpen={setEmailOpen} />
    </>
  );
}

const styles = StyleSheet.create((theme) => ({
  scrollView: {
    flex: 1,
    backgroundColor: theme.screen.default.backgroundColor,
  },
  scrollContent: {
    justifyContent: "center",
    maxWidth: 800,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: theme.spacing(6),
    paddingVertical: 30,
  },
  form: {
    gap: theme.spacing(4),
  },
  spacing: {
    gap: theme.spacing(1),
  },
}));

import { StyleProp, ViewProps, ViewStyle } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { StyleSheet } from "react-native-unistyles";

import { ThemedView } from "./ThemedView";

/** The space between the keyboard and a focused field, in points. */
const KEYBOARD_OFFSET = 24;

type KeyboardAwareScreenProps = ViewProps & {
  scrollViewStyle?: StyleProp<ViewStyle>;
};

export function KeyboardAwareScreen({
  children,
  style,
  scrollViewStyle,
  testID,
}: KeyboardAwareScreenProps) {
  return (
    // Scrolls only when the keyboard would cover the focused field, on iOS and Android alike.
    <KeyboardAwareScrollView
      style={[styles.scrollView, scrollViewStyle]}
      contentContainerStyle={styles.scrollContent}
      contentInsetAdjustmentBehavior="automatic"
      bottomOffset={KEYBOARD_OFFSET}
      // A spacer below the content makes room for the keyboard. The default "insets" mode scrolls
      // back by hand when the keyboard hides, which miscounts the header's content inset: the
      // content then jumps under the header and back.
      mode="layout"
      // The first tap on a button below a field presses it, instead of only closing the keyboard.
      keyboardShouldPersistTaps="handled"
      testID={testID}
    >
      <ThemedView style={[styles.contentContainer, style]}>
        {children}
      </ThemedView>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  scrollView: {
    flex: 1,
    backgroundColor: theme.screen.default.backgroundColor,
  },
  // Lets the content fill the screen, so a screen can center its content vertically.
  scrollContent: {
    flexGrow: 1,
  },
  contentContainer: {
    flex: 1,
    width: "100%",
    maxWidth: 800,
    alignSelf: "center",
    // The side insets are only there in landscape, around the notch and the rounded corners.
    paddingLeft: rt.insets.left + theme.spacing(3),
    paddingRight: rt.insets.right + theme.spacing(3),
    paddingTop: theme.spacing(4),
    paddingBottom: 30,
  },
}));

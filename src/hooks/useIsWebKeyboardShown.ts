import { useEffect, useState } from "react";

/** How much the visible height must shrink before we count it as the on-screen keyboard, in px. */
const KEYBOARD_MIN_HEIGHT = 150;

/** Input types that open a picker instead of the on-screen keyboard. */
const NON_TEXT_INPUT_TYPES = new Set([
  "button",
  "checkbox",
  "color",
  "date",
  "datetime-local",
  "file",
  "month",
  "radio",
  "range",
  "reset",
  "submit",
  "time",
  "week",
]);

function isTextFieldFocused() {
  const element = document.activeElement;
  if (element instanceof HTMLTextAreaElement) return true;
  if (element instanceof HTMLInputElement) {
    return !NON_TEXT_INPUT_TYPES.has(element.type);
  }
  return element instanceof HTMLElement && element.isContentEditable;
}

/**
 * Whether the on-screen keyboard is open, in a mobile browser.
 *
 * React Native's `Keyboard` events never fire on web, so this checks that a text field is focused
 * and that the visible area shrank. The focus check alone is not enough: on Android the back
 * button closes the keyboard and leaves the field focused.
 */
export function useIsWebKeyboardShown() {
  const [isKeyboardShown, setIsKeyboardShown] = useState(false);

  useEffect(() => {
    const viewport = window.visualViewport;
    const getHeight = () => viewport?.height ?? window.innerHeight;
    let fullHeight = getHeight();
    let width = window.innerWidth;

    const update = () => {
      // A new width means the device rotated, which changes the full height too.
      if (window.innerWidth !== width) {
        width = window.innerWidth;
        fullHeight = getHeight();
      }
      const height = getHeight();
      if (!isTextFieldFocused()) fullHeight = Math.max(fullHeight, height);
      setIsKeyboardShown(
        isTextFieldFocused() && fullHeight - height > KEYBOARD_MIN_HEIGHT,
      );
    };

    viewport?.addEventListener("resize", update);
    window.addEventListener("resize", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      viewport?.removeEventListener("resize", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
    };
  }, []);

  return isKeyboardShown;
}

import {
  builtInMessages,
  type PickerMessages,
} from "@tensorpass/aiconnect-react";

/** A page that was open before AI Wallet was added cannot see it. */
const REFRESH_HINT = "After you add it, refresh this page.";

export const PICKER_TEXTS: PickerMessages = {
  ...builtInMessages.en,
  installText: (browser) =>
    `${builtInMessages.en.installText(browser)} ${REFRESH_HINT}`,
};

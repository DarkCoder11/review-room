import { useAiConnect } from "@tensorpass/aiconnect-react";

import { useFailureText } from "@/features/connect-ai";
import { useReview } from "@/features/run-review";

import {
  CONNECTION_TEXTS,
  describeAccount,
  NO_DIFFS,
  NO_FILES,
} from "../config/texts";

/** What a visitor should know before the review starts. */
export const useAccountText = (): string => {
  const { meta } = useReview();
  const { pull, readableCount } = meta;
  const { state: connection } = useAiConnect();
  const getFailureText = useFailureText();

  if (pull.files.length === 0) {
    return NO_FILES;
  }

  if (readableCount === 0) {
    return NO_DIFFS;
  }

  if (connection.status === "connected") {
    return describeAccount(connection.providerName);
  }

  return connection.status === "error"
    ? getFailureText(connection)
    : CONNECTION_TEXTS[connection.status];
};

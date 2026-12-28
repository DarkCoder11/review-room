"use client";

import { failureText, useAiConnect } from "@tensorpass/aiconnect-react";

/** Explains a failure of the visitor's AI account in the SDK's own words. */
export const useFailureText = (): ((error: unknown) => string) => {
  const { client, state, failureMessages } = useAiConnect();
  const account = state.status === "connected" ? state.providerName : "AI";

  return (error) =>
    failureText(error, {
      account,
      host: client.walletHost,
      messages: failureMessages,
    });
};

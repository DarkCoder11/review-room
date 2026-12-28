import type {
  ProviderSession,
  WalletChatParams,
  WalletProvider,
} from "@tensorpass/aiconnect";
import { vi } from "vitest";

const ACCOUNT = {
  connected: true,
  providerName: "Test account",
  model: "test",
};

/**
 * Takes the place of the AI Wallet extension, so that the page runs with the
 * real SDK and only the model is scripted.
 */
export const installWallet = (session: ProviderSession): void => {
  const wallet: WalletProvider = {
    isAIWallet: true,
    host: "extension",
    onLink: () => () => undefined,
    async request(
      method,
      params: WalletChatParams | undefined,
      onEvent,
      signal,
    ) {
      if (method !== "chat" || !params) {
        return ACCOUNT;
      }

      return session.chat({
        ...params,
        signal,
        onText: (delta) =>
          onEvent?.({
            kind: "text",
            delta,
          }),
      });
    },
  };

  vi.stubGlobal("aiwallet", wallet);
};

"use client";

import { type ReactNode, useState } from "react";

import { AiConnectProvider } from "@tensorpass/aiconnect-react";
import "@tensorpass/aiconnect-react/styles.css";

import { PICKER_TEXTS } from "../config/texts";
import { createClient } from "../lib/create-client";

interface AiAccountProps {
  children: ReactNode;
}

export const AiAccount = ({ children }: AiAccountProps) => {
  const [client] = useState(createClient);

  return (
    <AiConnectProvider client={client} locale="en" messages={PICKER_TEXTS}>
      {children}
    </AiConnectProvider>
  );
};

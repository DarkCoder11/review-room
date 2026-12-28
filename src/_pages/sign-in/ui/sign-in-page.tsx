"use client";

import { useEffect } from "react";

import { finishSignIn } from "@tensorpass/aiconnect/callback";

import { Notice } from "@/shared/ui";

/**
 * What a sign in window returns to. It hands the result to the review that
 * opened it and closes.
 */
export const SignInPage = () => {
  useEffect(() => {
    finishSignIn();
  }, []);

  return (
    <div role="status">
      <Notice
        title="Finishing your sign-in…"
        text="This window closes on its own. If it stays open, close it and connect again."
      />
    </div>
  );
};

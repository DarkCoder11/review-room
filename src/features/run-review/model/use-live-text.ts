"use client";

import { useSyncExternalStore } from "react";

import type { Speaker } from "./live-text";
import { useReview } from "./review-context";

const getNoText = (): string => "";

export const useLiveText = (speaker: Speaker): string => {
  const { state } = useReview();
  const { subscribe, read } = state.liveTexts[speaker];

  return useSyncExternalStore(subscribe, read, getNoText);
};

import { type MouseEvent, useRef } from "react";

import { useAiConnect } from "@tensorpass/aiconnect-react";

import { getFindings, useReview } from "@/features/run-review";
import { Button } from "@/shared/ui";

import { ACTION_LABELS } from "../config/texts";
import { getReviewAction, type ReviewAction } from "../lib/get-review-action";
import { RestartDialog } from "./restart-dialog";

/**
 * One element in every phase, so that keyboard focus stays on it when the
 * review starts, stops or ends.
 */
export const ActionButton = () => {
  const { state, actions, meta } = useReview();
  const { review, phase } = state;
  const { start, stop } = actions;
  const { readableCount } = meta;
  const { state: connection, openPicker } = useAiConnect();
  const restartDialog = useRef<HTMLDialogElement>(null);

  const action = getReviewAction({
    phase,
    connection: connection.status,
    hasFindings: getFindings(review).length > 0,
  });
  const isStop = action === "stop";

  const handlers: Record<ReviewAction, (() => void) | undefined> = {
    stop,
    checkAccount: undefined,
    connect: () => openPicker(),
    start,
    repeat: start,
    confirmRepeat: () => restartDialog.current?.showModal(),
  };

  /** The second click of a double click on Start would stop the review. */
  const handleClick = ({ detail }: MouseEvent) => {
    if (detail < 2) {
      handlers[action]?.();
    }
  };

  return (
    <>
      <Button
        type="button"
        variant={isStop ? "quiet" : "solid"}
        className="sm:min-w-60"
        onClick={handleClick}
        disabled={action === "checkAccount" || (!isStop && readableCount === 0)}
      >
        {ACTION_LABELS[action]}
      </Button>
      <RestartDialog ref={restartDialog} onConfirm={start} />
    </>
  );
};

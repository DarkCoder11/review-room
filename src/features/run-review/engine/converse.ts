import {
  finalAnswer,
  type ProviderSession,
  runConversation,
  type ToolSource,
} from "@tensorpass/aiconnect";

import { MAX_TOOL_CALLS_PER_ANSWER } from "../config/limits";
import { createGuard } from "../lib/create-guard";

interface Conversation {
  session: ProviderSession;
  tools: ToolSource;
  instructions: string;
  task: string;
  /** How many answers the model may give before the conversation ends. */
  maxSteps: number;
  signal: AbortSignal;
  /** Hears each piece of text while the model writes it. */
  onText?: (delta: string) => void;
}

/** One whole conversation with a model. Resolves with its last answer. */
export const converse = async ({
  instructions,
  task,
  ...options
}: Conversation): Promise<string> => {
  const messages = await runConversation({
    ...options,
    messages: [
      {
        role: "system",
        content: instructions,
      },
      {
        role: "user",
        content: task,
      },
    ],
    guard: createGuard(),
    maxToolCalls: MAX_TOOL_CALLS_PER_ANSWER,
  });

  return finalAnswer(messages)?.content.trim() ?? "";
};

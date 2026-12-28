import type {
  AssistantMessage,
  ChatRequest,
  ProviderSession,
} from "@tensorpass/aiconnect";

import { CHECK_INSTRUCTIONS } from "@/features/run-review/config/check-instructions";
import { LEAD_INSTRUCTIONS } from "@/features/run-review/config/lead-instructions";

type Answer = (
  request: ChatRequest,
) => AssistantMessage | Promise<AssistantMessage>;

let callCount = 0;

/** The last message of a conversation. */
export const says = (content: string): AssistantMessage => ({
  role: "assistant",
  content,
});

/** A message that calls one tool. */
export const asks = (
  name: string,
  args: Record<string, unknown> = {},
  content = "",
): AssistantMessage => {
  callCount += 1;

  return {
    role: "assistant",
    content,
    toolCalls: [
      {
        id: `call-${callCount}`,
        name,
        arguments: args,
      },
    ],
  };
};

export const opensFile = (): AssistantMessage =>
  asks("get_file_diff", { path: "src/total.ts" });

const follows = ({ messages }: ChatRequest, instructions: string): boolean =>
  String(messages[0]?.content).includes(instructions);

/** How many answers the model already gave in this conversation. */
export const turnOf = (request: ChatRequest): number =>
  request.messages.filter(({ role }) => role === "assistant").length;

/** A check that reads the file and then gives this answer. */
export const checks =
  (answer: string): Answer =>
  (request) =>
    turnOf(request) === 0 ? opensFile() : says(answer);

export const keepsAll = checks("KEEP");

/**
 * A model that gets each request and decides what comes next. The second check
 * of a finding keeps it and the lead gives no verdict, unless a test says
 * otherwise.
 */
export const fakeModel = (
  answer: Answer,
  check: Answer = keepsAll,
  lead: Answer = () => says("Done"),
): ProviderSession => {
  const getRole = (request: ChatRequest): Answer => {
    if (follows(request, CHECK_INSTRUCTIONS)) {
      return check;
    }

    return follows(request, LEAD_INSTRUCTIONS) ? lead : answer;
  };

  return {
    providerId: "fake",
    model: "fake",
    async chat(request) {
      const message = await getRole(request)(request);
      request.signal?.throwIfAborted();
      request.onText?.(message.content);

      return {
        message,
        finishReason: message.toolCalls ? "toolCalls" : "stop",
        model: "fake",
      };
    },
  };
};

/** A model that opens a file first, as a real reviewer does. */
export const modelThatReads = (answer: Answer): ProviderSession =>
  fakeModel((request) =>
    turnOf(request) === 0 ? opensFile() : answer(request),
  );

/** A model that gives these answers one after the other. */
export const scriptedModel = (
  script: AssistantMessage[],
  check?: Answer,
): ProviderSession =>
  fakeModel((request) => script[turnOf(request)] ?? says(""), check);

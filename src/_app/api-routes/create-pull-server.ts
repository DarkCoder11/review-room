import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

import {
  FILE_DIFF_TOOL_NAME,
  FILE_TOOL_NAME,
  OVERVIEW_TOOL_NAME,
  type Pull,
  TOOL_PROBLEM_TEXTS,
} from "@/entities/pull";
import { APP_NAME } from "@/shared/config";

import { answerFile } from "./answer-file";
import { answerFileDiff } from "./answer-file-diff";
import { answerOverview } from "./answer-overview";
import type { SingleLoad } from "./single-load";
import { FILE_DIFF_TOOL, FILE_TOOL, OVERVIEW_TOOL } from "./tool-definitions";
import { toFailure } from "./tool-result";

interface PullServerOptions {
  source: SingleLoad;
  /** The commit the visitor's page shows. */
  head: string | null;
}

type Answer = (pull: Pull) => CallToolResult | Promise<CallToolResult>;

/** Answers only while the pull request is still at the commit of the page. */
const answerAtHead = async (
  { source, head }: PullServerOptions,
  answer: Answer,
): Promise<CallToolResult> => {
  const loaded = await source.load();

  if (!loaded.ok) {
    return toFailure(TOOL_PROBLEM_TEXTS[loaded.reason.kind]);
  }

  if (head && head !== loaded.value.head) {
    return toFailure(TOOL_PROBLEM_TEXTS.changed);
  }

  return answer(loaded.value);
};

/**
 * The read-only tools of one pull request. The address is fixed here, so a
 * model can never point them elsewhere.
 */
export const createPullServer = (options: PullServerOptions): McpServer => {
  const server = new McpServer({
    name: "review-room",
    title: APP_NAME,
    version: "0.1.0",
  });

  server.registerTool(OVERVIEW_TOOL_NAME, OVERVIEW_TOOL, () =>
    answerAtHead(options, answerOverview),
  );

  server.registerTool(FILE_DIFF_TOOL_NAME, FILE_DIFF_TOOL, (args) =>
    answerAtHead(options, (pull) => answerFileDiff(pull, args)),
  );

  server.registerTool(FILE_TOOL_NAME, FILE_TOOL, (args) =>
    answerAtHead(options, (pull) => answerFile(pull, args)),
  );

  return server;
};

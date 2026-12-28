import type {
  ToolCallOptions,
  ToolDefinition,
  ToolListOptions,
  ToolSource,
} from "@tensorpass/aiconnect";

import { FILE_DIFF_TOOL_NAME, FILE_TOOL_NAME } from "@/entities/pull";

import {
  findToolProblem,
  isSiteProblem,
  type ToolResult,
} from "../lib/tool-problem";
import { ReviewProblem } from "../model/review-problem";

interface SiteToolsOptions {
  /** The site's read-only tools. */
  tools: ToolSource;
  onRead?: (path: string) => void;
}

/** Why each page could not be read, by its path and number. */
type UnreadPages = Map<string, ReviewProblem>;

/**
 * The site's tools for one conversation. They remember what could be read, so
 * that a judgment without the code does not count.
 */
export class SiteTools implements ToolSource {
  readonly #options: SiteToolsOptions;
  #hasReadCode = false;
  #readProblem: ReviewProblem | null = null;
  /** Pages of diffs that this site could not give, until a later try works. */
  readonly #unreadDiffs: UnreadPages = new Map();
  /** The same for whole files. */
  readonly #unreadFiles: UnreadPages = new Map();

  constructor(options: SiteToolsOptions) {
    this.#options = options;
  }

  listTools(options?: ToolListOptions): Promise<ToolDefinition[]> {
    return this.#options.tools.listTools(options);
  }

  callTool(
    name: string,
    args: Record<string, unknown>,
    options?: ToolCallOptions,
  ): Promise<ToolResult> {
    if (name === FILE_DIFF_TOOL_NAME) {
      return this.#read(this.#unreadDiffs, name, args, options);
    }

    if (name === FILE_TOOL_NAME) {
      return this.#read(this.#unreadFiles, name, args, options);
    }

    return this.#options.tools.callTool(name, args, options);
  }

  /** Throws when no code was read, or a diff was missed because of this site. */
  assertCodeWasRead(): void {
    const [missed] = this.#unreadDiffs.values();

    if (missed) {
      throw missed;
    }

    if (this.#hasReadCode) {
      return;
    }

    throw (
      this.#readProblem ??
      new ReviewProblem("No file was opened, so the change was not read.")
    );
  }

  /** Throws when a whole file was asked for and this site could not give it. */
  assertFilesWereRead(): void {
    const [missed] = this.#unreadFiles.values();

    if (missed) {
      throw missed;
    }
  }

  async #read(
    unread: UnreadPages,
    name: string,
    args: Record<string, unknown>,
    options?: ToolCallOptions,
  ): Promise<ToolResult> {
    const { tools } = this.#options;
    const place = `${args.path}:${args.page ?? 1}`;

    try {
      const result = await tools.callTool(name, args, options);
      const problem = findToolProblem(result);
      this.#readProblem = problem;

      if (problem && isSiteProblem(problem)) {
        unread.set(place, problem);
      }

      if (!problem) {
        unread.delete(place);
        this.#noteRead(args.path);
      }

      return result;
    } catch (cause) {
      unread.set(
        place,
        new ReviewProblem(
          "Review Room could not give this reviewer every file. Try again in a minute.",
          { cause },
        ),
      );

      throw cause;
    }
  }

  #noteRead(path: unknown): void {
    if (typeof path !== "string") {
      return;
    }

    this.#hasReadCode = true;
    this.#options.onRead?.(path);
  }
}

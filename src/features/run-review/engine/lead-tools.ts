import {
  type ToolCallOptions,
  type ToolDefinition,
  type ToolListOptions,
  type ToolSource,
  toolError,
} from "@tensorpass/aiconnect";

import { VERDICT_TOOL } from "../config/verdict-tool";
import { checkVerdict } from "../lib/check-verdict";
import type { ToolResult } from "../lib/tool-problem";
import type { Finding } from "../model/finding";
import type { Problem } from "../model/verdict";

type ProblemsListener = (problems: readonly Problem[]) => void;

interface LeadToolsOptions {
  /** The site's read-only tools. */
  site: ToolSource;
  findings: readonly Finding[];
  onRecord: ProblemsListener;
}

/** The tools of the lead: the site's own, and the one that records problems. */
export class LeadTools implements ToolSource {
  readonly #options: LeadToolsOptions;
  #problems: readonly Problem[] | null = null;

  constructor(options: LeadToolsOptions) {
    this.#options = options;
  }

  get problems(): readonly Problem[] | null {
    return this.#problems;
  }

  async listTools(options?: ToolListOptions): Promise<ToolDefinition[]> {
    const siteTools = await this.#options.site.listTools(options);

    return [...siteTools, VERDICT_TOOL];
  }

  async callTool(
    name: string,
    args: Record<string, unknown>,
    options?: ToolCallOptions,
  ): Promise<ToolResult> {
    return name === VERDICT_TOOL.name
      ? this.#record(args)
      : this.#options.site.callTool(name, args, options);
  }

  #record(input: unknown): string {
    const { findings, onRecord } = this.#options;
    const checked = checkVerdict(input, findings);

    if (!checked.ok) {
      return toolError(checked.reason);
    }

    this.#problems = checked.value;
    onRecord(checked.value);

    return "Recorded. Now write the conclusion for the visitor.";
  }
}

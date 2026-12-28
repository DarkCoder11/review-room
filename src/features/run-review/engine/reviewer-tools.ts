import type {
  ToolCallOptions,
  ToolDefinition,
  ToolListOptions,
  ToolSource,
} from "@tensorpass/aiconnect";

import { REPORT_TOOL } from "../config/report-tool";
import type { ToolResult } from "../lib/tool-problem";
import type { FindingRecorder } from "./finding-recorder";
import type { SiteTools } from "./site-tools";

interface ReviewerToolsOptions {
  site: SiteTools;
  recorder: FindingRecorder;
}

/**
 * The tools of one reviewer: the site's own, and report_finding, which stays in
 * the page and records what the visitor sees.
 */
export class ReviewerTools implements ToolSource {
  readonly #options: ReviewerToolsOptions;

  constructor(options: ReviewerToolsOptions) {
    this.#options = options;
  }

  async listTools(options?: ToolListOptions): Promise<ToolDefinition[]> {
    const siteTools = await this.#options.site.listTools(options);

    return [...siteTools, REPORT_TOOL];
  }

  callTool(
    name: string,
    args: Record<string, unknown>,
    options?: ToolCallOptions,
  ): Promise<ToolResult> {
    const { site, recorder } = this.#options;

    return name === REPORT_TOOL.name
      ? recorder.record(args)
      : site.callTool(name, args, options);
  }
}

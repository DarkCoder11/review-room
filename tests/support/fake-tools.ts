import type { ToolSource } from "@tensorpass/aiconnect";

export const TOOLS: ToolSource = {
  listTools: async () => [
    {
      name: "get_file_diff",
      description: "",
      inputSchema: {},
    },
    {
      name: "get_file",
      description: "",
      inputSchema: {},
    },
  ],
  callTool: async () => "",
};

/** The site's tools, with another answer to every call. */
export const toolsThat = (callTool: ToolSource["callTool"]): ToolSource => ({
  ...TOOLS,
  callTool,
});

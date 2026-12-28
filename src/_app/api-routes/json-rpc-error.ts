const SERVER_ERROR = -32_000;

/** Refuses a request in the form every JSON-RPC client understands. */
export const jsonRpcError = (
  status: number,
  message: string,
  headers?: HeadersInit,
): Response =>
  Response.json(
    {
      jsonrpc: "2.0",
      id: null,
      error: {
        code: SERVER_ERROR,
        message,
      },
    },
    { status, headers },
  );

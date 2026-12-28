import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";

import { toPullRef } from "@/entities/pull";
import { HEAD_PARAM, HTTP_HEADER, HTTP_STATUS } from "@/shared/config";
import { getVisitor, RateLimiter } from "@/shared/lib";

import { MAX_BODY_BYTES, TOOL_REQUESTS } from "../config/limits";
import { createPullServer } from "./create-pull-server";
import { jsonRpcError } from "./json-rpc-error";
import { SingleLoad } from "./single-load";

const requestLimit = new RateLimiter(TOOL_REQUESTS);

type PullRouteContext = RouteContext<"/api/mcp/[owner]/[repo]/[number]">;

const refuseMethod = (): Response =>
  jsonRpcError(HTTP_STATUS.methodNotAllowed, "Method not allowed.", {
    [HTTP_HEADER.allow]: "POST",
  });

/**
 * The MCP server of one pull request. It is stateless: every POST gets its own
 * server and transport.
 */
export const POST = async (
  request: Request,
  { params }: PullRouteContext,
): Promise<Response> => {
  const visitor = getVisitor(request.headers);

  if (requestLimit.isExceeded(visitor)) {
    return jsonRpcError(
      HTTP_STATUS.tooManyRequests,
      "Too many requests, retry later.",
      {
        [HTTP_HEADER.retryAfter]: String(TOOL_REQUESTS.windowMs / 1000),
      },
    );
  }

  const { owner, repo, number } = await params;
  const ref = toPullRef(owner, repo, number);

  if (!ref) {
    return jsonRpcError(
      HTTP_STATUS.notFound,
      "This is not the address of a pull request.",
    );
  }

  const server = createPullServer({
    source: new SingleLoad(ref, visitor),
    head: new URL(request.url).searchParams.get(HEAD_PARAM),
  });
  const transport = new WebStandardStreamableHTTPServerTransport({
    maxRequestBodySize: MAX_BODY_BYTES,
  });

  await server.connect(transport);

  return transport.handleRequest(request);
};

/** Stateless, so there is no stream to open and no session to end. */
export const GET = refuseMethod;
export const DELETE = refuseMethod;

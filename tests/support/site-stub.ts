import { POST } from "@/_app/api-routes/pull-tools";

import { DETAILS, FILES, stubFetch } from "./github-stub";

const TOOLS_PATH = "/api/mcp/acme/shop/7";

const params = Promise.resolve({
  owner: "acme",
  repo: "shop",
  number: "7",
});

/** Answers a request of the page with this site's own route, and GitHub's. */
export const stubSite = () =>
  stubFetch(async (address, init) => {
    const url = new URL(address, "http://localhost");

    if (url.pathname === TOOLS_PATH) {
      return POST(new Request(url, init), { params });
    }

    return Response.json(url.pathname.endsWith("/files") ? FILES : DETAILS);
  });

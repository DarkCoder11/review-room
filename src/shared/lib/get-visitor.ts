import { HTTP_HEADER } from "../config/http";

/** On a developer's machine no proxy names the visitor. */
const LOCAL_VISITOR = "local";

/** The address that the request limits count by. */
export const getVisitor = (headers: Headers): string =>
  headers.get(HTTP_HEADER.clientAddress) ?? LOCAL_VISITOR;

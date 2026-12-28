import { z } from "zod";

import { FILE_STATUSES } from "../model/types";

export const detailsSchema = z.object({
  html_url: z.string(),
  title: z.string(),
  body: z.string().nullable(),
  user: z.object({ login: z.string() }).nullable(),
  state: z.enum(["open", "closed"]),
  draft: z.boolean().optional(),
  merged: z.boolean(),
  head: z.object({ sha: z.string() }),
  base: z.object({ repo: z.object({ private: z.boolean() }) }),
  additions: z.number(),
  deletions: z.number(),
  changed_files: z.number(),
});

const fileSchema = z.object({
  filename: z.string(),
  previous_filename: z.string().optional(),
  status: z.enum(FILE_STATUSES),
  additions: z.number(),
  deletions: z.number(),
  patch: z.string().optional(),
});

export const filesSchema = z.array(fileSchema);

export type GitHubDetails = z.infer<typeof detailsSchema>;
export type GitHubFile = z.infer<typeof fileSchema>;

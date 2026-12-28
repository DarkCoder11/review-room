"use client";

import { Button, Notice } from "@/shared/ui";

interface ErrorPageProps {
  retry: () => void;
}

export const ErrorPage = ({ retry }: ErrorPageProps) => (
  <Notice
    title="This page stopped working"
    text="Something went wrong while it was shown. Nothing was posted to GitHub."
  >
    <Button type="button" onClick={retry}>
      Try again
    </Button>
  </Notice>
);

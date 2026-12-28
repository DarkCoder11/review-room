import { useFailureText } from "@/features/connect-ai";
import { ReviewProblem } from "@/features/run-review";

/** Tells a problem of this site apart from one of the visitor's account. */
export const useFailureReason = (): ((error: unknown) => string) => {
  const getFailureText = useFailureText();

  return (error) =>
    error instanceof ReviewProblem ? error.message : getFailureText(error);
};

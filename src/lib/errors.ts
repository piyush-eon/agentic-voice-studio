import { isClerkAPIResponseError } from "@clerk/expo";

// A readable message for Clerk API errors and anything else that gets thrown
export function messageFor(error: unknown) {
  if (isClerkAPIResponseError(error)) return error.errors[0]?.longMessage ?? error.errors[0]?.message;
  return error instanceof Error ? error.message : "Something went wrong. Try again.";
}

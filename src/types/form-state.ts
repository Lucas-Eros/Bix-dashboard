/**
 * Server Actions return error codes instead of messages, so the UI can translate them.
 */
export type LoginErrorCode =
  "invalid_input" | "invalid_credentials" | "too_many_attempts" | "unexpected";

export type LoginFormState = {
  error?: LoginErrorCode;
  email?: string;
};

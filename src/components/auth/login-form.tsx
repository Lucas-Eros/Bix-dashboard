"use client";

import { type ChangeEvent, useActionState, useState, useSyncExternalStore } from "react";
import { login } from "@/actions/auth-actions";
import type { Dictionary } from "@/i18n/dictionary";
import type { Locale } from "@/i18n/locales";
import type { LoginFormState } from "@/types/form-state";
import {
  ErrorMessage,
  Field,
  FieldLabel,
  ForgotLink,
  Form,
  Options,
  PasswordField,
  Remember,
  Submit,
  VisibilityToggle,
} from "./login-form.styles";

type LoginFormProps = {
  locale: Locale;
  labels: Dictionary["auth"];
};

const INITIAL_STATE: LoginFormState = {};

/** Browser-only convenience: the email is kept on this device, never sent anywhere. */
const REMEMBERED_EMAIL_KEY = "bix:remembered-email";

function readStoredEmail(): string | null {
  return window.localStorage.getItem(REMEMBERED_EMAIL_KEY);
}

function subscribeToStorage(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

/** Passwords here never contain whitespace, so spaces typed or pasted (often a trailing one) are dropped. */
function stripWhitespace(event: ChangeEvent<HTMLInputElement>): void {
  event.target.value = event.target.value.replace(/\s/g, "");
}

export function LoginForm({ locale, labels }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(login, INITIAL_STATE);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const storedEmail = useSyncExternalStore(subscribeToStorage, readStoredEmail, () => null);
  // `null` means "not touched yet": the stored email and the one the action sends back apply.
  const [typedEmail, setTypedEmail] = useState<string | null>(null);
  const [rememberChoice, setRememberChoice] = useState<boolean | null>(null);
  const email = typedEmail ?? state.email ?? storedEmail ?? "";
  const rememberEmail = rememberChoice ?? storedEmail !== null;
  const errorId = "login-error";

  function handleSubmit() {
    if (rememberEmail && email) window.localStorage.setItem(REMEMBERED_EMAIL_KEY, email);
    else window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
  }

  return (
    <Form action={formAction} onSubmit={handleSubmit} noValidate>
      <input type="hidden" name="locale" value={locale} />

      <Field>
        <FieldLabel>{labels.emailLabel}</FieldLabel>
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setTypedEmail(event.target.value)}
          aria-describedby={state.error ? errorId : undefined}
        />
      </Field>

      <PasswordField>
        <Field>
          <FieldLabel>{labels.passwordLabel}</FieldLabel>
          <input
            type={passwordVisible ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            required
            minLength={8}
            onChange={stripWhitespace}
            aria-describedby={state.error ? errorId : undefined}
          />
        </Field>
        <VisibilityToggle
          type="button"
          aria-label={labels.showPassword}
          aria-pressed={passwordVisible}
          onClick={() => setPasswordVisible((visible) => !visible)}
        >
          <EyeIcon crossed={!passwordVisible} />
        </VisibilityToggle>
      </PasswordField>

      <Options>
        <Remember>
          <input
            type="checkbox"
            checked={rememberEmail}
            onChange={(event) => setRememberChoice(event.target.checked)}
          />
          {labels.rememberEmail}
        </Remember>
        {/* There is no password recovery yet, so this has no destination. */}
        <ForgotLink href="#" onClick={(event) => event.preventDefault()}>
          {labels.forgotPassword}
        </ForgotLink>
      </Options>

      {state.error ? (
        <ErrorMessage id={errorId} role="alert">
          {labels.errors[state.error]}
        </ErrorMessage>
      ) : null}

      <Submit type="submit" disabled={pending} aria-busy={pending}>
        {pending ? labels.submitting : labels.submit}
      </Submit>
    </Form>
  );
}

/** Crossed while the password is hidden, open while it is shown. */
function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
      {crossed ? <path d="M4 4l16 16" /> : null}
    </svg>
  );
}

export type Credentials = {
  email: string;
  password: string;
};

export type SignInResult =
  { ok: true } | { ok: false; reason: "invalid_credentials" | "unexpected" };

/** Starts and ends sessions. Implementations must persist the session (e.g. in cookies). */
export interface Authenticator {
  signIn(credentials: Credentials): Promise<SignInResult>;
  signOut(): Promise<void>;
}

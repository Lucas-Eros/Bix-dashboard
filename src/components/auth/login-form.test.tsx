/**
 * @jest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { en } from "@/i18n/dictionaries/en";
import { ptBR } from "@/i18n/dictionaries/pt-br";
import type { LoginFormState } from "@/types/form-state";
import { LoginForm } from "./login-form";

let mockState: LoginFormState = {};
let mockPending = false;

jest.mock("@/actions/auth-actions", () => ({ login: jest.fn() }));
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useActionState: () => [mockState, jest.fn(), mockPending],
}));

describe("LoginForm", () => {
  beforeEach(() => {
    mockState = {};
    mockPending = false;
  });

  it("renders labels in the given locale and sends the locale with the form", () => {
    const { container } = render(<LoginForm locale="en" labels={en.auth} />);

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
    expect(container.querySelector('input[name="locale"]')).toHaveValue("en");
  });

  it("translates the error code returned by the action and keeps the email", () => {
    mockState = { error: "invalid_credentials", email: "demo@bix.dev" };
    render(<LoginForm locale="pt-BR" labels={ptBR.auth} />);

    expect(screen.getByRole("alert")).toHaveTextContent("E-mail ou senha incorretos.");
    expect(screen.getByLabelText("E-mail")).toHaveValue("demo@bix.dev");
  });

  it("shows and hides the password", async () => {
    const user = userEvent.setup();
    render(<LoginForm locale="en" labels={en.auth} />);
    const password = screen.getByLabelText("Password");
    const toggle = screen.getByRole("button", { name: "Show password" });

    expect(password).toHaveAttribute("type", "password");
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    await user.click(toggle);
    expect(password).toHaveAttribute("type", "text");
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    await user.click(toggle);
    expect(password).toHaveAttribute("type", "password");
  });

  it("drops whitespace typed or pasted into the password", async () => {
    const user = userEvent.setup();
    render(<LoginForm locale="en" labels={en.auth} />);
    const password = screen.getByLabelText("Password");

    await user.click(password);
    await user.paste(" demo 12345 ");

    expect(password).toHaveValue("demo12345");
  });

  it("disables the button while signing in", () => {
    mockPending = true;
    render(<LoginForm locale="en" labels={en.auth} />);

    expect(screen.getByRole("button", { name: "Signing in…" })).toBeDisabled();
  });
});

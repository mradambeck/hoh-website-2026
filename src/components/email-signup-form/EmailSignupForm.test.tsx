import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../lib/emailProvider", () => ({ subscribe: vi.fn() }));
import { subscribe } from "../../lib/emailProvider";
import EmailSignupForm from "./EmailSignupForm";

afterEach(() => {
  cleanup();
  vi.mocked(subscribe).mockReset();
});

async function signUp() {
  render(<EmailSignupForm />);
  fireEvent.change(screen.getByLabelText("Join the mailing list"), { target: { value: "a@example.com" } });
  screen.getByRole("button", { name: "Sign up" }).focus();
  await act(async () => {
    fireEvent.submit(screen.getByRole("button", { name: "Sign up" }).closest("form")!);
  });
}

describe("EmailSignupForm", () => {
  it("has its status region on the page before anything happens, so the result is announced", () => {
    render(<EmailSignupForm />);
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("announces success in the status region and moves focus to it", async () => {
    vi.mocked(subscribe).mockResolvedValue();
    await signUp();
    const status = screen.getByRole("status");
    expect(status.textContent).toContain("you're on the list");
    expect(document.activeElement).toBe(status.querySelector("p"));
    expect(screen.queryByRole("button", { name: "Sign up" })).toBeNull();
  });

  it("keeps the form and shows the error as an alert when signup fails", async () => {
    vi.mocked(subscribe).mockRejectedValue(new Error("Invalid email"));
    await signUp();
    expect(screen.getByRole("alert").textContent).toBe("Invalid email");
    expect(screen.getByRole("status").textContent).toBe("");
    expect(screen.getByRole("button", { name: "Sign up" })).toBeTruthy();
  });
});

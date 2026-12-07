import { useEffect, useRef, useState, type FormEvent } from "react";
import { subscribe } from "../../lib/emailProvider";
import styles from "./EmailSignupForm.module.css";

interface Props {
  className?: string;
}

type Status = "idle" | "loading" | "success" | "error";

function EmailSignupForm({ className }: Props) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const successRef = useRef<HTMLParagraphElement>(null);

  // The form (and the focused button) goes away on success, so focus moves to the message.
  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    try {
      await subscribe(email);
      setStatus("success");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Signup failed");
    }
  }

  return (
    <div className={className}>
      {/* Always rendered, so screen readers announce the message when it appears. */}
      <div role="status">
        {status === "success" && (
          <p ref={successRef} tabIndex={-1} className={styles.success}>
            Thanks — you're on the list.
          </p>
        )}
      </div>
      {status !== "success" && (
        <form onSubmit={handleSubmit} className={styles.form}>
          <label htmlFor="email" className={styles.label}>
            Join the mailing list
          </label>
          <div className={styles.inputRow}>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={styles.input}
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className={styles.button}
            >
              {status === "loading" ? "Signing up..." : "Sign up"}
            </button>
          </div>
          {status === "error" && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}

export default EmailSignupForm;

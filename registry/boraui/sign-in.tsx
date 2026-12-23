"use client";

import { useRef, useState, type ReactNode } from "react";
import { Button } from "./button";
import { TextField } from "./text-field";

export type SignInProps = {
  title?: string;
  /** Resolve with a message to show an error, or with nothing when it worked. */
  onSubmit: (values: { email: string; password: string }) => Promise<string | void>;
  /** Other ways to sign in, above the form. */
  providers?: ReactNode;
  forgotPasswordUrl?: string;
  /** For example a link to create an account. */
  footer?: ReactNode;
  className?: string;
};

export function SignIn({ title = "Sign in", onSubmit, providers, forgotPasswordUrl, footer, className }: SignInProps) {
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [saving, setSaving] = useState(false);
  const [visible, setVisible] = useState(false);
  const locked = useRef(false);
  const form = useRef<HTMLFormElement>(null);

  async function submit() {
    if (locked.current || !form.current) return;
    const data = new FormData(form.current);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));
    const found = {
      email: !email ? "Enter your email." : /^\S+@\S+\.\S+$/.test(email) ? undefined : "Enter an email like name@example.com.",
      password: password ? undefined : "Enter your password.",
    };
    setErrors(found);
    if (found.email || found.password) {
      form.current.querySelector<HTMLInputElement>(`[name="${found.email ? "email" : "password"}"]`)?.focus();
      return;
    }
    locked.current = true;
    setSaving(true);
    try {
      const message = await onSubmit({ email, password });
      if (message) setErrors({ form: message });
    } catch {
      setErrors({ form: "We couldn’t reach the server. Check your connection and try again." });
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }

  return (
    <>
      <style href="bora-sign-in" precedence="default">
        {css}
      </style>
      <section className={className ? `bora-signin ${className}` : "bora-signin"} aria-label={title}>
        <h2>{title}</h2>
        {providers && <div className="bora-signin__providers">{providers}</div>}
        <form ref={form} noValidate onSubmit={(event) => { event.preventDefault(); submit(); }}>
          <TextField label="Email" name="email" type="email" autoComplete="username" spellCheck={false} error={errors.email} onChange={() => errors.email && setErrors({ ...errors, email: undefined })} />
          <TextField
            label="Password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            spellCheck={false}
            error={errors.password}
            onChange={() => errors.password && setErrors({ ...errors, password: undefined })}
            suffix={<button type="button" className="bora-signin__show" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>{visible ? "Hide" : "Show"}</button>}
          />
          {forgotPasswordUrl && <a href={forgotPasswordUrl}>Forgot your password?</a>}
          <div role="alert">{errors.form && <p className="bora-signin__error">{errors.form}</p>}</div>
          <Button type="submit" size="lg" loading={saving}>Sign in</Button>
        </form>
        {footer && <div className="bora-signin__footer">{footer}</div>}
      </section>
    </>
  );
}

const css = `
.bora-signin {
  /* bora tokens: set the --bora-* variables once to theme every component */
  --_ink: var(--bora-ink, #18181b);
  --_muted: var(--bora-muted, #68686f);
  --_surface: var(--bora-surface, #ffffff);
  --_subtle: var(--bora-subtle, rgb(24 24 27 / 0.05));
  --_edge: var(--bora-edge, rgb(0 0 0 / 0.07));
  --_line: var(--bora-line, #8c8c94);
  --_primary: var(--bora-primary, #18181b);
  --_on-primary: var(--bora-on-primary, #fafafa);
  --_focus: var(--bora-focus, #0e7490);
  --_danger: var(--bora-danger, #b42318);
  --_success: var(--bora-success, #18794e);
  --_warning: var(--bora-warning, #8a5a00);
  --_info: var(--bora-info, #1d5fae);
  --_chart: var(--bora-chart, #257de0);
  --_radius: var(--bora-radius, 10px);
  --_radius-card: var(--bora-radius-card, 18px);
  --_ease: cubic-bezier(0.22, 1, 0.36, 1);
  --_shadow: 0 0 0 1px var(--_edge), 0 1px 2px rgb(0 0 0 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.1);
  --_shadow-float: 0 0 0 1px var(--_edge), 0 4px 12px -2px rgb(0 0 0 / 0.06), 0 24px 48px -12px rgb(0 0 0 / 0.18);
}
:where(.dark, [data-theme="dark"]) .bora-signin {
  --_ink: var(--bora-ink, #f1f1f3);
  --_muted: var(--bora-muted, #a0a0a8);
  --_surface: var(--bora-surface, #1b1b1e);
  --_subtle: var(--bora-subtle, rgb(255 255 255 / 0.07));
  --_edge: var(--bora-edge, rgb(255 255 255 / 0.08));
  --_line: var(--bora-line, #74747d);
  --_primary: var(--bora-primary, #f1f1f3);
  --_on-primary: var(--bora-on-primary, #18181b);
  --_focus: var(--bora-focus, #22b8d6);
  --_danger: var(--bora-danger, #ff9385);
  --_success: var(--bora-success, #5fcf9a);
  --_warning: var(--bora-warning, #e8b44a);
  --_info: var(--bora-info, #7db8f7);
  --_chart: var(--bora-chart, #338ced);
  --_shadow: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.5);
  --_shadow-float: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.04), 0 24px 48px -12px rgb(0 0 0 / 0.7);
}
.bora-signin { box-sizing: border-box; width: 100%; max-width: 380px; padding: 28px 24px; border-radius: 20px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; }
.bora-signin h2 { margin: 0 0 20px; font-size: 22px; font-weight: 500; line-height: 28px; letter-spacing: -0.025em; }
.bora-signin__providers { display: grid; gap: 8px; margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid var(--_edge); }
.bora-signin form { display: grid; gap: 16px; }
.bora-signin a { width: fit-content; border-radius: 4px; color: var(--_ink); text-underline-offset: 3px; }
.bora-signin a:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-signin [role="alert"]:empty { margin-top: -16px; }
.bora-signin__error { margin: 0; color: var(--_danger); }
.bora-signin__show { min-height: 24px; margin: 0 -6px 0 0; padding: 0 6px; border: 0; border-radius: 6px; background: none; color: var(--_ink); font: inherit; font-weight: 500; cursor: pointer; }
.bora-signin__show:focus-visible { outline: 2px solid var(--_focus); }
.bora-signin__footer { margin-top: 20px; color: var(--_muted); text-align: center; }
@media (pointer: coarse) { .bora-signin__show { min-height: 44px; } .bora-signin a { padding-block: 12px; margin-block: -8px; } }
`;

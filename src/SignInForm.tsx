"use client";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { encryptionService, hashString } from "./local/encryption";
import { getById } from "./local/storage";
import type { SettingsRecord } from "./local/schema";

type SignInFormProps = {
  onSignedIn: () => void;
};

export function SignInForm({ onSignedIn }: SignInFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const password = (formData.get("password") as string | null) ?? "";

    try {
      const settings = (await getById("settings", "settings")) as SettingsRecord | null;
      if (!settings || !settings.onboardingComplete) {
        toast.error("Please complete onboarding before signing in.");
        setError("Onboarding required before sign in.");
        return;
      }

      const hashed = await hashString(password);
      if (hashed !== settings.passphraseHash) {
        toast.error("Incorrect passphrase. Try again.");
        setError("Incorrect passphrase.");
        return;
      }

      await encryptionService.setPassphrase(password);
      toast.success("Vault unlocked locally.");
      onSignedIn();
    } catch (err) {
      console.error(err);
      toast.error("Unable to sign in locally.");
      setError("Unexpected error. Check console for details.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto">
      <form className="flex flex-col gap-form-field" onSubmit={handleSubmit}>
        <p className="text-secondary text-sm">
          Unlock your encrypted vault with the passphrase you set during onboarding.
        </p>
        <input
          className="auth-input-field"
          type="password"
          name="password"
          placeholder="Passphrase"
          autoComplete="current-password"
          required
        />
        <button className="auth-button" type="submit" disabled={submitting}>
          {submitting ? "Unlocking..." : "Unlock Vault"}
        </button>
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      </form>
      <div className="mt-6 text-center text-xs text-secondary">
        <p>
          Lost your passphrase? Reset by clearing browser storage for this app. Data cannot be recovered without it.
        </p>
      </div>
    </div>
  );
}

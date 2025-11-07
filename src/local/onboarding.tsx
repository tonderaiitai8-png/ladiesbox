import React, { useState } from "react";
import { encryptionService } from "./encryption";
import { saveEncrypted } from "./storage";

export function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [passphrase, setPassphrase] = useState("");
  const [pin, setPin] = useState("");
  const [decoy, setDecoy] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"passphrase" | "pin" | "done">("passphrase");

  async function handleSetPassphrase(e: React.FormEvent) {
    e.preventDefault();
    if (passphrase.length < 8) {
      setError("Passphrase must be at least 8 characters.");
      return;
    }
    await encryptionService.setPassphrase(passphrase);
    setStep("pin");
    setError("");
  }

  async function handleSetPin(e: React.FormEvent) {
    e.preventDefault();
    if (pin && pin.length < 4) {
      setError("PIN must be at least 4 digits.");
      return;
    }
    await saveEncrypted("settings", {
      id: "settings",
      passphraseHash: await hash(passphrase),
      pin: pin || undefined,
      decoyMode: decoy,
      onboardingComplete: true,
    });
    setStep("done");
    setTimeout(onComplete, 600);
  }

  async function hash(str: string) {
    const enc = new TextEncoder().encode(str);
    const buf = await crypto.subtle.digest("SHA-256", enc);
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  if (step === "done") {
    return (
      <div className="flex flex-col gap-4 p-6 bg-white/80 rounded-xl shadow-xl max-w-sm mx-auto items-center">
        <h2 className="text-2xl font-bold text-primary">All Set!</h2>
        <p className="text-secondary">Your vault is ready. Data never leaves your device.</p>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-4 p-6 bg-white/80 rounded-xl shadow-xl max-w-sm mx-auto"
      onSubmit={step === "passphrase" ? handleSetPassphrase : handleSetPin}
    >
      {step === "passphrase" && (
        <>
          <h2 className="text-2xl font-bold text-primary">Set Your Passphrase</h2>
          <p className="text-secondary">This secures your vault. Only you can unlock it. Data never leaves your device.</p>
          <input
            type="password"
            className="input"
            placeholder="Create a passphrase"
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            minLength={8}
            required
            aria-label="Passphrase"
          />
          <button className="button bg-gradient-to-r from-purple-900 to-pink-800 text-white font-bold py-2 rounded-lg shadow" type="submit">
            Next
          </button>
        </>
      )}
      {step === "pin" && (
        <>
          <h2 className="text-2xl font-bold text-primary">Set Optional PIN</h2>
          <p className="text-secondary">Add a quick-unlock PIN (optional). Enable decoy mode for plausible deniability.</p>
          <input
            type="password"
            className="input"
            placeholder="4+ digit PIN (optional)"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            minLength={4}
            maxLength={12}
            aria-label="PIN"
          />
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={decoy}
              onChange={(e) => setDecoy(e.target.checked)}
              className="accent-pink-800"
            />
            Enable Decoy Mode
          </label>
          <button className="button bg-gradient-to-r from-purple-900 to-pink-800 text-white font-bold py-2 rounded-lg shadow" type="submit">
            Finish
          </button>
        </>
      )}
      {error && <div className="text-red-500">{error}</div>}
    </form>
  );
}

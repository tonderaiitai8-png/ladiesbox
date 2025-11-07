"use client";
import { toast } from "sonner";
import { encryptionService } from "./local/encryption";

type SignOutButtonProps = {
  onSignOut: () => void;
};

export function SignOutButton({ onSignOut }: SignOutButtonProps) {
  return (
    <button
      className="px-4 py-2 rounded bg-white text-secondary border border-gray-200 font-semibold hover:bg-gray-50 hover:text-secondary-hover transition-colors shadow-sm hover:shadow"
      onClick={() => {
        encryptionService.clearKey();
        toast.success("Signed out of local session");
        onSignOut();
      }}
    >
      Sign out
    </button>
  );
}

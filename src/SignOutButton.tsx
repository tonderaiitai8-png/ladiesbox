"use client";
import { useState } from "react";
import { toast } from "sonner";

export function SignOutButton() {
  const [signedIn, setSignedIn] = useState(true);

  if (!signedIn) {
    return null;
  }

  return (
    <button
      className="px-4 py-2 rounded bg-white text-secondary border border-gray-200 font-semibold hover:bg-gray-50 hover:text-secondary-hover transition-colors shadow-sm hover:shadow"
      onClick={() => {
        setSignedIn(false);
        toast.success("Signed out of local session");
      }}
    >
      Sign out
    </button>
  );
}

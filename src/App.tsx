import React, { useEffect, useState } from "react";
import { HomeTiles } from "./HomeTiles";
import { CaptureButton } from "./CaptureButton";
import { Onboarding } from "./local/onboarding";
import { Vault } from "./Vault";
import { Journal } from "./Journal";
import { Locker } from "./Locker";
import { CaptureModal } from "./CaptureModal";
import { SearchTimeline } from "./SearchTimeline";
import "./index.css";

type Route = "home" | "vault" | "journal" | "locker" | "search";

export default function App() {
  const [onboarded, setOnboarded] = useState(false);
  const [route, setRoute] = useState<Route>("home");
  const [captureOpen, setCaptureOpen] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [panic, setPanic] = useState(false);

  useEffect(() => {
    (async () => {
      const settings = await window.indexedDB.databases
        ? (await window.indexedDB.databases()).find((db) => db.name === "ladies-box")
        : null;
      setOnboarded(!!settings);
    })();
    // Panic gesture: double press "Escape" to hide
    let last = 0;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        const now = Date.now();
        if (now - last < 500) setPanic((p) => !p);
        last = now;
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!onboarded) {
    return <Onboarding onComplete={() => setOnboarded(true)} />;
  }

  if (panic) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <span className="text-2xl text-white/60">Nothing to see here.</span>
        <button
          className="absolute top-4 right-4 button bg-pink-800 text-white"
          onClick={() => setPanic(false)}
        >
          Unhide
        </button>
      </div>
    );
  }

  function handleTileClick(route: string) {
    if (route === "/vault") setRoute("vault");
    else if (route === "/journal") setRoute("journal");
    else if (route === "/locker") setRoute("locker");
    else if (route === "/search") setRoute("search");
    else setRoute("home");
  }

  function handleCapture() {
    setCaptureOpen(true);
  }

  function handleSaved() {
    setRefresh((r) => r + 1);
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-purple-950 to-pink-900">
      <header className="sticky top-0 z-10 bg-white/10 backdrop-blur-md h-16 flex justify-between items-center border-b border-white/10 shadow-sm px-4">
        <h2 className="text-xl font-semibold text-white drop-shadow cursor-pointer" onClick={() => setRoute("home")}>
          Ladies Box
        </h2>
        <button
          className="button bg-white/20 text-white border border-white/20"
          onClick={() => setRoute("search")}
          aria-label="Search"
        >
          <span role="img" aria-label="Search">🔍</span>
        </button>
      </header>
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-lg mx-auto">
          {route === "home" && <HomeTiles onTileClick={handleTileClick} />}
          {route === "vault" && <Vault key={refresh} />}
          {route === "journal" && <Journal key={refresh} />}
          {route === "locker" && <Locker key={refresh} />}
          {route === "search" && <SearchTimeline />}
        </div>
      </main>
      <CaptureButton onClick={handleCapture} />
      <CaptureModal
        open={captureOpen}
        onClose={() => setCaptureOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
}

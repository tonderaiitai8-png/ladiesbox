import React, { useEffect, useMemo, useState } from "react";
import { PiMagnifyingGlassBold, PiCalendarBlankBold, PiTagBold } from "react-icons/pi";
import { useCollection } from "./local/useCollection";

type Chip = { type: "date" | "type" | "tag"; value: string };

type TimelineItem = {
  _id: string;
  createdAt: number;
  name?: string;
  content?: string;
  tags?: string[];
  _type: "photo" | "journal" | "evidence";
};

export function SearchTimeline() {
  const { data: photos } = useCollection<TimelineItem>("photos");
  const { data: journal } = useCollection<TimelineItem>("journalEntries");
  const { data: evidence } = useCollection<TimelineItem>("evidence");
  const [query, setQuery] = useState("");
  const [chips, setChips] = useState<Chip[]>([]);
  const [results, setResults] = useState<TimelineItem[]>([]);

  const allData = useMemo(
    () => [
      ...photos.map((p) => ({ ...p, _type: "photo" as const })),
      ...journal.map((j) => ({ ...j, _type: "journal" as const })),
      ...evidence.map((e) => ({ ...e, _type: "evidence" as const })),
    ],
    [photos, journal, evidence],
  );

  useEffect(() => {
    let filtered = allData;
    if (query) {
      filtered = filtered.filter((item) =>
        (item.name || item.content || "").toLowerCase().includes(query.toLowerCase()),
      );
    }
    chips.forEach((chip) => {
      if (chip.type === "type") filtered = filtered.filter((i) => i._type === chip.value);
      if (chip.type === "tag") filtered = filtered.filter((i) => (i.tags || []).includes(chip.value));
      if (chip.type === "date") {
        filtered = filtered.filter(
          (i) => new Date(i.createdAt).toLocaleDateString() === chip.value,
        );
      }
    });
    filtered = [...filtered].sort((a, b) => b.createdAt - a.createdAt);
    setResults(filtered);
  }, [query, chips, allData]);

  const allTags = useMemo(
    () => Array.from(new Set(allData.flatMap((i) => i.tags || []))).filter(Boolean),
    [allData],
  );
  const allTypes: Chip["value"][] = ["photo", "journal", "evidence"];
  const allDates = useMemo(
    () => Array.from(new Set(allData.map((i) => new Date(i.createdAt).toLocaleDateString()))),
    [allData],
  );

  function addChip(type: Chip["type"], value: string) {
    if (!chips.some((c) => c.type === type && c.value === value)) {
      setChips([...chips, { type, value }]);
    }
  }
  function removeChip(idx: number) {
    setChips(chips.filter((_, i) => i !== idx));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2 items-center">
        <PiMagnifyingGlassBold className="text-pink-400" />
        <input
          className="input flex-1"
          placeholder="Search…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search"
        />
      </div>
      <div className="flex gap-2 flex-wrap">
        {allTypes.map((t) => (
          <button key={t} className="chip" onClick={() => addChip("type", t)}>
            <PiTagBold /> {t}
          </button>
        ))}
        {allTags.map((tag) => (
          <button key={tag} className="chip" onClick={() => addChip("tag", tag)}>
            <PiTagBold /> {tag}
          </button>
        ))}
        {allDates.map((date) => (
          <button key={date} className="chip" onClick={() => addChip("date", date)}>
            <PiCalendarBlankBold /> {date}
          </button>
        ))}
      </div>
      <div className="flex gap-2 flex-wrap">
        {chips.map((chip, i) => (
          <span key={i} className="chip-selected" onClick={() => removeChip(i)}>
            {chip.type}: {chip.value} ×
          </span>
        ))}
      </div>
      <ul className="timeline">
        {results.length === 0 ? (
          <div className="text-white/70 text-center">No results.</div>
        ) : (
          results.map((item) => (
            <li key={item._id} className="timeline-item">
              <div className="timeline-dot" />
              <div className="timeline-content">
                <div className="text-xs text-white/60">{new Date(item.createdAt).toLocaleString()}</div>
                <div className="font-bold text-white">{item.name || item.content?.slice(0, 40) || "Untitled"}</div>
                <div className="text-xs text-pink-300">{item._type}</div>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

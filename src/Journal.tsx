import React, { useEffect, useState } from "react";
import { PiNotebookFill, PiPlusBold, PiPencilSimple, PiCheckBold } from "react-icons/pi";
import { v4 as uuidv4 } from "uuid";
import { useCollection } from "./local/useCollection";
import { saveEncrypted } from "./local/storage";

type Entry = {
  _id: string;
  content: string;
  createdAt: number;
  mood?: string | null;
  stickers?: string[];
  hash: string;
};

function EntryList({
  entries,
  selectedId,
  onSelect,
  onNew,
}: {
  entries: Entry[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
}) {
  return (
    <aside className="w-64 bg-white/10 rounded-2xl shadow-xl p-4 flex flex-col gap-2 h-[500px] min-h-[400px] max-h-[80vh] overflow-y-auto">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <PiNotebookFill className="text-pink-400" /> Journal
        </h3>
        <button
          className="button bg-pink-800 text-white rounded-full p-2"
          onClick={onNew}
          title="New Entry"
        >
          <PiPlusBold size={20} />
        </button>
      </div>
      {entries.length === 0 ? (
        <div className="text-white/70 text-center mt-8">No entries yet.</div>
      ) : (
        <ul className="flex flex-col gap-1">
          {entries.map((entry) => (
            <li
              key={entry._id}
              className={`rounded-lg px-3 py-2 cursor-pointer transition ${
                selectedId === entry._id
                  ? "bg-pink-800/80 text-white shadow"
                  : "hover:bg-white/20 text-white/80"
              }`}
              onClick={() => onSelect(entry._id)}
            >
              <div className="text-xs opacity-70">
                {new Date(entry.createdAt).toLocaleDateString()}
              </div>
              <div className="truncate font-medium">
                {entry.content.slice(0, 32) || "Untitled"}
              </div>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

function EntryDetail({
  entry,
  onSave,
}: {
  entry: Entry | null;
  onSave: (content: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(entry?.content || "");

  useEffect(() => {
    setText(entry?.content || "");
    setEditing(false);
  }, [entry?._id]);

  if (!entry) {
    return (
      <div className="flex-1 flex items-center justify-center text-white/60 text-lg">
        Select an entry or create a new one.
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs text-white/60">
          {new Date(entry.createdAt).toLocaleString()}
        </div>
        <button
          className="button bg-white/20 text-pink-800 px-3 py-1 rounded-lg flex items-center gap-1"
          onClick={() => setEditing((e) => !e)}
        >
          {editing ? (
            <>
              <PiCheckBold /> Save
            </>
          ) : (
            <>
              <PiPencilSimple /> Edit
            </>
          )}
        </button>
      </div>
      {editing ? (
        <textarea
          className="input flex-1 min-h-[200px] bg-white/80 text-black"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
        />
      ) : (
        <div className="whitespace-pre-wrap text-white text-lg bg-white/10 rounded-xl p-4 shadow glassy-tile min-h-[200px]">
          {entry.content}
        </div>
      )}
      {editing && (
        <button
          className="button bg-pink-800 text-white mt-4 self-end"
          onClick={() => {
            setEditing(false);
            onSave(text);
          }}
        >
          Save Entry
        </button>
      )}
    </div>
  );
}

export function Journal() {
  const { data: entries, setData } = useCollection<Entry>("journalEntries");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (entries.length > 0) {
      setSelectedId((current) => current ?? entries[0]._id);
    } else {
      setSelectedId(null);
    }
  }, [entries]);

  const selectedEntry = entries.find((e) => e._id === selectedId) || null;

  async function handleNewEntry() {
    const now = Date.now();
    const id = uuidv4();
    const content = "";
    const hash = await hashString(content);
    const entry = await saveEncrypted("journalEntries", {
      id,
      _id: id,
      content,
      createdAt: now,
      mood: null,
      stickers: [],
      hash,
    });
    setData((prev) => {
      const others = prev.filter((item) => item._id !== entry._id);
      const next = [entry as Entry, ...others];
      next.sort((a, b) => b.createdAt - a.createdAt);
      return next;
    });
    setSelectedId(entry._id);
  }

  async function handleSave(content: string) {
    if (!selectedEntry) return;
    const hash = await hashString(content);
    const updated = await saveEncrypted("journalEntries", {
      ...selectedEntry,
      content,
      hash,
    });
    setData((prev) => {
      const next = prev.map((entry) => (entry._id === updated._id ? (updated as Entry) : entry));
      next.sort((a, b) => b.createdAt - a.createdAt);
      return next;
    });
  }

  return (
    <div className="flex gap-6 w-full h-[500px] min-h-[400px] max-h-[80vh]">
      <EntryList
        entries={entries}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onNew={handleNewEntry}
      />
      <div className="flex-1 bg-white/10 rounded-2xl shadow-xl p-6 flex flex-col">
        <EntryDetail entry={selectedEntry} onSave={handleSave} />
      </div>
    </div>
  );
}

async function hashString(str: string) {
  const enc = new TextEncoder().encode(str);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

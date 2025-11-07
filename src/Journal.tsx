import React, { useEffect, useMemo, useState } from "react";
import { PiNotebookFill, PiPlusBold, PiPencilSimple, PiCheckBold } from "react-icons/pi";
import { v4 as uuidv4 } from "uuid";
import { useCollection } from "./local/useCollection";
import { saveEncrypted } from "./local/storage";
import { encryptionService, hashString } from "./local/encryption";
import { toast } from "sonner";

type EncryptedEntry = {
  _id: string;
  encryptedContent: string;
  iv: string;
  createdAt: number;
  mood?: string | null;
  stickers?: string[];
  hash: string;
};

type Entry = EncryptedEntry & { content: string };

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
  const { data: encryptedEntries, setData } = useCollection<EncryptedEntry>("journalEntries");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function decryptEntries() {
      if (!encryptionService.hasKey()) {
        setEntries([]);
        setSelectedId(null);
        setError("Unlock the vault to view your journal entries.");
        return;
      }

      try {
        const decrypted = await Promise.all(
          encryptedEntries.map(async (entry) => ({
            ...entry,
            content: await encryptionService.decryptString(entry.iv, entry.encryptedContent),
          })),
        );
        if (!cancelled) {
          setEntries(decrypted);
          setError(null);
        }
      } catch (err) {
        console.error("Failed to decrypt journal entries", err);
        if (!cancelled) {
          setEntries([]);
          setError("Unable to decrypt journal entries. Unlock with your passphrase and try again.");
        }
      }
    }

    void decryptEntries();

    return () => {
      cancelled = true;
    };
  }, [encryptedEntries]);

  useEffect(() => {
    if (entries.length > 0) {
      setSelectedId((current) => current ?? entries[0]._id);
    } else {
      setSelectedId(null);
    }
  }, [entries]);

  const selectedEntry = useMemo(() => entries.find((e) => e._id === selectedId) || null, [entries, selectedId]);

  async function handleNewEntry() {
    if (!encryptionService.hasKey()) {
      toast.error("Unlock the vault before creating entries.");
      return;
    }
    try {
      const now = Date.now();
      const id = uuidv4();
      const hash = await hashString("");
      const { iv, cipher } = await encryptionService.encryptString("");
      const entry = await saveEncrypted("journalEntries", {
        id,
        _id: id,
        encryptedContent: cipher,
        iv,
        createdAt: now,
        mood: null,
        stickers: [],
        hash,
      });
      setData((prev) => {
        const others = prev.filter((item) => item._id !== entry._id);
        const next = [entry as EncryptedEntry, ...others];
        next.sort((a, b) => b.createdAt - a.createdAt);
        return next;
      });
      setSelectedId(entry._id);
    } catch (err) {
      console.error("Failed to create journal entry", err);
      toast.error("Unlock the vault before creating entries.");
    }
  }

  async function handleSave(content: string) {
    if (!selectedEntry) return;
    if (!encryptionService.hasKey()) {
      toast.error("Unlock the vault before saving entries.");
      return;
    }
    try {
      const hash = await hashString(content);
      const { iv, cipher } = await encryptionService.encryptString(content);
      const updated = await saveEncrypted("journalEntries", {
        id: selectedEntry._id,
        _id: selectedEntry._id,
        encryptedContent: cipher,
        iv,
        createdAt: selectedEntry.createdAt,
        mood: selectedEntry.mood ?? null,
        stickers: selectedEntry.stickers ?? [],
        hash,
      });
      setData((prev) => {
        const next = prev.map((entry) => (entry._id === updated._id ? (updated as EncryptedEntry) : entry));
        next.sort((a, b) => b.createdAt - a.createdAt);
        return next;
      });
      toast.success("Journal entry updated.");
    } catch (err) {
      console.error("Failed to save journal entry", err);
      toast.error("Unlock the vault before saving entries.");
    }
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
        {error ? (
          <div className="flex-1 flex items-center justify-center text-white/70 text-center">{error}</div>
        ) : (
          <EntryDetail entry={selectedEntry} onSave={handleSave} />
        )}
      </div>
    </div>
  );
}

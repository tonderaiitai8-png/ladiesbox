import { v } from "convex/values";

// Convex-style schema, but for local IndexedDB/FS
export const schema = {
  albums: {
    id: v.string(),
    name: v.string(),
    createdAt: v.number(),
    coverPhotoId: v.optional(v.string()),
    photoIds: v.array(v.string()),
  },
  photos: {
    id: v.string(),
    albumId: v.optional(v.string()),
    name: v.string(),
    tags: v.array(v.string()),
    faces: v.array(v.string()),
    createdAt: v.number(),
    encryptedBlob: v.bytes(),
    hash: v.string(),
  },
  journalEntries: {
    id: v.string(),
    content: v.string(), // encrypted rich text (ProseMirror JSON)
    mood: v.optional(v.string()),
    stickers: v.optional(v.array(v.string())),
    createdAt: v.number(),
    hash: v.string(),
  },
  evidence: {
    id: v.string(),
    type: v.string(), // file, screenshot, voice, message
    name: v.string(),
    encryptedBlob: v.bytes(),
    createdAt: v.number(),
    tamperHash: v.string(),
    hidden: v.boolean(),
  },
  settings: {
    passphraseHash: v.string(),
    pin: v.optional(v.string()),
    decoyMode: v.optional(v.boolean()),
    panicGesture: v.optional(v.string()),
    onboardingComplete: v.boolean(),
  },
};

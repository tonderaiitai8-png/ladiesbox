import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  photos: defineTable({
    name: v.string(),
    tags: v.array(v.string()),
    faces: v.array(v.string()),
    createdAt: v.number(),
    encryptedBlob: v.bytes(),
    hash: v.string(),
    // Optionally: albumId
    albumId: v.optional(v.id("albums")),
  }),
  journalEntries: defineTable({
    content: v.string(),
    createdAt: v.number(),
    mood: v.optional(v.string()),
    stickers: v.optional(v.array(v.string())),
    hash: v.string(),
  }),
  evidence: defineTable({
    type: v.string(),
    name: v.string(),
    encryptedBlob: v.bytes(),
    createdAt: v.number(),
    tamperHash: v.string(),
    hidden: v.boolean(),
  }),
  albums: defineTable({
    name: v.string(),
    createdAt: v.number(),
    coverPhotoId: v.optional(v.id("photos")),
    photoIds: v.array(v.id("photos")),
  }),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});

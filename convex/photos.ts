import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("photos").order("desc").collect();
  },
});

export const add = mutation({
  args: {
    name: v.string(),
    tags: v.array(v.string()),
    faces: v.array(v.string()),
    createdAt: v.number(),
    encryptedBlob: v.bytes(),
    hash: v.string(),
    albumId: v.optional(v.id("albums")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("photos", args);
  },
});

import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("journalEntries").order("desc").collect();
  },
});

export const add = mutation({
  args: {
    content: v.string(),
    createdAt: v.number(),
    mood: v.optional(v.string()),
    stickers: v.optional(v.array(v.string())),
    hash: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("journalEntries", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("journalEntries"),
    content: v.string(),
    hash: v.string(),
  },
  handler: async (ctx, { id, content, hash }) => {
    await ctx.db.patch(id, { content, hash });
  },
});

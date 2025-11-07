import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("evidence").order("desc").collect();
  },
});

export const add = mutation({
  args: {
    type: v.string(),
    name: v.string(),
    encryptedBlob: v.bytes(),
    createdAt: v.number(),
    tamperHash: v.string(),
    hidden: v.boolean(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("evidence", args);
  },
});

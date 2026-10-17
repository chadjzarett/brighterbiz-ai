import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const submit = mutation({
  args: {
    firstName: v.string(),
    lastName: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    preferredContactMethod: v.union(v.literal("email"), v.literal("phone")),
    businessName: v.optional(v.string()),
    website: v.optional(v.string()),
    businessDescription: v.optional(v.string()),
    companySize: v.optional(v.string()),
    industry: v.optional(v.string()),
    selectedRecommendations: v.array(v.string()),
    timeline: v.optional(v.string()),
    budget: v.optional(v.string()),
    biggestChallenge: v.optional(v.string()),
    source: v.union(v.literal("home-page"), v.literal("results-page")),
    sessionId: v.string(),
    submittedAt: v.string(),
    originalRecommendations: v.optional(v.array(v.any())),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("consultationRequests", args);
    return { id };
  },
});

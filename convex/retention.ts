import { internalMutation } from "./_generated/server";

/**
 * Retention sweep — the two time-based periods promised in the Privacy Policy
 * (clause 12.1), enforced by software instead of by remembering to do it:
 *
 *   - early-access (waitlist) entries: removed 24 months after they joined;
 *   - safety reports, with the conversation copy saved in each: removed
 *     24 months after they were closed.
 *
 * Everything else is tied to the account and goes when the account is deleted
 * (convex/account.ts). Run daily by convex/crons.ts. Each run removes a bounded
 * batch, so a backlog simply drains over the following days.
 */
const DAY_MS = 24 * 60 * 60 * 1000;
const RETENTION_MS = 730 * DAY_MS; // 24 months
const BATCH = 200;
const REPORTS_PER_RUN = 20;
const EVIDENCE_PER_REPORT = 250;

export const sweep = internalMutation({
  args: {},
  handler: async (ctx): Promise<{ waitlist: number; reports: number }> => {
    const cutoff = Date.now() - RETENTION_MS;

    // oldest first, by the built-in creation-time index: reads only what it removes
    const oldEntries = await ctx.db
      .query("waitlist")
      .withIndex("by_creation_time", (q) => q.lt("_creationTime", cutoff))
      .take(BATCH);
    for (const entry of oldEntries) await ctx.db.delete(entry._id);

    // a report's clock starts when it is closed (`updatedAt` is stamped on every status change);
    // its evidence goes first, and the report only once none is left
    const oldReports = await ctx.db
      .query("safetyReports")
      .withIndex("by_status", (q) => q.eq("status", "closed"))
      .filter((q) => q.lt(q.field("updatedAt"), cutoff))
      .take(REPORTS_PER_RUN);
    let reports = 0;
    for (const report of oldReports) {
      const evidence = await ctx.db
        .query("reportEvidence")
        .withIndex("by_report", (q) => q.eq("reportId", report._id))
        .take(EVIDENCE_PER_REPORT + 1);
      for (const row of evidence.slice(0, EVIDENCE_PER_REPORT)) {
        // a voice note is deleted with its last holder: not while the original
        // message still exists, and not while another report still holds it
        if (row.storageId && !(await ctx.db.get(row.messageId))) {
          const storageId = row.storageId;
          const holders = await ctx.db
            .query("reportEvidence")
            .withIndex("by_storage", (q) => q.eq("storageId", storageId))
            .take(2);
          if (holders.length <= 1) await ctx.storage.delete(storageId);
        }
        await ctx.db.delete(row._id);
      }
      if (evidence.length <= EVIDENCE_PER_REPORT) {
        await ctx.db.delete(report._id);
        reports++;
      }
    }

    return { waitlist: oldEntries.length, reports };
  },
});

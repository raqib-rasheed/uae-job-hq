import { defineField, defineType } from "sanity";

export const jobListing = defineType({
  name: "jobListing",
  title: "Job listing",
  type: "document",
  fields: [
    defineField({ name: "jobId", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "source",
      type: "string",
      options: {
        list: ["Greenhouse", "GulfTalent", "Bayt", "LinkedIn", "Pasted", "Other"],
      },
    }),
    defineField({ name: "company", type: "string" }),
    defineField({ name: "companyLabel", type: "string", validation: (r) => r.required() }),
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "location", type: "string" }),
    defineField({ name: "url", type: "url" }),
    defineField({
      name: "applyEmail",
      type: "string",
      description: "Public recruiter email from the JD, if any. Greenhouse roles usually have none.",
    }),
    defineField({
      name: "match",
      type: "number",
      validation: (r) => r.min(0).max(99),
    }),
    defineField({ name: "exactMatch", type: "boolean", initialValue: false }),
    defineField({ name: "reasons", type: "array", of: [{ type: "string" }] }),
    defineField({
      name: "status",
      type: "string",
      initialValue: "queued",
      options: {
        list: [
          { title: "Queued", value: "queued" },
          { title: "Watch", value: "watch" },
          { title: "Approved", value: "approved" },
          { title: "Applied", value: "applied" },
          { title: "Interview", value: "interview" },
          { title: "Offer", value: "offer" },
          { title: "Rejected", value: "rejected" },
          { title: "Skipped", value: "skipped" },
        ],
      },
    }),
    defineField({ name: "cvNote", type: "text", rows: 2 }),
    defineField({ name: "cvVariantSlug", type: "string" }),
    defineField({ name: "updatedAt", type: "datetime" }),
    defineField({
      name: "alertedAt",
      type: "datetime",
      description: "Set when an exact-match ntfy ping was sent. Hunter will not re-alert.",
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "companyLabel", match: "match" },
    prepare: ({ title, subtitle, match }) => ({
      title,
      subtitle: `${subtitle ?? ""} · ${match ?? "—"}%`,
    }),
  },
  orderings: [
    { title: "Match", name: "matchDesc", by: [{ field: "match", direction: "desc" }] },
  ],
});

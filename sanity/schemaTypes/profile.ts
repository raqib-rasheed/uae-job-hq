import { defineField, defineType } from "sanity";

export const profile = defineType({
  name: "profile",
  title: "Profile",
  type: "document",
  fields: [
    defineField({
      name: "isDemo",
      title: "Demo profile",
      type: "boolean",
      initialValue: true,
      description: "On for the public seed. Off for a private operator dataset.",
    }),
    defineField({ name: "fullName", type: "string", validation: (r) => r.required() }),
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "city", type: "string" }),
    defineField({ name: "target", type: "string", description: "e.g. Dubai / Abu Dhabi" }),
    defineField({ name: "yearsExperience", type: "string" }),
    defineField({ name: "noticeDays", type: "number" }),
    defineField({ name: "visa", type: "string" }),
    defineField({ name: "askAed", type: "string" }),
    defineField({
      name: "stack",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
    }),
    defineField({ name: "headline", type: "text", rows: 3 }),
    defineField({ name: "email", type: "string" }),
    defineField({ name: "linkedin", type: "url" }),
    defineField({ name: "github", type: "url" }),
    defineField({ name: "portfolio", type: "url" }),
  ],
  preview: { select: { title: "fullName", subtitle: "title" } },
});

import { defineField, defineType } from "sanity";

export const savedSearch = defineType({
  name: "savedSearch",
  title: "Saved search",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "url", type: "url", validation: (r) => r.required() }),
    defineField({ name: "cadence", type: "string" }),
    defineField({
      name: "kind",
      type: "string",
      options: { list: ["auto", "manual"] },
      initialValue: "manual",
      description: "auto = hunter may scan a public API. manual = you open the URL.",
    }),
  ],
  preview: { select: { title: "name", subtitle: "cadence" } },
});

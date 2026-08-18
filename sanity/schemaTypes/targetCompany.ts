import { defineField, defineType } from "sanity";

export const targetCompany = defineType({
  name: "targetCompany",
  title: "Target company",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "priority", type: "number", initialValue: 50 }),
    defineField({ name: "greenhouseBoard", type: "string" }),
    defineField({ name: "url", type: "url" }),
    defineField({
      name: "careersEmail",
      type: "string",
      description: "Only if you verified this inbox. Leave empty for Greenhouse apply forms.",
    }),
    defineField({ name: "notes", type: "text", rows: 2 }),
  ],
  preview: { select: { title: "name", subtitle: "greenhouseBoard" } },
});

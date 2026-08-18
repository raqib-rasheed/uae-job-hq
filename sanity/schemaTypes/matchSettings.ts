import { defineField, defineType } from "sanity";

export const matchSettings = defineType({
  name: "matchSettings",
  title: "Match settings",
  type: "document",
  fields: [
    defineField({
      name: "exactMatchMin",
      type: "number",
      initialValue: 88,
      validation: (r) => r.min(50).max(99),
    }),
    defineField({ name: "requireUaeLocation", type: "boolean", initialValue: true }),
    defineField({
      name: "titleInclude",
      type: "array",
      of: [{ type: "string" }],
      initialValue: ["frontend", "front-end", "react", "ui engineer"],
    }),
    defineField({
      name: "titleExclude",
      type: "array",
      of: [{ type: "string" }],
      initialValue: ["intern", "junior", "sales", "designer", "data scientist"],
    }),
    defineField({
      name: "stackRequired",
      type: "array",
      of: [{ type: "string" }],
      initialValue: ["React", "TypeScript"],
    }),
    defineField({ name: "forbidAgencyContract", type: "boolean", initialValue: true }),
    defineField({ name: "lastHuntAt", type: "datetime", readOnly: true }),
    defineField({ name: "lastHuntNote", type: "string", readOnly: true }),
  ],
});

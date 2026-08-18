import { defineField, defineType } from "sanity";

export const cvVariant = defineType({
  name: "cvVariant",
  title: "CV variant",
  type: "document",
  fields: [
    defineField({ name: "slug", type: "slug", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "useWhen", type: "text", rows: 2 }),
    defineField({
      name: "stack",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
    }),
    defineField({
      name: "githubPath",
      type: "string",
      description: "Path in this repo, e.g. cv/uae-frontend/main.tex",
    }),
    defineField({
      name: "releaseUrl",
      type: "url",
      description: "GitHub Release asset URL for the compiled PDF",
    }),
    defineField({ name: "lastUsedJob", type: "string" }),
  ],
  preview: { select: { title: "title", subtitle: "githubPath" } },
});

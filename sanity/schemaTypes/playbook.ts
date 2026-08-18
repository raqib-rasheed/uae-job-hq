import { defineField, defineType } from "sanity";

export const playbook = defineType({
  name: "playbook",
  title: "Playbook",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({ name: "summary", type: "text", rows: 2 }),
    defineField({ name: "order", type: "number", initialValue: 10 }),
    defineField({ name: "body", type: "text", rows: 24, description: "Markdown. Keep it UAE-specific." }),
  ],
  preview: { select: { title: "title", subtitle: "summary" } },
  orderings: [{ title: "Order", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
});

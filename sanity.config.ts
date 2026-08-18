import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./sanity/schemaTypes";

const projectId =
  process.env.SANITY_STUDIO_PROJECT_ID ||
  process.env.PUBLIC_SANITY_PROJECT_ID ||
  "dkovj8n2";
const dataset =
  process.env.SANITY_STUDIO_DATASET ||
  process.env.PUBLIC_SANITY_DATASET ||
  "production";

export default defineConfig({
  name: "uae-job-hq",
  title: "UAE Job HQ",
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("HQ content")
          .items([
            S.listItem()
              .title("Profile")
              .child(S.document().schemaType("profile").documentId("profile")),
            S.listItem()
              .title("Match settings")
              .child(S.document().schemaType("matchSettings").documentId("matchSettings")),
            S.divider(),
            S.documentTypeListItem("jobListing").title("Job listings"),
            S.documentTypeListItem("cvVariant").title("CV variants"),
            S.documentTypeListItem("playbook").title("Playbooks"),
            S.documentTypeListItem("targetCompany").title("Target companies"),
            S.documentTypeListItem("savedSearch").title("Saved searches"),
          ]),
    }),
    visionTool(),
  ],
  schema: { types: schemaTypes },
});

import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId:
      process.env.SANITY_STUDIO_PROJECT_ID ||
      process.env.PUBLIC_SANITY_PROJECT_ID ||
      "dkovj8n2",
    dataset: process.env.PUBLIC_SANITY_DATASET || "production",
  },
});

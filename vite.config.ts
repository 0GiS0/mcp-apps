import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// HTML entries to build as single files
export const entries = [
  "src/apps/mcp-app/index.html",
  "src/apps/video-render/index.html",
  "src/apps/channel-profile/index.html",
];

// When BUILD_ENTRY is set, build only that entry (for single-file output)
const buildEntry = process.env.BUILD_ENTRY;

export default defineConfig({
  plugins: [viteSingleFile()],
  build: {
    outDir: "dist",
    emptyOutDir: !buildEntry, // Only empty on first build
    rollupOptions: {
      input: buildEntry || entries[0],
    },
  },
});
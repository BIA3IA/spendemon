import { build } from "esbuild";
import { cp, mkdir, rm } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
await cp("public", "dist", { recursive: true });

await build({
  entryPoints: {
    background: "src/background/index.ts",
    content: "src/content/index.ts",
    popup: "src/ui/popup/index.tsx",
    options: "src/ui/options/index.tsx",
    dashboard: "src/ui/dashboard/index.tsx"
  },
  outdir: "dist",
  bundle: true,
  format: "iife",
  target: "chrome110",
  jsx: "automatic",
  sourcemap: true,
  minify: false
});

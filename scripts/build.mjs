import { build } from "esbuild";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
const dev = process.argv.includes("--dev");
const pkg = JSON.parse(await readFile("public/manifest.json", "utf8"));

async function emit(outdir, transformManifest) {
  await rm(outdir, { recursive: true, force: true });
  await mkdir(outdir, { recursive: true });
  await cp("public", outdir, { recursive: true });
  const manifest = transformManifest(structuredClone(pkg));
  await writeFile(`${outdir}/manifest.json`, JSON.stringify(manifest, null, 2));
  const common = {
    outdir,
    bundle: true,
    target: "chrome110",
    jsx: "automatic",
    sourcemap: dev,
    minify: !dev,
    legalComments: "none",
    define: { "process.env.NODE_ENV": dev ? '"development"' : '"production"' },
  };
  // Service worker + content script: classic IIFE, no shared chunks.
  await build({
    ...common,
    entryPoints: { background: "src/background/index.ts", content: "src/content/index.ts" },
    format: "iife",
  });
  // Extension pages: ES modules with code-splitting so React is shared across popup/options/dashboard.
  await build({
    ...common,
    entryPoints: {
      popup: "src/ui/popup/index.tsx",
      options: "src/ui/options/index.tsx",
      dashboard: "src/ui/dashboard/index.tsx",
    },
    format: "esm",
    splitting: true,
    chunkNames: "chunks/[name]-[hash]",
  });
}

// Firefox: background.scripts + gecko settings.
await emit("dist", (m) => {
  m.background = { scripts: ["background.js"] };
  return m;
});
// Chromium: background.service_worker, drop gecko-only settings.
await emit("dist-chromium", (m) => {
  m.background = { service_worker: "background.js" };
  delete m.browser_specific_settings;
  return m;
});

if (!dev) {
  await rm("artifacts", { recursive: true, force: true });
  await mkdir("artifacts", { recursive: true });
  const version = pkg.version;
  await run("zip", ["-rq", `../artifacts/spendemon-firefox-${version}.zip`, "."], { cwd: "dist" });
  await run("zip", ["-rq", `../artifacts/spendemon-chromium-${version}.zip`, "."], {
    cwd: "dist-chromium",
  });
  console.log(`Built dist/ + dist-chromium/ and packaged artifacts/ (v${version}).`);
} else {
  console.log("Built dist/ + dist-chromium/ (dev: sourcemaps, not minified).");
}

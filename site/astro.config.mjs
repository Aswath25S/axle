// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';

// Builder notes (feedback-agent): `astro dev` only, loaded from ~/.feedback-agent when installed.
// Astro doesn't run Vite's transformIndexHtml on its pages, so the overlay script is injected here.
// `astro build` returns early, so nothing ships, and CI or Vercel builds don't need the tool.
/** @returns {import('astro').AstroIntegration} */
function feedbackAgent() {
  return {
    name: 'feedback-agent',
    hooks: {
      'astro:config:setup': async ({ command, updateConfig, injectScript }) => {
        const p = `${homedir()}/.feedback-agent/vite.mjs`;
        if (command !== 'dev' || !existsSync(p)) return;
        const mod = await import(pathToFileURL(p).href);
        updateConfig({ vite: { plugins: [mod.feedbackAgent()] } });
        injectScript('head-inline', "const s=document.createElement('script');s.type='module';s.src='/__feedback/client.js';document.head.appendChild(s);");
      },
    },
  };
}

// Absolute site URL: Vercel provides the production domain at build time; local builds leave it unset.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

// Fully static output: HTML/CSS/JS + JSON. No adapter, no server code.
export default defineConfig({
  site: vercelHost ? `https://${vercelHost}` : undefined,
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  integrations: [feedbackAgent()],
  vite: { plugins: [tailwindcss()] },
  devToolbar: { enabled: false },
  // F-071 (D-099): fetch a page when its link is hovered or focused, so the click itself is near-instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // /pipeline was merged into /sites-1-5mw (feedback F-031, D-066); old links land on its map.
  redirects: { '/pipeline': '/sites-1-5mw#map' },
});

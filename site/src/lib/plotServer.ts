// Build-time Observable Plot rendering (no chart JS shipped). Only import from Astro frontmatter.
import * as Plot from '@observablehq/plot';
import { parseHTML } from 'linkedom';
import { plotStyle } from './chartStyle';

export { Plot };

export function renderPlot(options: Record<string, unknown>): string {
  const { document } = parseHTML('<!doctype html><html><body></body></html>');
  const el = Plot.plot({ style: plotStyle, ...options, document } as Plot.PlotOptions & { document: Document });
  // Plot labels <g> groups with aria-label but no role, which axe flags; the data is in a screen-reader table instead.
  return (el as unknown as { outerHTML: string }).outerHTML
    .replace(/(<g\b[^>]*?)\saria-label="[^"]*"/g, '$1')
    .replace(/^<svg\b/, '<svg aria-hidden="true"');
}

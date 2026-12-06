// Build-time Observable Plot rendering (no chart JS shipped). Only import from Astro frontmatter.
import * as Plot from '@observablehq/plot';
import { parseHTML } from 'linkedom';
import { plotStyle } from './chartStyle';

export { Plot };

export function renderPlot(options: Record<string, unknown>): string {
  const { document } = parseHTML('<!doctype html><html><body></body></html>');
  const el = Plot.plot({ style: plotStyle, ...options, document } as Plot.PlotOptions & { document: Document });
  return (el as unknown as { outerHTML: string }).outerHTML;
}

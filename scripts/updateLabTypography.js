import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const labCssPath = path.resolve(__dirname, '../src/styles/components/lab.css');

let content = fs.readFileSync(labCssPath, 'utf8');

// Find start of .collapsible-topic-card after line 900 and end before .diagram-wrapper
const startTarget = '.collapsible-topic-card {\n  padding: 0 !important;\n  margin-bottom: 1.25rem;\n  border: 1px solid var(--color-border);\n  border-radius: var(--radius-card, 12px);';
const endTarget = '[data-theme="light"] .section-text code {\n  background-color: #f1f5f9;\n  border: 1px solid #cbd5e1;\n  color: #0d9488;\n}';

const replacement = `.section-body-collapsible {
  padding: 1.75rem 2rem 2.25rem 2rem;
  border-top: 1px solid var(--color-border);
  background: var(--color-surface-soft);
  box-sizing: border-box;
  width: 100%;
  overflow-x: hidden;
  font-family: var(--font-sans);
  animation: fadeInLayout var(--transition-fast) ease-out;
}

[data-theme="light"] .section-body-collapsible {
  background: #ffffff;
  border-top-color: #e2e8f0;
}

/* =========================================================================
   STANDARDIZED MODULE CONTENT TYPOGRAPHY (ALL MODULES 1 TO 8)
   ========================================================================= */
.section-text {
  font-family: var(--font-sans);
  font-size: 1rem;
  line-height: 1.8;
  color: var(--color-silver);
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.section-text p,
.section-text .content-paragraph {
  font-family: var(--font-sans);
  font-size: 1rem;
  line-height: 1.8;
  margin: 0 0 1.25rem 0;
  color: var(--color-silver);
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.section-text strong {
  font-family: var(--font-sans);
  font-weight: 600;
  color: var(--color-paper-white);
}

/* Neutral Highlight - Dark Mode */
.section-text .neutral-highlight {
  font-family: var(--font-sans);
  font-size: inherit;
  background-color: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  padding: 0.15em 0.45em;
  border-radius: 4px;
  font-weight: 600;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-bottom: 2px solid rgba(255, 255, 255, 0.45);
  display: inline-block;
  line-height: 1.4;
}

/* Section Subheading (Markdown ### or ##) - Standardized Level 3 */
.section-text .section-subheading {
  font-family: var(--font-sans);
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.4;
  color: var(--color-paper-white);
  margin: 1.75rem 0 0.85rem 0;
  display: block;
  letter-spacing: -0.01em;
}

/* Section Minor Heading (Markdown ####) - Standardized Level 4 */
.section-text .section-minorheading {
  font-family: var(--font-sans);
  font-size: 1.025rem;
  font-weight: 600;
  line-height: 1.45;
  color: var(--color-silver);
  margin: 1.35rem 0 0.65rem 0;
  display: block;
}

/* Standardized Lists */
.section-text ul.content-list,
.section-text ol.content-list {
  font-family: var(--font-sans);
  font-size: 1rem;
  margin: 0.75rem 0 1.5rem 0;
  padding-left: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  line-height: 1.75;
  box-sizing: border-box;
}

.section-text ul.content-list li,
.section-text ol.content-list li {
  font-family: var(--font-sans);
  font-size: 1rem;
  line-height: 1.75;
  color: var(--color-silver);
  word-wrap: break-word;
  overflow-wrap: break-word;
}

/* Callout Box without Emotes - Clean Line Indicator */
.section-text .content-callout-box {
  font-family: var(--font-sans);
  font-size: 1rem;
  line-height: 1.75;
  margin: 1.5rem 0;
  padding: 1.15rem 1.4rem;
  background: rgba(255, 255, 255, 0.03);
  border-left: 4px solid var(--color-smoke);
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  border-right: 1px solid rgba(255, 255, 255, 0.06);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  color: var(--color-silver);
  box-sizing: border-box;
  width: 100%;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.section-text .content-callout-box .callout-text {
  font-family: var(--font-sans);
  font-size: 1rem;
  line-height: 1.75;
}

.section-text .content-callout-box strong {
  color: var(--color-paper-white);
  font-weight: 600;
}

/* SVG Vector Diagram Figures in Module Content */
.section-text .content-diagram-figure {
  margin: 2rem 0;
  padding: 1.25rem;
  background-color: #ffffff;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card, 12px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  overflow: hidden;
}

.section-text .content-diagram-img {
  width: 100%;
  max-width: 840px;
  height: auto;
  display: block;
  border-radius: 8px;
  background-color: #ffffff;
  padding: 12px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-sizing: border-box;
}

.section-text .content-diagram-caption {
  font-family: var(--font-sans);
  margin-top: 0.85rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-cloud);
  font-style: italic;
  display: block;
  text-align: center;
  line-height: 1.5;
}

.section-text code {
  font-family: var(--font-mono);
  font-size: 0.88em;
  background-color: var(--color-carbon);
  border: 1px solid var(--color-ash);
  padding: 0.15em 0.45em;
  border-radius: var(--radius-inputs);
  color: var(--color-circuit-teal);
  word-break: break-all;
}

/* =========================================================================
   LIGHT MODE STANDARDIZED TYPOGRAPHY & VISIBILITY
   ========================================================================= */
[data-theme="light"] .section-text {
  color: #334155;
}

[data-theme="light"] .section-text p,
[data-theme="light"] .section-text .content-paragraph {
  color: #334155;
  font-size: 1rem;
}

[data-theme="light"] .section-text strong {
  color: #0f172a;
  font-weight: 600;
}

/* Neutral Highlight - Light Mode: Distinct visible slate-gray badge */
[data-theme="light"] .section-text .neutral-highlight {
  background-color: #f1f5f9;
  color: #0f172a;
  padding: 0.15em 0.45em;
  border-radius: 4px;
  font-weight: 600;
  border: 1px solid #cbd5e1;
  border-bottom: 2px solid #94a3b8;
  display: inline-block;
  line-height: 1.4;
}

[data-theme="light"] .section-text .section-subheading {
  color: #0f172a;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 0.4rem;
  font-size: 1.125rem;
}

[data-theme="light"] .section-text .section-minorheading {
  color: #1e293b;
  font-size: 1.025rem;
}

[data-theme="light"] .section-text ul.content-list li,
[data-theme="light"] .section-text ol.content-list li {
  color: #334155;
  font-size: 1rem;
}

[data-theme="light"] .section-text .content-callout-box {
  background: #f8fafc;
  border-left: 4px solid #64748b;
  border-top: 1px solid #e2e8f0;
  border-right: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
  color: #334155;
  font-size: 1rem;
}

[data-theme="light"] .section-text .content-callout-box .callout-text {
  color: #334155;
  font-size: 1rem;
}

[data-theme="light"] .section-text .content-callout-box strong {
  color: #0f172a;
}

[data-theme="light"] .section-text .content-diagram-figure {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

[data-theme="light"] .section-text .content-diagram-caption {
  color: #64748b;
  font-size: 0.875rem;
}

[data-theme="light"] .section-text code {
  background-color: #f1f5f9;
  border: 1px solid #cbd5e1;
  color: #0d9488;
}`;

// Normalize line endings in target
content = content.replace(/\r\n/g, '\n');

const sIdx = content.indexOf(startTarget);
const eIdx = content.indexOf(endTarget);

if (sIdx !== -1 && eIdx !== -1) {
  const before = content.slice(0, sIdx);
  const after = content.slice(eIdx + endTarget.length);
  content = before + replacement + after;
  fs.writeFileSync(labCssPath, content, 'utf8');
  console.log('Successfully updated lab.css standardized module typography!');
} else {
  console.error('Could not find slice boundaries in lab.css: sIdx =', sIdx, 'eIdx =', eIdx);
}

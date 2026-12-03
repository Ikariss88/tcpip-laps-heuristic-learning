import fs from 'fs';

// 1. Update lab.css
let css = fs.readFileSync('src/styles/components/lab.css', 'utf8');

// Replace old diagram figure styles (lines 1098 to 1137 approx)
const oldFigRegex = /\/\* SVG Vector Diagram Figures in Module Content \*\/[\s\S]*?\.section-text code \{/;

const newFigCss = `/* SVG Vector & Raster Diagram Figures in Module Content */
.section-text .content-diagram-figure,
.section-text .content-figure {
  margin: 1.75rem 0 1.25rem 0;
  padding: 0;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-cards, 10px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  align-items: stretch;
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.content-img-frame {
  width: 100%;
  background-color: #ffffff;
  padding: 1.25rem 1rem;
  display: flex;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;
  overflow: hidden;
}

.section-text .content-diagram-img,
.section-text .content-img,
.zoomable-img {
  width: auto;
  max-width: 100%;
  height: auto;
  max-height: 380px;
  object-fit: contain;
  display: block;
  margin: 0 auto;
  border-radius: 6px;
  cursor: zoom-in;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.section-text .content-diagram-img:hover,
.section-text .content-img:hover,
.zoomable-img:hover {
  transform: scale(1.015);
  opacity: 0.98;
}

.section-text .content-diagram-caption,
.section-text .content-caption {
  width: 100%;
  padding: 0.75rem 1.15rem;
  background-color: var(--color-surface);
  border-top: 1px solid var(--color-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  box-sizing: border-box;
}

.caption-title {
  font-family: var(--font-sans);
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--color-text-muted);
  line-height: 1.45;
  flex: 1;
  min-width: 220px;
}

.caption-zoom-hint {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.25rem 0.6rem;
  border-radius: var(--radius-full);
  background: var(--color-background);
  border: 1px solid var(--color-border);
  color: var(--color-text-muted);
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0;
  user-select: none;
}

/* Content Headings and Blocks inside .section-text */
.section-text .content-h2 {
  font-family: var(--font-sans);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-paper-white);
  margin: 2rem 0 0.85rem 0;
  padding-bottom: 0.4rem;
  border-bottom: 1px solid var(--color-border);
}

.section-text .content-h3 {
  font-family: var(--font-sans);
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-paper-white);
  margin: 1.75rem 0 0.65rem 0;
}

.section-text .content-quote,
.section-text blockquote {
  margin: 1.5rem 0;
  padding: 1rem 1.25rem;
  background-color: var(--color-surface);
  border-left: 4px solid var(--color-primary);
  border-radius: 0 var(--radius-cards, 8px) var(--radius-cards, 8px) 0;
  font-size: 0.92rem;
  line-height: 1.6;
  color: var(--color-silver);
  box-shadow: var(--shadow-subtle);
}

.section-text .highlight-text,
.section-text mark {
  background-color: rgba(226, 241, 99, 0.16);
  color: #E2F163;
  padding: 0.15em 0.4em;
  border-radius: 4px;
  font-weight: 600;
  border-bottom: 2px solid rgba(226, 241, 99, 0.4);
}

.section-text code {`;

css = css.replace(oldFigRegex, newFigCss);

// Replace zoom overlay styles
const oldOverlayRegex = /\/\* =========================================================================\s*IMAGE ZOOM LIGHTBOX OVERLAY[\s\S]*?\.img-zoom-close \{[\s\S]*?\}/;

const newOverlayCss = `/* =========================================================================
   IMAGE ZOOM LIGHTBOX OVERLAY
   ========================================================================= */
.modal-backdrop-zoom,
.img-zoom-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: rgba(10, 15, 29, 0.88);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  box-sizing: border-box;
  animation: fadeInZoom 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  cursor: zoom-out;
}

@keyframes fadeInZoom {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-zoom-content,
.img-zoom-inner {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 1100px;
  max-height: 94vh;
  background-color: #ffffff;
  border-radius: 12px;
  padding: 1.25rem;
  box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.75);
  box-sizing: border-box;
  cursor: default;
}

.modal-zoom-close-btn,
.img-zoom-close {
  position: absolute;
  top: -14px;
  right: -14px;
  z-index: 10;
  background-color: #ef4444;
  color: #ffffff;
  border: 2px solid #ffffff;
  border-radius: var(--radius-full);
  padding: 0.4rem 0.85rem;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.45);
  transition: background-color var(--transition-fast, 0.2s);
}

.modal-zoom-close-btn:hover,
.img-zoom-close:hover {
  background-color: #dc2626;
}

.modal-zoom-img,
.img-zoom-target {
  display: block;
  width: auto;
  max-width: 100%;
  height: auto;
  max-height: calc(85vh - 70px);
  object-fit: contain;
  border-radius: 8px;
  background-color: #ffffff;
  box-sizing: border-box;
  animation: scaleInImg 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes scaleInImg {
  from { opacity: 0; transform: scale(0.94); }
  to { opacity: 1; transform: scale(1); }
}

.modal-zoom-caption,
.img-zoom-caption {
  margin-top: 0.85rem;
  font-family: var(--font-sans);
  font-size: 0.875rem;
  font-weight: 500;
  color: #1e293b;
  text-align: center;
  max-width: 90%;
  line-height: 1.45;
}`;

css = css.replace(oldOverlayRegex, newOverlayCss);

// Update section-image-source style
const oldSourceRegex = /\.section-image-source \{[\s\S]*?\.section-image-source a \{[\s\S]*?\}/;
const newSourceCss = `.section-image-source {
  margin: 0.75rem 0 1.5rem 0;
  padding: 0.4rem 0.85rem;
  border-radius: var(--radius-full);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  font-size: 0.785rem;
  color: var(--color-text-muted);
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  width: fit-content;
}

.section-image-source a {
  color: var(--color-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
  font-weight: 500;
}`;

css = css.replace(oldSourceRegex, newSourceCss);

// Add light mode overrides at the end
const lightModeOverrides = `
/* Light Mode Overrides for Figures and Typography */
[data-theme="light"] .section-text .content-diagram-figure,
[data-theme="light"] .section-text .content-figure {
  background-color: #f8fafc;
  border-color: #e2e8f0;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
}

[data-theme="light"] .content-img-frame {
  background-color: #ffffff;
}

[data-theme="light"] .section-text .content-diagram-caption,
[data-theme="light"] .section-text .content-caption {
  background-color: #f8fafc;
  border-top-color: #e2e8f0;
}

[data-theme="light"] .caption-title {
  color: #475569;
}

[data-theme="light"] .caption-zoom-hint {
  background-color: #ffffff;
  border-color: #cbd5e1;
  color: #475569;
}

[data-theme="light"] .section-text .content-h2 {
  color: #0f172a;
  border-bottom-color: #e2e8f0;
}

[data-theme="light"] .section-text .content-h3 {
  color: #0f172a;
}

[data-theme="light"] .section-text .content-quote,
[data-theme="light"] .section-text blockquote {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-left: 4px solid #6b2bea;
  color: #334155;
}

[data-theme="light"] .section-text .highlight-text,
[data-theme="light"] .section-text mark {
  background-color: rgba(107, 43, 234, 0.1);
  color: #6b2bea;
  border-bottom-color: rgba(107, 43, 234, 0.35);
}

[data-theme="light"] .section-image-source {
  background: #ffffff;
  border-color: #e2e8f0;
  color: #64748b;
}

[data-theme="light"] .section-image-source a {
  color: #6b2bea;
}
`;

css += lightModeOverrides;
fs.writeFileSync('src/styles/components/lab.css', css, 'utf8');
console.log('lab.css updated successfully');


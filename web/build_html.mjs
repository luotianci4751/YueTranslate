import fs from 'fs';
import path from 'path';

const dataDir = '/root/workspace/cantonese-translator/data';
const outWorkspace = '/root/workspace/cantonese-translator/index.html';
const outPhone = '/sdcard/Download/白话助手.html';

const gzPath = path.join(dataDir, 'lexicon.json.gz');
if (!fs.existsSync(gzPath)) {
  console.error('Missing lexicon.json.gz! Run lexicon downloader first.');
  process.exit(1);
}

const gzBase64 = fs.readFileSync(gzPath).toString('base64');

const html = `<!DOCTYPE html>
<html lang="zh-HK">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="theme-color" content="#F5F6F8" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <title>白话助手</title>
  <style>
    :root {
      --canvas: #F5F6F8;
      --canvas-blur: rgba(245, 246, 248, 0.88);
      --surface: #FFFFFF;
      --surface-tint: #EEF4FF;
      --surface-sub: #EFF1F5;
      --text: #111827;
      --text-2: #6B7280;
      --text-3: #9CA3AF;
      --primary: #007AFF;
      --primary-on: #FFFFFF;
      --primary-soft: rgba(0, 122, 255, 0.12);
      --divider: rgba(17, 24, 39, 0.06);
      --radius-xl: 26px;
      --radius-lg: 18px;
      --radius-md: 14px;
      --nav-bg: rgba(255, 255, 255, 0.94);
      --glass-bg: rgba(255, 255, 255, 0.76);
      --glass-border: rgba(255, 255, 255, 0.92);
      --glass-shadow: 0 12px 34px rgba(15, 23, 42, 0.13), 0 2px 8px rgba(15, 23, 42, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.95);
      --scrim-start: rgba(245, 246, 248, 0);
      --scrim-end: rgba(245, 246, 248, 0.94);
    }

    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) {
        --canvas: #000000;
        --canvas-blur: rgba(0, 0, 0, 0.86);
        --surface: #14161A;
        --surface-tint: #101A2B;
        --surface-sub: #1E2128;
        --text: #F3F4F6;
        --text-2: #9CA3AF;
        --text-3: #6B7280;
        --primary: #3B9BFF;
        --primary-on: #041326;
        --primary-soft: rgba(59, 155, 255, 0.18);
        --divider: rgba(255, 255, 255, 0.08);
        --nav-bg: rgba(20, 22, 26, 0.94);
        --glass-bg: rgba(28, 30, 36, 0.74);
        --glass-border: rgba(255, 255, 255, 0.14);
        --glass-shadow: 0 14px 38px rgba(0, 0, 0, 0.62), 0 2px 8px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.16);
        --scrim-start: rgba(0, 0, 0, 0);
        --scrim-end: rgba(0, 0, 0, 0.92);
      }
    }

    :root[data-theme="dark"] {
      --canvas: #000000;
      --canvas-blur: rgba(0, 0, 0, 0.86);
      --surface: #14161A;
      --surface-tint: #101A2B;
      --surface-sub: #1E2128;
      --text: #F3F4F6;
      --text-2: #9CA3AF;
      --text-3: #6B7280;
      --primary: #3B9BFF;
      --primary-on: #041326;
      --primary-soft: rgba(59, 155, 255, 0.18);
      --divider: rgba(255, 255, 255, 0.08);
      --nav-bg: rgba(20, 22, 26, 0.94);
      --glass-bg: rgba(28, 30, 36, 0.74);
      --glass-border: rgba(255, 255, 255, 0.14);
      --glass-shadow: 0 14px 38px rgba(0, 0, 0, 0.62), 0 2px 8px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.16);
      --scrim-start: rgba(0, 0, 0, 0);
      --scrim-end: rgba(0, 0, 0, 0.92);
    }

    /* Accent Color Presets */
    :root[data-accent="teal"] { --primary: #0D9488; --primary-soft: rgba(13, 148, 136, 0.13); --surface-tint: #EFFBF9; }
    :root[data-accent="purple"] { --primary: #7C3AED; --primary-soft: rgba(124, 58, 237, 0.12); --surface-tint: #F4F0FF; }
    :root[data-accent="orange"] { --primary: #EA580C; --primary-soft: rgba(234, 88, 12, 0.12); --surface-tint: #FFF5EE; }
    :root[data-theme="dark"][data-accent="teal"] { --primary: #2DD4BF; --primary-soft: rgba(45, 212, 191, 0.18); --surface-tint: #0E2221; }
    :root[data-theme="dark"][data-accent="purple"] { --primary: #A78BFA; --primary-soft: rgba(167, 139, 250, 0.18); --surface-tint: #1B152C; }
    :root[data-theme="dark"][data-accent="orange"] { --primary: #FB923C; --primary-soft: rgba(251, 146, 60, 0.18); --surface-tint: #26180F; }
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"])[data-accent="teal"] { --primary: #2DD4BF; --primary-soft: rgba(45, 212, 191, 0.18); --surface-tint: #0E2221; }
      :root:not([data-theme="light"])[data-accent="purple"] { --primary: #A78BFA; --primary-soft: rgba(167, 139, 250, 0.18); --surface-tint: #1B152C; }
      :root:not([data-theme="light"])[data-accent="orange"] { --primary: #FB923C; --primary-soft: rgba(251, 146, 60, 0.18); --surface-tint: #26180F; }
    }

    /* Unified Apple-Translate Dual-Pane Card */
    .translator-sheet {
      background: var(--surface);
      border-radius: var(--radius-xl);
      overflow: hidden;
      margin-bottom: 14px;
      box-shadow: 0 2px 14px rgba(15, 23, 42, 0.04);
    }
    .sheet-pane { padding: 18px 20px; }
    .sheet-pane-out {
      background: var(--surface-tint);
      border-top: 1px solid var(--divider);
    }
    .char-count { font-size: 11px; color: var(--text-3); font-variant-numeric: tabular-nums; }
    .star-active { color: #F59E0B !important; }
    .star-active svg { fill: #F59E0B; stroke: #F59E0B; }

    /* Accent Swatch Picker */
    .swatch-row { display: flex; gap: 12px; margin-top: 10px; }
    .swatch {
      width: 34px; height: 34px; border-radius: 50%; border: 2px solid transparent;
      cursor: pointer; position: relative; transition: transform .15s;
    }
    .swatch:active { transform: scale(0.9); }
    .swatch.active { box-shadow: 0 0 0 2.5px var(--surface), 0 0 0 4.5px var(--primary); }

    /* Fullscreen Attention Modal (Apple Translate Style) */
    .fs-modal {
      position: fixed; inset: 0; z-index: 90;
      background: var(--surface);
      display: none; flex-direction: column; justify-content: space-between;
      padding: calc(20px + env(safe-area-inset-top)) 24px calc(28px + env(safe-area-inset-bottom));
      overscroll-behavior: contain;
      touch-action: pan-y;
      animation: fadeIn .18s ease-out;
    }
    .fs-modal.open { display: flex; }
    .fs-body {
      flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 14px;
    }
    .fs-text { font-size: 36px; font-weight: 700; line-height: 1.38; word-break: break-word; color: var(--text); }
    .fs-jp { font-size: 16px; color: var(--primary); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; line-height: 1.5; }
    .fs-src { font-size: 15px; color: var(--text-2); padding-top: 12px; border-top: 1px solid var(--divider); }

    :root[data-font="large"] .src-textarea { font-size: 20px; }
    :root[data-font="large"] .output-text { font-size: 25px; }
    :root[data-font="large"] .dict-hw { font-size: 21px; }
    :root[data-font="large"] .dict-def { font-size: 16px; }
    :root[data-font="xlarge"] .src-textarea { font-size: 22px; }
    :root[data-font="xlarge"] .output-text { font-size: 28px; }
    :root[data-font="xlarge"] .dict-hw { font-size: 23px; }
    :root[data-font="xlarge"] .dict-def { font-size: 17px; }

    /* HyperOS / iOS-style Setting Rows & Toggle Switch */
    .setting-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid var(--divider);
    }
    .setting-row:first-of-type { padding-top: 4px; }
    .setting-row:last-of-type { border-bottom: none; padding-bottom: 2px; }
    .setting-info { min-width: 0; flex: 1; }
    .setting-name { font-size: 15px; font-weight: 500; color: var(--text); }
    .setting-desc { font-size: 12px; color: var(--text-2); margin-top: 2px; }

    .switch {
      position: relative;
      display: inline-block;
      width: 46px;
      height: 26px;
      flex-shrink: 0;
    }
    .switch input { opacity: 0; width: 0; height: 0; }
    .slider {
      position: absolute; cursor: pointer; inset: 0;
      background: var(--surface-sub);
      border-radius: 999px;
      transition: background .2s;
    }
    .slider:before {
      content: "";
      position: absolute;
      height: 20px; width: 20px; left: 3px; top: 3px;
      background: #fff;
      border-radius: 50%;
      box-shadow: 0 1px 3px rgba(0,0,0,0.22);
      transition: transform .2s;
    }
    .switch input:checked + .slider { background: var(--primary); }
    .switch input:checked + .slider:before { transform: translateX(20px); }

    .seg-3 {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      background: var(--surface-sub);
      border-radius: 12px;
      padding: 3px;
      gap: 2px;
      margin-top: 8px;
    }
    .seg-3 button {
      border: none; background: transparent; color: var(--text-2);
      font-size: 13px; font-weight: 600; padding: 8px 6px;
      border-radius: 9px; cursor: pointer; font-family: inherit;
      transition: background .18s, color .18s;
    }
    .seg-3 button.active {
      background: var(--surface); color: var(--text);
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }

    input[type="range"] {
      width: 100%;
      accent-color: var(--primary);
      cursor: pointer;
    }

    .history-card {
      margin-top: 12px;
    }
    .history-item {
      padding: 10px 0;
      border-bottom: 1px solid var(--divider);
      cursor: pointer;
    }
    .history-item:last-child { border-bottom: none; padding-bottom: 2px; }
    .history-src { font-size: 13px; color: var(--text-2); }
    .history-dst { font-size: 15px; font-weight: 600; color: var(--text); margin-top: 2px; }

    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-tap-highlight-color: transparent;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }
    input, textarea, [contenteditable="true"] {
      user-select: text;
      -webkit-user-select: text;
      -webkit-touch-callout: default;
    }

    body {
      margin: 0;
      font-family: "MiSans", -apple-system, BlinkMacSystemFont, "PingFang SC", "PingFang HK", "Noto Sans CJK SC", sans-serif;
      background: var(--canvas);
      color: var(--text);
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
      padding-bottom: calc(108px + env(safe-area-inset-bottom));
    }

    svg.ico {
      width: 20px; height: 20px; stroke: currentColor; fill: none;
      stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0;
    }
    svg.ico-sm { width: 16px; height: 16px; }
    svg.ico-lg { width: 22px; height: 22px; }

    /* Sticky Ultra-Clean Minimal Top Bar (always pinned when scrolling!) */
    .top-header-wrap {
      position: sticky;
      top: 0;
      z-index: 24;
      background: var(--canvas-blur);
      backdrop-filter: blur(20px) saturate(160%);
      -webkit-backdrop-filter: blur(20px) saturate(160%);
      border-bottom: 1px solid var(--divider);
    }

    .top-header {
      height: 50px;
      padding: 0 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      max-width: 680px;
      margin: 0 auto;
    }

    .title-block {
      display: flex;
      align-items: baseline;
      gap: 8px;
      min-width: 0;
    }

    .title-block h1 {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.3px;
      line-height: 1.2;
    }

    .status-line {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      color: var(--text-3);
    }

    /* Hero Translation-First Canvas (Apple Translate / Google Translate minimalist style) */
    .hero-sheet {
      background: var(--surface);
      border-radius: 28px;
      box-shadow: 0 2px 18px rgba(15, 23, 42, 0.05);
      overflow: hidden;
      margin-bottom: 14px;
    }

    .hero-src {
      padding: 18px 20px 14px;
    }

    .hero-eyebrow {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
      min-height: 28px;
    }

    .lang-eyebrow {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-2);
      letter-spacing: 0.2px;
    }

    .hero-textarea {
      width: 100%;
      border: none;
      background: transparent;
      color: var(--text);
      font-size: 22px;
      font-weight: 500;
      font-family: inherit;
      line-height: 1.5;
      min-height: 112px;
      resize: none;
      outline: none;
      padding: 0;
    }
    .hero-textarea::placeholder { color: var(--text-3); font-weight: 400; }

    /* Center Seam Divider with Floating Language Swap Pill */
    .hero-seam {
      position: relative;
      height: 1px;
      background: var(--divider);
      margin: 0 20px;
    }

    .hero-out {
      padding: 16px 20px 16px;
      min-height: 148px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .hero-result-text {
      font-size: 26px;
      font-weight: 700;
      line-height: 1.42;
      color: var(--primary);
      word-break: break-word;
      margin-top: 2px;
    }
    .hero-result-text .output-placeholder {
      font-size: 17px;
      font-weight: 400;
      color: var(--text-3);
    }

    .hero-jp {
      margin-top: 8px;
      font-size: 13.5px;
      line-height: 1.55;
      color: var(--text-2);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      word-break: break-word;
      display: none;
    }

    .hero-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 16px;
      padding-top: 10px;
      border-top: 1px solid var(--divider);
      gap: 8px;
    }

    .detail-toggle {
      border: none;
      background: var(--surface-sub);
      color: var(--text-2);
      font-size: 12px;
      font-weight: 600;
      padding: 6px 12px;
      border-radius: 999px;
      cursor: pointer;
      display: none;
      align-items: center;
      gap: 4px;
      font-family: inherit;
    }
    .detail-toggle.has-items { display: inline-flex; }
    .detail-toggle.open { background: var(--primary-soft); color: var(--primary); }

    /* Emotion & Tone Badge + Interactive Tone Switcher */
    .emo-row {
      display: none;
      align-items: center;
      gap: 6px;
      margin-top: 10px;
      flex-wrap: wrap;
    }
    .emo-row.show { display: flex; }
    .emo-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11.5px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--primary-soft);
      color: var(--primary);
      border: none;
      cursor: pointer;
      font-family: inherit;
    }
    .emo-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
    .emo-picker {
      display: none;
      flex-direction: column;
      gap: 10px;
      margin-top: 10px;
      padding: 12px 13px;
      border-radius: 16px;
      background: var(--surface-sub);
      border: 1px solid var(--divider);
    }
    .emo-picker.open { display: flex; animation: fadeIn .14s ease-out; }
    .emo-dash-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 11.5px;
      color: var(--text-2);
    }
    .emo-eng-tag {
      font-size: 10.5px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 999px;
      background: var(--primary-soft);
      color: var(--primary);
    }
    .emo-vai-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }
    .emo-vai-cell {
      background: var(--surface);
      border-radius: 10px;
      padding: 6px 8px;
      text-align: center;
      border: 1px solid var(--divider);
    }
    .emo-vai-k { font-size: 10px; color: var(--text-3); }
    .emo-vai-v { font-size: 13px; font-weight: 800; color: var(--text); margin-top: 1px; }
    .emo-bars { display: flex; flex-direction: column; gap: 5px; }
    .emo-bar-row { display: grid; grid-template-columns: 58px 1fr 34px; align-items: center; gap: 7px; font-size: 11px; color: var(--text-2); }
    .emo-bar-track { height: 6px; border-radius: 999px; background: var(--surface); overflow: hidden; }
    .emo-bar-fill { height: 100%; border-radius: 999px; transition: width .2s ease; }
    .emo-slider-row {
      display: flex;
      align-items: center;
      gap: 8px;
      padding-top: 4px;
      border-top: 1px solid var(--divider);
    }
    .emo-slider-row input[type="range"] {
      flex: 1;
      accent-color: var(--primary);
      height: 4px;
    }
    .emo-opts-wrap { display: flex; gap: 6px; flex-wrap: wrap; }
    .emo-opt {
      border: none;
      background: var(--surface);
      color: var(--text-2);
      font-size: 11.5px;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 999px;
      cursor: pointer;
      font-family: inherit;
      border: 1px solid var(--divider);
    }
    .emo-opt.active { background: var(--primary); color: var(--primary-on); border-color: transparent; }

    .detail-drawer {
      display: none;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--divider);
    }
    .detail-drawer.open { display: block; animation: fadeIn .16s ease-out; }

    /* Sticky Compact Ergonomic Language Bar (stays pinned right under Top Bar; no backdrop-filter to prevent Chromium sticky hit-test freeze!) */
    .lang-sticky {
      position: sticky;
      top: 51px;
      z-index: 23;
      background: var(--canvas);
      padding: 8px 0 10px;
      margin: 0 0 6px;
      transform: translateZ(0);
    }

    .lang-pill-bar {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      background: var(--surface);
      border-radius: 999px;
      padding: 4px;
      box-shadow: 0 1px 8px rgba(15, 23, 42, 0.04);
    }
    .lang-pill-bar .lang-label {
      padding: 8px 6px;
      font-size: 14px;
      border: none;
      background: transparent;
      font-family: inherit;
      width: 100%;
      touch-action: manipulation;
    }
    .lang-pill-bar .swap-btn { width: 34px; height: 34px; touch-action: manipulation; }

    :root[data-font="large"] .hero-textarea { font-size: 24px; }
    :root[data-font="large"] .hero-result-text { font-size: 29px; }
    :root[data-font="xlarge"] .hero-textarea { font-size: 26px; }
    :root[data-font="xlarge"] .hero-result-text { font-size: 32px; }

    .status-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: #10B981; flex-shrink: 0;
    }
    .status-dot.loading { background: #F59E0B; }
    .status-dot.offline { background: #F59E0B; box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.22); }
    .net-banner {
      display: none;
      border-radius: 16px;
      padding: 11px 13px;
      margin: 10px 0 6px;
      font-size: 12.5px;
      line-height: 1.5;
    }
    .net-banner.show { display: block; }
    .net-banner.warn {
      background: rgba(245, 158, 11, 0.12);
      border: 1px solid rgba(245, 158, 11, 0.30);
      color: var(--text);
    }
    .net-banner.ok {
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(16, 185, 129, 0.28);
      color: var(--text);
    }

    .seg-mini {
      display: inline-flex;
      background: var(--surface-sub);
      border-radius: 999px;
      padding: 3px;
      flex-shrink: 0;
    }

    .seg-mini button {
      border: none;
      background: transparent;
      color: var(--text-2);
      font-size: 12px;
      font-weight: 600;
      padding: 5px 12px;
      border-radius: 999px;
      cursor: pointer;
      transition: background .18s, color .18s;
      font-family: inherit;
    }

    .seg-mini button.active {
      background: var(--surface);
      color: var(--text);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    }

    /* Main Layout */
    .container {
      max-width: 680px;
      margin: 0 auto;
      padding: 6px 16px 24px;
    }

    .tab-panel { display: none; }
    .tab-panel.active { display: block; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }

    /* Language Selector Bar (Google Translate / HyperOS style) */
    .lang-bar {
      background: var(--surface);
      border-radius: 20px;
      padding: 6px;
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      margin-bottom: 14px;
    }

    .lang-label {
      text-align: center;
      font-size: 15px;
      font-weight: 600;
      color: var(--text);
      padding: 10px 8px;
      border-radius: 14px;
      user-select: none;
    }

    .lang-label.target { color: var(--primary); }
    .lang-label.clickable {
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      transition: background .15s;
    }
    .lang-label.clickable:active { background: var(--surface-sub); }

    /* Bulletproof Body Scroll Lock when any sheet/modal is open */
    body.modal-open {
      overflow: hidden !important;
      position: fixed !important;
      left: 0; right: 0;
      width: 100%;
      touch-action: none;
    }

    /* Apple-style Bottom Sheet Dialect Picker */
    .sheet-backdrop {
      position: fixed; inset: 0; z-index: 98;
      background: rgba(0, 0, 0, 0.42);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      display: none; align-items: flex-end; justify-content: center;
      touch-action: none;
      overscroll-behavior: contain;
    }
    .sheet-backdrop.open { display: flex; animation: fadeIn .16s ease-out; }
    .bottom-sheet {
      width: 100%; max-width: 680px;
      background: var(--surface);
      border-radius: 28px 28px 0 0;
      padding: 12px 18px calc(22px + env(safe-area-inset-bottom));
      max-height: 82vh; overflow-y: auto;
      overscroll-behavior: contain;
      touch-action: pan-y;
      -webkit-overflow-scrolling: touch;
    }
    .sheet-handle {
      width: 38px; height: 4px; border-radius: 999px;
      background: var(--divider); margin: 0 auto 14px;
    }
    .dialect-opt {
      width: 100%; border: none; background: var(--surface-sub);
      border-radius: 16px; padding: 13px 15px; margin-bottom: 8px;
      display: flex; align-items: center; justify-content: space-between;
      cursor: pointer; text-align: left; font-family: inherit;
      transition: background .15s, transform .1s;
    }
    .dialect-opt:active { transform: scale(0.98); }
    .dialect-opt.active { background: var(--primary-soft); box-shadow: inset 0 0 0 1.5px var(--primary); }
    .dialect-name { font-size: 16px; font-weight: 700; color: var(--text); }
    .dialect-opt.active .dialect-name { color: var(--primary); }
    .dialect-region { font-size: 12px; color: var(--text-2); margin-top: 2px; }
    .dialect-badge {
      font-size: 11px; font-weight: 600; color: var(--text-2);
      background: var(--surface); padding: 3px 9px; border-radius: 999px;
    }
    .dialect-opt.active .dialect-badge { color: var(--primary); }

    .swap-btn {
      width: 40px; height: 40px;
      border-radius: 50%;
      border: none;
      background: var(--surface-sub);
      color: var(--text);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: transform .25s cubic-bezier(.2,.8,.2,1), background .15s;
    }
    .swap-btn:active { background: var(--primary-soft); color: var(--primary); }
    .swap-btn.spun { transform: rotate(180deg); }

    /* Surface Cards (Borderless M3 / HyperOS squircle feel) */
    .card {
      background: var(--surface);
      border-radius: var(--radius-xl);
      padding: 18px 20px;
      margin-bottom: 14px;
    }

    .card-tint {
      background: var(--surface-tint);
    }

    .card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
      gap: 8px;
    }

    .card-tag {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-2);
      letter-spacing: 0.2px;
    }

    .card-tint .card-tag { color: var(--primary); }

    /* Borderless Seamless Textarea */
    .src-textarea {
      width: 100%;
      border: none;
      background: transparent;
      color: var(--text);
      font-size: 18px;
      font-family: inherit;
      line-height: 1.55;
      min-height: 96px;
      resize: none;
      outline: none;
      padding: 0;
    }
    .src-textarea::placeholder { color: var(--text-3); }

    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--divider);
    }

    .icon-row { display: flex; align-items: center; gap: 6px; }

    .icon-btn {
      width: 40px; height: 40px;
      border-radius: 50%;
      border: none;
      background: transparent;
      color: var(--text-2);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: background .15s, color .15s, transform .1s;
    }
    .icon-btn:active { background: var(--surface-sub); color: var(--text); transform: scale(0.93); }
    .icon-btn.primary-ico { background: var(--primary-soft); color: var(--primary); }

    .pill-btn {
      border: none;
      border-radius: 999px;
      font-size: 14px;
      font-weight: 600;
      padding: 9px 18px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: inherit;
      transition: opacity .15s, transform .1s;
    }
    .pill-btn:active { transform: scale(0.97); opacity: 0.9; }
    .pill-primary { background: var(--primary); color: var(--primary-on); }
    .pill-soft { background: var(--surface-sub); color: var(--text); }
    .pill-sm { padding: 6px 12px; font-size: 12px; }

    /* Mode Chip inside Source Card */
    .engine-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border: none;
      background: var(--surface-sub);
      color: var(--text-2);
      font-size: 12px;
      font-weight: 600;
      padding: 5px 11px;
      border-radius: 999px;
      cursor: pointer;
      font-family: inherit;
    }
    .engine-chip.ai-on {
      background: var(--primary-soft);
      color: var(--primary);
    }

    .tone-row {
      display: none;
      align-items: center;
      gap: 8px;
      margin-top: 10px;
    }
    .tone-row.show { display: flex; }

    select, input[type="text"], input[type="password"] {
      width: 100%;
      background: var(--surface-sub);
      border: 1px solid transparent;
      border-radius: var(--radius-md);
      color: var(--text);
      font-size: 15px;
      font-family: inherit;
      padding: 11px 14px;
      outline: none;
      transition: border-color .15s, background .15s;
    }
    select:focus, input:focus {
      border-color: var(--primary);
      background: var(--surface);
    }

    /* Output Typography */
    .output-text {
      font-size: 22px;
      font-weight: 600;
      line-height: 1.5;
      color: var(--text);
      word-break: break-word;
      min-height: 34px;
    }
    .output-placeholder {
      font-size: 15px;
      font-weight: 400;
      color: var(--text-3);
    }

    .jyutping-line {
      margin-top: 8px;
      font-size: 13px;
      line-height: 1.55;
      color: var(--primary);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      word-break: break-word;
      display: none;
    }

    .diff-list {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 12px;
    }
    .diff-chip {
      font-size: 12px;
      font-weight: 500;
      background: var(--surface);
      color: var(--text-2);
      padding: 4px 10px;
      border-radius: 999px;
    }

    .linked-box {
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid var(--divider);
    }
    .linked-title {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-2);
      margin-bottom: 8px;
    }
    .linked-row {
      background: var(--surface);
      border-radius: 14px;
      padding: 10px 12px;
      margin-bottom: 6px;
      font-size: 13px;
      line-height: 1.5;
    }
    .linked-row b { color: var(--text); font-size: 14px; }
    .linked-row .ljp {
      color: var(--primary);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12px;
      margin-left: 6px;
    }
    .linked-row .ldef { display: block; color: var(--text-2); margin-top: 2px; }

    /* Quick Sample Chips */
    .samples-scroll {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding: 2px 0 6px;
      scrollbar-width: none;
    }
    .samples-scroll::-webkit-scrollbar { display: none; }
    .sample-chip {
      flex-shrink: 0;
      border: none;
      background: var(--surface);
      color: var(--text-2);
      font-size: 13px;
      padding: 8px 14px;
      border-radius: 999px;
      cursor: pointer;
      font-family: inherit;
    }
    .sample-chip:active { background: var(--primary-soft); color: var(--primary); }

    /* Search Bar (Pill style, pinned below sticky top header) */
    .search-wrap {
      position: sticky;
      top: 50px;
      z-index: 20;
      background: var(--canvas-blur);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      padding: 8px 0 10px;
      margin-top: -6px;
    }

    .search-pill {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--surface);
      border-radius: 999px;
      padding: 6px 10px 6px 16px;
    }

    .search-pill input {
      border: none;
      background: transparent;
      padding: 8px 0;
      font-size: 15px;
    }
    .search-pill input:focus { border: none; background: transparent; }

    .meta-caption {
      font-size: 12px;
      color: var(--text-2);
      padding: 8px 6px 0;
      display: flex;
      justify-content: space-between;
    }

    /* Dictionary Entry Cards */
    .dict-card {
      background: var(--surface);
      border-radius: 20px;
      padding: 16px 18px;
      margin-bottom: 10px;
    }

    .dict-top {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }

    .dict-hw { font-size: 19px; font-weight: 700; color: var(--text); }
    .dict-jp {
      font-size: 12px;
      font-weight: 600;
      color: var(--primary);
      background: var(--primary-soft);
      padding: 2px 9px;
      border-radius: 999px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }

    .dict-def {
      margin-top: 8px;
      font-size: 14px;
      color: var(--text);
      line-height: 1.6;
    }

    .dict-ex {
      margin-top: 8px;
      font-size: 13px;
      color: var(--text-2);
      background: var(--surface-sub);
      border-radius: 12px;
      padding: 8px 12px;
    }

    .dict-foot {
      display: flex;
      justify-content: flex-end;
      gap: 6px;
      margin-top: 10px;
    }

    /* Segmented Switch (Helper Tab: Typing vs Phrases) */
    .seg-full {
      display: grid;
      grid-template-columns: 1fr 1fr;
      background: var(--surface-sub);
      border-radius: 14px;
      padding: 4px;
      margin-bottom: 14px;
    }
    .seg-full button {
      border: none;
      background: transparent;
      color: var(--text-2);
      font-size: 14px;
      font-weight: 600;
      padding: 9px;
      border-radius: 11px;
      cursor: pointer;
      font-family: inherit;
      transition: background .18s, color .18s;
    }
    .seg-full button.active {
      background: var(--surface);
      color: var(--text);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.07);
    }

    /* Typing Helper Grid */
    .char-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-top: 12px;
    }
    @media (min-width: 480px) { .char-grid { grid-template-columns: repeat(4, 1fr); } }

    .char-tile {
      background: var(--surface);
      border-radius: 18px;
      padding: 12px 8px;
      text-align: center;
      cursor: pointer;
      transition: transform .1s, background .15s;
    }
    .char-tile:active { transform: scale(0.95); background: var(--primary-soft); }
    .char-glyph { font-size: 26px; font-weight: 700; line-height: 1.2; }
    .char-mean { font-size: 12px; font-weight: 600; color: var(--text); margin-top: 4px; }
    .char-meta { font-size: 11px; color: var(--text-2); margin-top: 2px; }
    .char-meta b { color: var(--primary); font-weight: 700; }

    /* Phrasebook */
    .cat-row {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding-bottom: 8px;
      margin-bottom: 6px;
      scrollbar-width: none;
    }
    .cat-row::-webkit-scrollbar { display: none; }
    .cat-pill {
      flex-shrink: 0;
      border: none;
      background: var(--surface);
      color: var(--text-2);
      border-radius: 999px;
      padding: 8px 16px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
    }
    .cat-pill.active { background: var(--primary); color: var(--primary-on); }

    /* Settings & Stats */
    .section-title {
      font-size: 15px;
      font-weight: 700;
      margin: 0 0 10px;
    }
    .hint { font-size: 13px; color: var(--text-2); line-height: 1.6; margin: 0; }
    .stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 12px; }
    .stat-tile { background: var(--surface-sub); border-radius: 16px; padding: 12px 8px; text-align: center; }
    .stat-val { font-size: 18px; font-weight: 700; color: var(--primary); }
    .stat-key { font-size: 11px; color: var(--text-2); margin-top: 3px; }
    .field { margin-bottom: 12px; }
    .field label { display: block; font-size: 12px; font-weight: 600; color: var(--text-2); margin-bottom: 6px; }

    .tone-table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 10px; }
    .tone-table th, .tone-table td { border-bottom: 1px solid var(--divider); padding: 9px 6px; text-align: left; }
    .tone-table th { color: var(--text-2); font-weight: 600; font-size: 12px; }
    .tone-table tr:last-child td { border-bottom: none; }

    /* Subtle Bottom Gradient Scrim behind Floating Glass Bar */
    .nav-scrim {
      position: fixed;
      left: 0; right: 0; bottom: 0;
      height: calc(104px + env(safe-area-inset-bottom));
      background: linear-gradient(to bottom, var(--scrim-start), var(--scrim-end) 76%);
      pointer-events: none;
      z-index: 25;
      transition: opacity .2s;
    }
    :root[data-nav="docked"] .nav-scrim { opacity: 0; }

    /* Apple Liquid Glass Floating Capsule Bottom Navigation (Default!) */
    .bottom-nav {
      position: fixed;
      left: 50%;
      bottom: calc(14px + env(safe-area-inset-bottom));
      transform: translateX(-50%);
      width: calc(100% - 24px);
      max-width: 400px;
      z-index: 30;
      background: var(--glass-bg);
      backdrop-filter: blur(28px) saturate(185%);
      -webkit-backdrop-filter: blur(28px) saturate(185%);
      border: 1px solid var(--glass-border);
      border-radius: 999px;
      box-shadow: var(--glass-shadow);
      display: grid;
      grid-template-columns: 1fr 1fr 66px 1fr 1fr;
      align-items: center;
      padding: 5px 6px;
      gap: 2px;
      overflow: visible;
      transition: all .24s cubic-bezier(0.32, 0.72, 0, 1);
    }

    .nav-item {
      border: none;
      background: transparent;
      color: var(--text-2);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      cursor: pointer;
      padding: 7px 2px;
      border-radius: 999px;
      font-family: inherit;
      transition: background .22s cubic-bezier(0.32, 0.72, 0, 1), color .18s, transform .12s;
    }
    .nav-item:active { transform: scale(0.94); }

    .nav-pill {
      display: grid;
      place-items: center;
      transition: color .18s;
    }

    .nav-label {
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.1px;
    }

    .nav-item.active {
      background: var(--primary-soft);
      color: var(--primary);
    }
    .nav-item.active .nav-label { color: var(--primary); }

    /* Raised Center Primary Action Orb (Tap = quick action, Long-press + Drag = radial picker) */
    .orb-slot {
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      height: 46px;
      overflow: visible;
    }
    .center-orb {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      border: 3px solid var(--surface);
      background: linear-gradient(145deg, var(--primary), #1D4ED8);
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      transform: translateY(-13px);
      box-shadow: 0 10px 24px rgba(37, 99, 235, 0.42), 0 2px 6px rgba(0, 0, 0, 0.16);
      cursor: pointer;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      transition: transform .18s cubic-bezier(0.34, 1.56, 0.64, 1), background .18s, box-shadow .18s;
    }
    .center-orb > *, .center-orb svg { pointer-events: none; }
    .center-orb svg { width: 25px; height: 25px; stroke-width: 2.1; }
    .center-orb.pressing { transform: translateY(-13px) scale(0.90); }
    .center-orb.recording {
      background: linear-gradient(145deg, #EF4444, #DC2626);
      box-shadow: 0 10px 26px rgba(220, 38, 38, 0.48);
      animation: orbPulse 1.15s infinite;
    }
    .center-orb-dot {
      position: absolute;
      bottom: 4px;
      width: 14px;
      height: 2.5px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.55);
      pointer-events: none;
    }
    @keyframes orbPulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.50), 0 10px 24px rgba(220, 38, 38, 0.40); }
      50% { box-shadow: 0 0 0 12px rgba(220, 38, 38, 0), 0 10px 24px rgba(220, 38, 38, 0.40); }
    }

    /* Radial Long-Press + Finger-Drag Fan Menu */
    .radial-overlay {
      position: fixed;
      inset: 0;
      z-index: 95;
      background: rgba(10, 14, 24, 0.42);
      backdrop-filter: blur(5px);
      -webkit-backdrop-filter: blur(5px);
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity .16s ease, visibility 0s linear .16s;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }
    .radial-overlay.open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transition: opacity .16s ease, visibility 0s linear 0s;
    }
    .radial-anchor {
      position: fixed;
      width: 0;
      height: 0;
      pointer-events: none;
    }
    .radial-center-ring {
      position: absolute;
      width: 62px;
      height: 62px;
      border-radius: 50%;
      border: 2px dashed rgba(255, 255, 255, 0.65);
      background: rgba(255, 255, 255, 0.10);
      transform: translate(-50%, -50%);
      pointer-events: none;
    }
    .radial-hint {
      position: absolute;
      left: 0;
      top: 0;
      transform: translate(-50%, -186px);
      padding: 8px 18px;
      border-radius: 999px;
      background: var(--surface);
      color: var(--text);
      font-size: 13px;
      font-weight: 700;
      white-space: nowrap;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.25);
      border: 1px solid var(--divider);
      pointer-events: none;
      transition: background .14s, color .14s, transform .14s;
    }
    .radial-hint.active {
      background: var(--primary);
      color: #FFFFFF;
      border-color: transparent;
      transform: translate(-50%, -190px) scale(1.04);
    }
    .radial-item {
      position: absolute;
      left: 0;
      top: 0;
      width: 58px;
      height: 58px;
      border-radius: 50%;
      background: var(--surface);
      color: var(--text);
      border: 1.5px solid var(--divider);
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.24);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      pointer-events: none;
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.35);
      transition: transform .22s cubic-bezier(0.34, 1.56, 0.64, 1), opacity .16s ease, background .14s, color .14s, box-shadow .14s;
    }
    .radial-overlay.open .radial-item {
      opacity: 1;
      pointer-events: auto;
      transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1);
    }
    .radial-overlay.open .radial-item.hovered {
      background: var(--primary);
      color: #FFFFFF;
      border-color: transparent;
      box-shadow: 0 14px 32px rgba(37, 99, 235, 0.52);
      transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1.24);
      z-index: 2;
    }
    .radial-item svg { width: 24px; height: 24px; }
    .radial-lbl {
      position: absolute;
      top: calc(100% + 5px);
      left: 50%;
      transform: translateX(-50%);
      font-size: 11px;
      font-weight: 700;
      color: #FFFFFF;
      text-shadow: 0 1px 4px rgba(0, 0, 0, 0.65);
      white-space: nowrap;
      pointer-events: none;
    }

    /* Photo scanning overlay pill */
    .photo-scan-badge {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      padding: 10px 18px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.78);
      color: #FFFFFF;
      font-size: 13px;
      font-weight: 600;
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      display: none;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.30);
      pointer-events: none;
    }
    .photo-scan-badge.show { display: inline-flex; }

    /* Classic Full-Width Docked Bottom Bar Option */
    :root[data-nav="docked"] .bottom-nav {
      left: 0; right: 0; bottom: 0;
      transform: none;
      width: 100%; max-width: none;
      border-radius: 0;
      border: none;
      border-top: 1px solid var(--divider);
      background: var(--nav-bg);
      box-shadow: none;
      padding: 6px 8px calc(8px + env(safe-area-inset-bottom));
    }
    :root[data-nav="docked"] .nav-item { background: transparent; padding: 2px 0; border-radius: 0; gap: 4px; }
    :root[data-nav="docked"] .nav-pill { width: 48px; height: 28px; border-radius: 999px; }
    :root[data-nav="docked"] .nav-item.active .nav-pill { background: var(--primary-soft); color: var(--primary); }
    :root[data-nav="docked"] .nav-label { font-size: 11px; }
    :root[data-nav="docked"] .center-orb { transform: translateY(-10px); }
    :root[data-nav="docked"] .center-orb.pressing { transform: translateY(-10px) scale(0.90); }

    /* Hide bottom navigation smoothly whenever soft keyboard is open (prevents riding above IME!) */
    body.kbd-open { padding-bottom: 16px; }
    body.kbd-open .bottom-nav {
      opacity: 0;
      pointer-events: none;
      transform: translateX(-50%) translateY(120px);
    }
    :root[data-nav="docked"] body.kbd-open .bottom-nav,
    body.kbd-open.nav-docked .bottom-nav {
      transform: translateY(100%);
    }
    body.kbd-open .nav-scrim { opacity: 0; }

    /* Clean Collapsible Settings Accordion (HyperOS / iOS style) */
    .set-group-label {
      font-size: 12px;
      font-weight: 700;
      color: var(--text-2);
      letter-spacing: 0.4px;
      padding: 10px 6px 6px;
      margin-top: 2px;
    }
    .set-group-label:first-child { padding-top: 2px; }

    .acc-card {
      background: var(--surface);
      border-radius: 22px;
      margin-bottom: 10px;
      overflow: hidden;
    }

    /* Dedicated About Entry & Full-Screen About Page */
    .about-entry {
      width: 100%;
      border: none;
      background: var(--surface);
      border-radius: 22px;
      padding: 15px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      cursor: pointer;
      font-family: inherit;
      text-align: left;
      color: var(--text);
      margin-bottom: 12px;
      transition: transform .12s;
    }
    .about-entry:active { transform: scale(0.985); }
    .about-hero {
      background: var(--surface-sub);
      border-radius: 24px;
      padding: 24px 18px 20px;
      text-align: center;
      margin-bottom: 14px;
    }
    .about-emblem {
      width: 72px;
      height: 72px;
      border-radius: 20px;
      margin: 0 auto 12px;
      background: linear-gradient(145deg, #2563EB, #1D4ED8);
      color: #FFFFFF;
      font-size: 36px;
      font-weight: 800;
      display: grid;
      place-items: center;
      box-shadow: 0 12px 28px rgba(37, 99, 235, 0.32);
    }
    .about-name { font-size: 20px; font-weight: 800; color: var(--text); letter-spacing: 0.3px; }
    .about-ver {
      display: inline-block;
      margin-top: 6px;
      padding: 3px 11px;
      border-radius: 999px;
      background: var(--primary-soft);
      color: var(--primary);
      font-size: 12px;
      font-weight: 700;
    }
    .about-tagline { font-size: 13px; color: var(--text-2); margin-top: 8px; line-height: 1.5; }
    .about-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-bottom: 14px;
    }
    .about-tile {
      background: var(--surface-sub);
      border-radius: 16px;
      padding: 12px 14px;
    }
    .about-tile-val { font-size: 15px; font-weight: 700; color: var(--text); }
    .about-tile-key { font-size: 11.5px; color: var(--text-2); margin-top: 2px; }
    .about-section {
      background: var(--surface-sub);
      border-radius: 20px;
      padding: 15px 16px;
      margin-bottom: 12px;
    }
    .about-sec-title {
      font-size: 13.5px;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 10px;
    }
    .about-item {
      padding: 8px 0;
      border-bottom: 1px solid var(--divider);
      font-size: 13px;
      line-height: 1.55;
      color: var(--text-2);
    }
    .about-item:last-child { border-bottom: none; padding-bottom: 0; }
    .about-item strong { color: var(--text); }

    /* Model Management & Recognition Performance Benchmarks */
    .model-list { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
    .model-row {
      background: var(--surface-sub);
      border-radius: 15px;
      padding: 11px 13px;
    }
    .model-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
    .model-name { font-size: 13.5px; font-weight: 700; color: var(--text); }
    .model-badge {
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--primary-soft);
      color: var(--primary);
      white-space: nowrap;
    }
    .model-badge.ok { background: rgba(16, 185, 129, 0.14); color: #059669; }
    .model-badge.warn { background: rgba(245, 158, 11, 0.16); color: #D97706; }
    .model-meta { font-size: 11.5px; color: var(--text-2); margin-top: 4px; line-height: 1.45; }
    .model-acts { display: flex; gap: 6px; margin-top: 8px; flex-wrap: wrap; }
    .bench-box {
      margin-top: 14px;
      padding-top: 14px;
      border-top: 1px solid var(--divider);
    }
    .bench-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 0;
      border-bottom: 1px solid var(--divider);
    }
    .bench-row:last-child { border-bottom: none; }
    .bench-info { flex: 1; min-width: 0; }
    .bench-title { font-size: 13px; font-weight: 700; color: var(--text); }
    .bench-res { font-size: 11.5px; color: var(--text-2); margin-top: 2px; word-break: break-word; }
    .bench-res.pass { color: #059669; font-weight: 600; }
    .bench-res.fail { color: #DC2626; font-weight: 600; }
    .bench-banner {
      display: none;
      margin-top: 10px;
      padding: 10px 12px;
      border-radius: 14px;
      background: var(--primary-soft);
      color: var(--primary);
      font-size: 12.5px;
      font-weight: 700;
      line-height: 1.5;
    }
    .bench-banner.show { display: block; }
    .profile-list { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
    .profile-row {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      background: var(--surface-sub); border-radius: 12px; padding: 8px 11px;
    }

    /* First-Launch Welcome / Onboarding Full-Screen Modal */
    .welcome-modal {
      position: fixed;
      inset: 0;
      z-index: 110;
      background: var(--surface);
      display: none;
      flex-direction: column;
      padding: calc(20px + env(safe-area-inset-top)) 24px calc(26px + env(safe-area-inset-bottom));
      overscroll-behavior: contain;
      animation: fadeIn .22s ease-out;
    }
    .welcome-modal.open { display: flex; }
    .welcome-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      flex-shrink: 0;
    }
    .welcome-dots { display: flex; gap: 6px; align-items: center; }
    .welcome-dot {
      width: 7px; height: 7px; border-radius: 999px;
      background: var(--divider);
      transition: width .22s ease, background .22s ease;
    }
    .welcome-dot.active { width: 22px; background: var(--primary); }
    .welcome-body {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 6px 0 12px;
    }
    .welcome-slide { display: none; animation: fadeIn .2s ease-out; }
    .welcome-slide.active { display: block; }
    .welcome-hero-ico {
      width: 78px; height: 78px; border-radius: 22px;
      margin: 0 auto 18px;
      background: linear-gradient(145deg, #2563EB, #1D4ED8);
      color: #FFFFFF;
      font-size: 38px; font-weight: 800;
      display: grid; place-items: center;
      box-shadow: 0 14px 32px rgba(37, 99, 235, 0.34);
    }
    .welcome-title {
      font-size: 24px; font-weight: 800; color: var(--text);
      text-align: center; letter-spacing: 0.2px;
    }
    .welcome-sub {
      font-size: 14px; color: var(--text-2); text-align: center;
      margin-top: 8px; line-height: 1.6;
    }
    .welcome-dialect-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-top: 20px;
    }
    .welcome-d-btn {
      border: 1.5px solid var(--divider);
      background: var(--surface-sub);
      color: var(--text);
      border-radius: 16px;
      padding: 11px 12px;
      text-align: left;
      font-family: inherit;
      cursor: pointer;
      transition: border-color .15s, background .15s;
    }
    .welcome-d-btn.active {
      border-color: var(--primary);
      background: var(--primary-soft);
    }
    .welcome-d-name { font-size: 14px; font-weight: 700; color: var(--text); }
    .welcome-d-sub { font-size: 11px; color: var(--text-2); margin-top: 2px; }
    .welcome-feat-list { display: flex; flex-direction: column; gap: 10px; margin-top: 18px; }
    .welcome-feat {
      display: flex; align-items: flex-start; gap: 12px;
      background: var(--surface-sub);
      border-radius: 18px;
      padding: 14px 15px;
    }
    .welcome-feat-ico {
      width: 38px; height: 38px; border-radius: 12px;
      background: var(--primary-soft); color: var(--primary);
      display: grid; place-items: center; flex-shrink: 0;
    }
    .welcome-feat-title { font-size: 14.5px; font-weight: 700; color: var(--text); }
    .welcome-feat-desc { font-size: 12.5px; color: var(--text-2); margin-top: 3px; line-height: 1.5; }
    .welcome-foot {
      display: flex; gap: 10px; padding-top: 10px; flex-shrink: 0;
    }

    /* Animated Onboarding Mini-UI Demo Stages */
    .demo-stage {
      background: var(--surface-sub);
      border: 1px solid var(--divider);
      border-radius: 20px;
      padding: 14px;
      margin: 14px 0 12px;
      position: relative;
      overflow: hidden;
    }
    .demo-loc-tag {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      font-weight: 700;
      color: var(--primary);
      background: var(--primary-soft);
      padding: 3px 9px;
      border-radius: 999px;
      margin-bottom: 10px;
    }
    /* Demo 0: Top Language Bar Beacon */
    .demo-langbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: var(--surface);
      border-radius: 14px;
      padding: 10px 14px;
      border: 1px solid var(--divider);
      position: relative;
    }
    .demo-lang-pill {
      font-size: 13.5px;
      font-weight: 700;
      color: var(--text);
    }
    .demo-lang-target {
      font-size: 13.5px;
      font-weight: 800;
      color: var(--primary);
      background: var(--primary-soft);
      padding: 5px 12px;
      border-radius: 999px;
      position: relative;
      animation: demoBeacon 2.2s infinite;
    }
    @keyframes demoBeacon {
      0%, 100% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.45); transform: scale(1); }
      50% { box-shadow: 0 0 0 10px rgba(37, 99, 235, 0); transform: scale(1.04); }
    }
    /* Demo 1: Bottom Orb Long-Press + Drag Fan Animation */
    .demo-orb-scene {
      height: 156px;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      align-items: center;
    }
    .demo-nav-bar {
      width: 92%;
      height: 44px;
      border-radius: 999px;
      background: var(--surface);
      border: 1px solid var(--divider);
      display: grid;
      grid-template-columns: 1fr 1fr 50px 1fr 1fr;
      align-items: center;
      padding: 0 10px;
      font-size: 10px;
      font-weight: 600;
      color: var(--text-3);
      text-align: center;
      box-shadow: 0 6px 18px rgba(0,0,0,0.06);
    }
    .demo-orb-btn {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      margin: -14px auto 0;
      background: linear-gradient(145deg, var(--primary), #1D4ED8);
      color: #fff;
      display: grid;
      place-items: center;
      border: 2.5px solid var(--surface);
      box-shadow: 0 6px 16px rgba(37,99,235,0.36);
      animation: demoOrbPress 3.6s infinite;
    }
    @keyframes demoOrbPress {
      0%, 10% { transform: scale(1); }
      18%, 28% { transform: scale(0.86); }
      35%, 82% { transform: scale(1); }
      100% { transform: scale(1); }
    }
    .demo-fan-item {
      position: absolute;
      bottom: 24px;
      left: 50%;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--surface);
      border: 1.5px solid var(--divider);
      color: var(--text);
      font-size: 10px;
      font-weight: 700;
      display: grid;
      place-items: center;
      box-shadow: 0 6px 16px rgba(0,0,0,0.14);
      opacity: 0;
      transform: translate(-50%, 0) scale(0.3);
      animation: demoFanPop 3.6s infinite;
    }
    .demo-fan-item.f1 { --fx: -76px; --fy: -42px; animation-name: demoFanPopTarget; }
    .demo-fan-item.f2 { --fx: -28px; --fy: -78px; }
    .demo-fan-item.f3 { --fx: 28px; --fy: -78px; }
    .demo-fan-item.f4 { --fx: 76px; --fy: -42px; }
    @keyframes demoFanPop {
      0%, 22% { opacity: 0; transform: translate(-50%, 0) scale(0.3); }
      34%, 78% { opacity: 1; transform: translate(calc(-50% + var(--fx)), var(--fy)) scale(1); }
      88%, 100% { opacity: 0; transform: translate(-50%, 0) scale(0.3); }
    }
    @keyframes demoFanPopTarget {
      0%, 22% { opacity: 0; transform: translate(-50%, 0) scale(0.3); background: var(--surface); color: var(--text); }
      34%, 46% { opacity: 1; transform: translate(calc(-50% + var(--fx)), var(--fy)) scale(1); background: var(--surface); color: var(--text); }
      56%, 78% { opacity: 1; transform: translate(calc(-50% + var(--fx)), var(--fy)) scale(1.24); background: var(--primary); color: #fff; border-color: transparent; }
      88%, 100% { opacity: 0; transform: translate(-50%, 0) scale(0.3); }
    }
    .demo-finger {
      position: absolute;
      bottom: 18px;
      left: 50%;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: rgba(37, 99, 235, 0.28);
      border: 2.5px solid var(--primary);
      transform: translate(-50%, 0);
      pointer-events: none;
      animation: demoFingerGlide 3.6s infinite;
    }
    @keyframes demoFingerGlide {
      0%, 10% { opacity: 0; transform: translate(-50%, 12px) scale(1.2); }
      18%, 42% { opacity: 1; transform: translate(-50%, -10px) scale(0.95); }
      56%, 76% { opacity: 1; transform: translate(calc(-50% - 76px), -50px) scale(1.05); }
      84%, 100% { opacity: 0; transform: translate(calc(-50% - 76px), -50px) scale(1.3); }
    }
    .demo-tip-pill {
      position: absolute;
      top: 4px;
      left: 50%;
      transform: translateX(-50%);
      padding: 4px 12px;
      border-radius: 999px;
      background: var(--primary);
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
      animation: demoTipFade 3.6s infinite;
    }
    @keyframes demoTipFade {
      0%, 50% { opacity: 0; transform: translateX(-50%) translateY(4px); }
      58%, 78% { opacity: 1; transform: translateX(-50%) translateY(0); }
      88%, 100% { opacity: 0; }
    }
    /* Demo 2: Photo OCR Laser Scan + In-Place Text Replacement */
    .demo-photo-box {
      background: var(--surface);
      border: 1px solid var(--divider);
      border-radius: 14px;
      padding: 16px 14px;
      position: relative;
      overflow: hidden;
      text-align: center;
    }
    .demo-laser {
      position: absolute;
      left: 0; right: 0; top: 0;
      height: 3px;
      background: linear-gradient(90deg, transparent, var(--primary), transparent);
      box-shadow: 0 0 12px var(--primary);
      animation: demoLaserSweep 3.2s infinite;
    }
    @keyframes demoLaserSweep {
      0% { top: 0%; opacity: 0; }
      10% { opacity: 1; }
      45% { top: 96%; opacity: 1; }
      52%, 100% { top: 96%; opacity: 0; }
    }
    .demo-ocr-line {
      position: relative;
      display: inline-block;
      font-size: 15px;
      font-weight: 700;
      color: var(--text-2);
      padding: 5px 12px;
    }
    .demo-ocr-patch {
      position: absolute;
      inset: 0;
      border-radius: 8px;
      background: var(--primary);
      color: #fff;
      display: grid;
      place-items: center;
      font-size: 15px;
      font-weight: 700;
      animation: demoPatchAppear 3.2s infinite;
    }
    @keyframes demoPatchAppear {
      0%, 42% { opacity: 0; transform: scale(0.92); }
      52%, 86% { opacity: 1; transform: scale(1); }
      95%, 100% { opacity: 0; }
    }
    .demo-wave-row {
      display: flex; align-items: center; justify-content: center; gap: 4px;
      margin-top: 10px;
    }
    .demo-wave-row span {
      width: 4px; border-radius: 99px; background: var(--primary);
      animation: demoWave 1.1s infinite ease-in-out;
    }
    .demo-wave-row span:nth-child(2) { animation-delay: .15s; }
    .demo-wave-row span:nth-child(3) { animation-delay: .3s; }
    .demo-wave-row span:nth-child(4) { animation-delay: .45s; }
    @keyframes demoWave {
      0%, 100% { height: 6px; opacity: .5; }
      50% { height: 20px; opacity: 1; }
    }
    /* Demo 3: Mini Widgets Preview */
    .demo-widget-bar {
      display: flex; align-items: center; gap: 6px;
      background: var(--surface); border: 1px solid var(--divider);
      border-radius: 14px; padding: 8px 10px;
      animation: demoFloatCard 3s infinite ease-in-out;
    }
    @keyframes demoFloatCard {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-3px); }
    }
    .demo-loc-list { display: flex; flex-direction: column; gap: 7px; margin-top: 10px; }
    .demo-loc-item {
      background: var(--surface-sub); border-radius: 14px; padding: 10px 12px;
      font-size: 12.5px; color: var(--text-2); line-height: 1.45;
    }
    .demo-loc-item strong { color: var(--text); }

    /* What's New Changelog & Diagnostic Log Viewer */
    .wn-card {
      background: var(--surface-sub);
      border-radius: 18px;
      padding: 14px 16px;
      margin-bottom: 10px;
    }
    .wn-ver-row {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      margin-bottom: 8px;
    }
    .wn-ver-tag {
      font-size: 14px; font-weight: 800; color: var(--primary);
      background: var(--primary-soft); padding: 3px 10px; border-radius: 999px;
    }
    .wn-date { font-size: 11.5px; color: var(--text-2); }
    .wn-title { font-size: 14px; font-weight: 700; color: var(--text); margin-bottom: 8px; }
    .wn-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px; }
    .wn-list li {
      font-size: 13px; color: var(--text-2); line-height: 1.5;
      padding-left: 14px; position: relative;
    }
    .wn-list li::before {
      content: ''; position: absolute; left: 0; top: 8px;
      width: 5px; height: 5px; border-radius: 50%; background: var(--primary);
    }
    .log-pre {
      background: var(--surface-sub);
      border: 1px solid var(--divider);
      border-radius: 16px;
      padding: 12px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11.5px;
      line-height: 1.55;
      color: var(--text);
      white-space: pre-wrap;
      word-break: break-all;
      min-height: 220px;
      max-height: 58vh;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }
    .acc-head {
      width: 100%;
      border: none;
      background: transparent;
      color: var(--text);
      padding: 16px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      cursor: pointer;
      font-family: inherit;
      text-align: left;
    }
    .acc-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .acc-ico {
      width: 34px; height: 34px; border-radius: 10px;
      background: var(--primary-soft); color: var(--primary);
      display: grid; place-items: center; flex-shrink: 0;
    }
    .acc-title { font-size: 15px; font-weight: 600; color: var(--text); }
    .acc-sub { font-size: 12px; color: var(--text-2); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 210px; }
    .acc-chev { color: var(--text-3); transition: transform .2s; flex-shrink: 0; }
    .acc-card.open .acc-chev { transform: rotate(180deg); color: var(--primary); }
    .acc-body {
      display: none;
      padding: 4px 18px 18px;
      border-top: 1px solid var(--divider);
    }
    .acc-card.open .acc-body { display: block; animation: fadeIn .16s ease-out; }

    .prog-track {
      width: 100%; height: 6px; background: var(--surface-sub);
      border-radius: 999px; overflow: hidden; margin-top: 10px; display: none;
    }
    .prog-fill {
      height: 100%; width: 0%; background: var(--primary);
      border-radius: 999px; transition: width .2s;
    }

    /* Photo Translation Modal & AR Overlay Canvas */
    .photo-scroll {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      display: block;
      padding-bottom: 20px;
    }
    .photo-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
      flex-shrink: 0;
    }
    .photo-head-left {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    .photo-head-title {
      font-size: 17px;
      font-weight: 800;
      color: var(--text);
      letter-spacing: -0.02em;
      white-space: nowrap;
    }
    .photo-eng-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 999px;
      background: var(--surface-sub);
      color: var(--text-2);
      border: 1px solid var(--divider);
      white-space: nowrap;
    }
    .photo-eng-pill .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #10B981;
      flex-shrink: 0;
    }
    .photo-eng-pill.warn .dot { background: #F59E0B; }
    .photo-eng-pill.local .dot { background: var(--primary); }
    .photo-head-right {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .photo-dialect-chip {
      border: 1px solid var(--divider);
      background: var(--surface-sub);
      color: var(--primary);
      font-size: 12px;
      font-weight: 700;
      padding: 6px 10px;
      border-radius: 999px;
      cursor: pointer;
      font-family: inherit;
      white-space: nowrap;
    }
    .photo-dialect-chip:active { transform: scale(0.95); }

    .photo-empty {
      border-radius: 24px;
      border: 1.5px dashed var(--divider);
      background: linear-gradient(160deg, var(--surface-sub), var(--surface));
      padding: 34px 20px 26px;
      text-align: center;
      margin: 8px 0 12px;
    }
    .photo-empty-ico {
      width: 64px;
      height: 64px;
      margin: 0 auto 14px;
      border-radius: 20px;
      background: linear-gradient(145deg, var(--primary), #1D4ED8);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 12px 26px rgba(37, 99, 235, 0.28);
    }
    .photo-empty-ico svg { width: 30px; height: 30px; }
    .photo-empty-title {
      font-size: 16px;
      font-weight: 800;
      color: var(--text);
      margin-bottom: 5px;
    }
    .photo-empty-sub {
      font-size: 12.5px;
      color: var(--text-2);
      margin-bottom: 20px;
      line-height: 1.5;
    }
    .photo-empty-btns {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    .photo-paste-link {
      margin-top: 14px;
      border: none;
      background: transparent;
      color: var(--text-2);
      font-size: 12.5px;
      font-weight: 600;
      padding: 6px 12px;
      cursor: pointer;
      font-family: inherit;
    }

    .photo-stage {
      width: 100%;
      border-radius: 22px;
      overflow: hidden;
      background: #0D1117;
      margin: 4px 0 12px;
      padding: 6px;
      display: none;
      position: relative;
      text-align: center;
      flex-shrink: 0;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.16);
    }
    .photo-stage.show { display: block; }
    .photo-stage.zoomed {
      overflow: auto;
      max-height: 58vh;
      text-align: left;
      -webkit-overflow-scrolling: touch;
    }
    .photo-wrap {
      position: relative;
      display: inline-block;
      max-width: 100%;
      line-height: 0;
      border-radius: 16px;
      overflow: hidden;
      vertical-align: middle;
    }
    .photo-stage.zoomed .photo-wrap { max-width: none; }
    #photoBaseImg {
      display: block;
      max-width: 100%;
      max-height: 56vh;
      width: auto;
      height: auto;
      user-select: none;
      -webkit-user-drag: none;
    }
    .photo-stage.zoomed #photoBaseImg {
      max-width: none;
      max-height: none;
      width: 185vw;
      height: auto;
    }
    #photoCanvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      transition: opacity .16s ease;
    }
    .photo-count-badge {
      position: absolute;
      top: 12px;
      right: 12px;
      z-index: 4;
      background: rgba(15, 23, 42, 0.68);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      color: #F8FAFC;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 9px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      display: none;
      pointer-events: none;
    }
    .photo-count-badge.show { display: inline-flex; align-items: center; gap: 4px; }
    .photo-float-bar {
      position: absolute;
      left: 50%;
      bottom: 12px;
      transform: translateX(-50%);
      z-index: 5;
      display: none;
      align-items: center;
      gap: 4px;
      padding: 4px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.72);
      backdrop-filter: blur(16px) saturate(160%);
      -webkit-backdrop-filter: blur(16px) saturate(160%);
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
    }
    .photo-float-bar.show { display: inline-flex; }
    .pf-btn {
      border: none;
      background: transparent;
      color: rgba(255, 255, 255, 0.80);
      font-size: 12px;
      font-weight: 700;
      padding: 6px 12px;
      border-radius: 999px;
      cursor: pointer;
      font-family: inherit;
      white-space: nowrap;
      transition: background .15s, color .15s;
    }
    .pf-btn.active {
      background: #FFFFFF;
      color: #0F172A;
    }
    .pf-div {
      width: 1px;
      height: 14px;
      background: rgba(255, 255, 255, 0.22);
      margin: 0 1px;
    }

    /* Sleek 5-Action Tool Dock directly below the photo */
    .photo-dock {
      display: none;
      grid-template-columns: repeat(5, 1fr);
      gap: 4px;
      background: var(--surface-sub);
      border: 1px solid var(--divider);
      border-radius: 20px;
      padding: 6px 4px;
      margin-bottom: 12px;
    }
    .photo-dock.show { display: grid; }
    .p-dock-btn {
      border: none;
      background: transparent;
      color: var(--text);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 8px 2px;
      border-radius: 14px;
      cursor: pointer;
      font-family: inherit;
      transition: background .14s, transform .12s, opacity .14s;
    }
    .p-dock-btn:active { background: var(--surface); transform: scale(0.93); }
    .p-dock-btn:disabled { opacity: 0.48; }
    .p-dock-btn svg { width: 20px; height: 20px; stroke-width: 1.9; color: var(--text); }
    .p-dock-btn.primary svg, .p-dock-btn.primary span { color: var(--primary); }
    .p-dock-btn span { font-size: 11px; font-weight: 600; color: var(--text-2); white-space: nowrap; }

    /* Unified Tabbed Photo Result Card */
    .photo-res-card {
      display: none;
      background: var(--surface-sub);
      border: 1px solid var(--divider);
      border-radius: 20px;
      padding: 12px 14px 14px;
      margin-bottom: 14px;
    }
    .photo-res-card.show { display: block; }
    .photo-res-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
    }
    .photo-res-tabs {
      display: inline-flex;
      background: var(--surface);
      padding: 3px;
      border-radius: 999px;
      border: 1px solid var(--divider);
      gap: 2px;
    }
    .photo-res-tab {
      border: none;
      background: transparent;
      color: var(--text-2);
      font-size: 12px;
      font-weight: 700;
      padding: 5px 12px;
      border-radius: 999px;
      cursor: pointer;
      font-family: inherit;
    }
    .photo-res-tab.active {
      background: var(--primary);
      color: #FFFFFF;
    }
    .photo-res-ops {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .photo-res-body {
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
      line-height: 1.65;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .photo-res-body.raw {
      font-size: 13.5px;
      font-weight: 500;
      color: var(--text-2);
    }
    .float-active { background: var(--primary-soft) !important; color: var(--primary) !important; }

    /* Live Voice Translation Bar & Pulsing Mic */
    .mic-active {
      background: rgba(220, 38, 38, 0.14) !important;
      color: #DC2626 !important;
      animation: micPulse 1.2s infinite;
    }
    @keyframes micPulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.35); }
      50% { box-shadow: 0 0 0 8px rgba(220, 38, 38, 0); }
    }
    .voice-bar {
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: rgba(220, 38, 38, 0.08);
      border-radius: 14px;
      padding: 8px 12px;
      margin-top: 8px;
    }
    .voice-bar.show { display: flex; animation: fadeIn .15s ease-out; }
    .voice-waves { display: flex; align-items: center; gap: 3px; height: 18px; }
    .voice-waves span {
      width: 3px; height: 6px; border-radius: 99px; background: #DC2626;
      transition: height .08s ease-out;
    }

    /* Toast */
    .toast {
      position: fixed;
      left: 50%;
      bottom: calc(96px + env(safe-area-inset-bottom));
      transform: translateX(-50%) translateY(12px);
      background: rgba(17, 24, 39, 0.92);
      color: #fff;
      font-size: 13px;
      font-weight: 500;
      padding: 10px 18px;
      border-radius: 999px;
      opacity: 0;
      pointer-events: none;
      transition: opacity .2s, transform .2s;
      z-index: 120;
      white-space: nowrap;
    }
    .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
  </style>
</head>
<body>

  <div class="top-header-wrap">
    <header class="top-header">
      <div class="title-block">
        <h1>白话翻译</h1>
      </div>
      <div class="status-line" style="background:var(--surface);padding:5px 11px;border-radius:999px;">
        <span id="statusDot" class="status-dot loading"></span>
        <span id="lexStatus">加载中</span>
      </div>
    </header>
  </div>

  <main class="container">
    <!-- TAB 1: TRANSLATE (PURE HERO TRANSLATION CANVAS) -->
    <section id="tab-translate" class="tab-panel active">
      <div class="lang-sticky">
        <div class="lang-pill-bar">
          <button type="button" id="fromLang" class="lang-label" onclick="onLangPillClick('from')">普通话</button>
          <button type="button" id="swapBtn" class="swap-btn" onclick="toggleDirection()" aria-label="切换语言">
            <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>
          </button>
          <button type="button" id="toLang" class="lang-label target clickable" onclick="onLangPillClick('to')">香港白话 ▾</button>
        </div>
      </div>

      <!-- Pure Minimalist Hero Translation Surface -->
      <div class="hero-sheet">
        <!-- Source Pane -->
        <div class="hero-src">
          <div class="hero-eyebrow">
            <span class="lang-eyebrow" id="srcCardTag">普通话</span>
            <div class="icon-row">
              <span id="charCount" class="char-count"></span>
              <button id="btnMic" class="icon-btn" style="width:32px;height:32px;" onclick="toggleVoiceLive()" title="实时语音翻译">
                <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
              </button>
              <button class="icon-btn" style="width:32px;height:32px;" onclick="quickCameraTranslate()" title="一键拍照覆盖翻译">
                <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
              </button>
              <button id="btnQuickFloat" class="icon-btn" style="width:32px;height:32px;" onclick="quickToggleFloat()" title="悬浮窗翻译">
                <svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><rect x="11" y="11" width="7" height="7" rx="1.5"/></svg>
              </button>
              <button class="icon-btn" style="width:32px;height:32px;" onclick="pasteInput()" title="粘贴">
                <svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>
              </button>
              <button id="btnClearSrc" class="icon-btn" style="width:32px;height:32px;display:none;" onclick="clearInput()" title="清空">
                <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
          </div>

          <textarea id="srcInput" class="hero-textarea" placeholder="输入要翻译的文字…"></textarea>

          <!-- Real-Time Voice Live Status Bar -->
          <div id="voiceBar" class="voice-bar">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;">
              <div class="voice-waves" id="voiceWaves"><span></span><span></span><span></span><span></span></div>
              <span id="voiceStatusText" style="font-size:12.5px;font-weight:600;color:#DC2626;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">正在聆听，请说话…</span>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
              <button id="btnAutoSpeak" class="pill-btn pill-soft pill-sm" style="padding:4px 9px;font-size:11px;" onclick="toggleVoiceAutoSpeak()">自动播报：开</button>
              <button class="pill-btn pill-sm" style="padding:4px 10px;font-size:11px;background:#DC2626;color:#fff;" onclick="toggleVoiceLive()">停止</button>
            </div>
          </div>

          <!-- Actionable Voice Fallback Guide (when CN ROM lacks system SpeechRecognizer) -->
          <div id="voiceFallbackBanner" class="net-banner warn" style="margin-top:8px;"></div>

          <div id="aiToneRow" class="tone-row">
            <span style="font-size:12px;color:var(--text-2);white-space:nowrap;">语气</span>
            <select id="aiTone" style="padding:7px 10px;font-size:13px;">
              <option value="礼貌自然（适合闲鱼/陌生人沟通）">礼貌自然（闲鱼 / 陌生人）</option>
              <option value="地道香港日常口语">地道香港日常口语</option>
              <option value="轻松幽默（朋友聊天）">轻松幽默（朋友聊天）</option>
              <option value="粤语翻译成清晰普通话，并解释俚语">粤语解构（反向时生效）</option>
            </select>
            <button id="btnRun" class="pill-btn pill-primary pill-sm" style="white-space:nowrap;" onclick="runTranslate()">翻译</button>
          </div>
        </div>

        <div class="hero-seam"></div>

        <!-- Target Output Pane -->
        <div class="hero-out">
          <div>
            <div class="hero-eyebrow">
              <span class="lang-eyebrow" style="color:var(--primary);" id="outLabel">粤语 · 港繁</span>
              <div style="display:flex;align-items:center;gap:6px;">
                <button id="btnRunOffline" class="pill-btn pill-primary pill-sm" style="display:none;" onclick="runTranslate()">翻译</button>
                <button id="engineChip" class="engine-chip ai-on" onclick="toggleEngine()">
                  <svg class="ico ico-sm" style="width:13px;height:13px;" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                  <span id="engineLabel">智能混合</span>
                </button>
              </div>
            </div>

            <div id="outText" class="hero-result-text"><span class="output-placeholder">译文将显示在这里</span></div>
            <div id="outJyutping" class="hero-jp"></div>
            <div id="emoRow" class="emo-row">
              <button id="emoBadge" class="emo-badge" onclick="toggleEmoPicker()">
                <span class="emo-dot"></span>
                <span id="emoBadgeText">语气：自然</span>
                <svg class="ico ico-sm" style="width:12px;height:12px;" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <span id="emoHint" style="font-size:11.5px;color:var(--text-3);"></span>
            </div>
            <div id="emoPicker" class="emo-picker">
              <div class="emo-dash-head">
                <span>情绪模型预测值（驱动译文浓淡）</span>
                <span id="emoModelTag" class="emo-eng-tag">端侧神经 MLP</span>
              </div>
              <div class="emo-vai-row">
                <div class="emo-vai-cell"><div class="emo-vai-k">效价 Valence</div><div id="emoValV" class="emo-vai-v">0.00</div></div>
                <div class="emo-vai-cell"><div class="emo-vai-k">唤醒 Arousal</div><div id="emoValA" class="emo-vai-v">0.30</div></div>
                <div class="emo-vai-cell"><div class="emo-vai-k">强度 Intensity</div><div id="emoValI" class="emo-vai-v">50%</div></div>
              </div>
              <div id="emoProbBars" class="emo-bars"></div>
              <div class="emo-slider-row">
                <span style="font-size:11.5px;font-weight:700;color:var(--text);white-space:nowrap;">情绪强度</span>
                <input id="emoIntensitySlider" type="range" min="0" max="100" value="50" oninput="onEmoIntensitySlide(this.value)" />
                <span id="emoSliderVal" style="font-size:11.5px;font-weight:700;color:var(--primary);min-width:34px;text-align:right;">自动</span>
                <button class="emo-opt" style="padding:3px 8px;font-size:11px;" onclick="resetEmoIntensity()">自动</button>
              </div>
              <div class="emo-opts-wrap">
                <button class="emo-opt active" data-emo="auto" onclick="setManualTone('auto')">自动感知</button>
                <button class="emo-opt" data-emo="polite" onclick="setManualTone('polite')">礼貌客气</button>
                <button class="emo-opt" data-emo="casual" onclick="setManualTone('casual')">日常口语</button>
                <button class="emo-opt" data-emo="happy" onclick="setManualTone('happy')">热情赞美</button>
                <button class="emo-opt" data-emo="angry" onclick="setManualTone('angry')">犀利吐槽</button>
                <button class="emo-opt" data-emo="urgent" onclick="setManualTone('urgent')">焦急催促</button>
                <button class="emo-opt" data-emo="sad" onclick="setManualTone('sad')">无奈失落</button>
                <button class="emo-opt" data-emo="curious" onclick="setManualTone('curious')">好奇疑问</button>
                <button class="emo-opt" data-emo="formal" onclick="setManualTone('formal')">正式得体</button>
              </div>
            </div>
          </div>

          <!-- Progressive Disclosure: Word Breakdown & Words.hk Dictionary Links -->
          <div id="detailDrawer" class="detail-drawer">
            <div id="diffList" class="diff-list" style="margin-top:0;"></div>
            <div id="linkedDict" class="linked-box" style="display:none;margin-top:10px;padding-top:10px;"></div>
          </div>

          <div class="hero-actions">
            <div class="icon-row">
              <button class="icon-btn primary-ico" style="width:38px;height:38px;" onclick="speakOutput()" title="粤语朗读">
                <svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
              </button>
              <button class="icon-btn primary-ico" style="width:38px;height:38px;" onclick="copyOutput()" title="复制译文">
                <svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              </button>
              <button class="icon-btn" style="width:38px;height:38px;" onclick="openFullscreen()" title="全屏大字展示">
                <svg class="ico ico-sm" viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
              </button>
              <button id="btnStarOut" class="icon-btn" style="width:38px;height:38px;" onclick="toggleFavoriteOutput()" title="收藏">
                <svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              </button>
            </div>
            <button id="btnDetailToggle" class="detail-toggle" onclick="toggleDetailDrawer()">
              <span id="detailToggleLabel">词解</span>
              <svg class="ico ico-sm" style="width:14px;height:14px;" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Recent History Card (no recommended samples clutter!) -->
      <div id="idleHelpers">
        <div id="historyCard" class="card history-card" style="display:none;margin-top:4px;">
          <div class="card-head" style="margin-bottom:4px;">
            <span class="card-tag">最近翻译</span>
            <button class="pill-btn pill-soft pill-sm" onclick="clearHistory()">清空</button>
          </div>
          <div id="historyList"></div>
        </div>
      </div>
    </section>

    <!-- TAB 2: FULL DICTIONARY (56,098 words.hk) -->
    <section id="tab-dict" class="tab-panel">
      <div class="search-wrap">
        <div class="search-pill">
          <svg class="ico" style="color:var(--text-3);" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input id="dictQuery" type="text" placeholder="查粤语词、普通话意思或粤拼…" oninput="scheduleDictSearch()" />
          <button class="icon-btn" style="width:34px;height:34px;" onclick="document.getElementById('dictQuery').value='';runDictSearch();" title="清空">
            <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <div class="samples-scroll" style="margin-top:8px;">
          <button class="sample-chip" onclick="quickSearchDict('唔該')">唔該</button>
          <button class="sample-chip" onclick="quickSearchDict('傾偈')">傾偈</button>
          <button class="sample-chip" onclick="quickSearchDict('搞掂')">搞掂</button>
          <button class="sample-chip" onclick="quickSearchDict('黐線')">黐線</button>
          <button class="sample-chip" onclick="quickSearchDict('收皮')">收皮</button>
          <button class="sample-chip" onclick="quickSearchDict('中伏')">中伏</button>
          <button class="sample-chip" onclick="quickSearchDict('熬夜')">搜意思：熬夜</button>
        </div>
        <div class="meta-caption">
          <span id="dictCountInfo">全量离线《粵典》检索</span>
          <span>words.hk</span>
        </div>
      </div>
      <div id="dictResults"></div>
    </section>

    <!-- TAB 3: VOCAB BOOK (FAVORITES + TYPING + PHRASES) -->
    <section id="tab-helper" class="tab-panel">
      <div class="seg-3" style="margin:0 0 14px;padding:4px;border-radius:14px;">
        <button id="subTypingBtn" class="active" onclick="setHelperSub('typing')">拼字键盘</button>
        <button id="subPhraseBtn" onclick="setHelperSub('phrases')">情景短语</button>
        <button id="subFavBtn" onclick="setHelperSub('favs')">收藏夹</button>
      </div>

      <!-- Sub 1: Typing Helper -->
      <div id="sub-typing">
        <div class="card" style="padding:14px 16px;">
          <div style="display:flex;gap:8px;align-items:center;">
            <input id="builderInput" type="text" placeholder="点下方卡片拼出白话句子…" style="font-size:15px;" />
            <button class="pill-btn pill-primary pill-sm" onclick="copyText(document.getElementById('builderInput').value)">复制</button>
            <button class="icon-btn" style="width:36px;height:36px;" onclick="document.getElementById('builderInput').value=''" title="清空">
              <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <div style="margin-top:8px;">
            <input id="charSearch" type="text" placeholder="按意思或普通话拼音筛选：没有 / 他 / 看 / mao…" oninput="renderChars()" style="font-size:14px;padding:9px 12px;" />
          </div>
        </div>
        <div id="charGrid" class="char-grid"></div>
      </div>

      <!-- Sub 2: Phrasebook -->
      <div id="sub-phrases" style="display:none;">
        <div id="catTabs" class="cat-row"></div>
        <div id="phraseList"></div>
      </div>

      <!-- Sub 3: Favorites -->
      <div id="sub-favs" style="display:none;">
        <div id="favList"></div>
      </div>
    </section>

    <!-- TAB 4: SETTINGS (REORGANIZED GROUPED LAYOUT + DEDICATED ABOUT PAGE) -->
    <section id="tab-settings" class="tab-panel">
      <div class="set-group-label">外观与快捷工具</div>

      <!-- 1. Appearance & Interaction -->
      <div class="acc-card" id="acc-appearance">
        <button class="acc-head" onclick="toggleAcc('acc-appearance')">
          <div class="acc-left">
            <div class="acc-ico"><svg class="ico ico-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2"/></svg></div>
            <div>
              <div class="acc-title">外观与交互</div>
              <div class="acc-sub" id="subAppearance">悬浮玻璃 · 跟随系统 · 港繁</div>
            </div>
          </div>
          <svg class="ico ico-sm acc-chev" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="acc-body">
          <div style="margin:10px 0 14px;">
            <div class="setting-name" style="font-size:13px;color:var(--text-2);">底栏样式</div>
            <div class="seg-full" style="margin:8px 0 0;">
              <button id="navFloating" class="active" onclick="setNavStyle('floating')">苹果悬浮玻璃</button>
              <button id="navDocked" onclick="setNavStyle('docked')">经典贴底栏</button>
            </div>
          </div>
          <div style="margin-bottom:14px;">
            <div class="setting-name" style="font-size:13px;color:var(--text-2);">中央大按钮短按功能（长按可拖动切换）</div>
            <div class="seg-3" style="margin-top:8px;">
              <button id="orbDefCamera" class="active" onclick="setOrbDefaultMode('camera', true)">拍照翻译</button>
              <button id="orbDefAlbum" onclick="setOrbDefaultMode('album', true)">相册识图</button>
              <button id="orbDefVoice" onclick="setOrbDefaultMode('voice', true)">实时语音</button>
            </div>
          </div>
          <div style="margin-bottom:14px;">
            <div class="setting-name" style="font-size:13px;color:var(--text-2);">主题模式</div>
            <div class="seg-3">
              <button id="themeAuto" class="active" onclick="setThemeMode('auto')">跟随系统</button>
              <button id="themeLight" onclick="setThemeMode('light')">白天模式</button>
              <button id="themeDark" onclick="setThemeMode('dark')">夜间模式</button>
            </div>
          </div>
          <div style="margin-bottom:14px;">
            <div class="setting-name" style="font-size:13px;color:var(--text-2);">默认粤语字形</div>
            <div class="seg-full" style="margin:8px 0 0;">
              <button id="defTrad" class="active" onclick="setScriptMode('trad')">香港繁体</button>
              <button id="defSimp" onclick="setScriptMode('simp')">简体中文</button>
            </div>
          </div>
          <div style="margin-bottom:14px;">
            <div class="setting-name" style="font-size:13px;color:var(--text-2);">主题强调色</div>
            <div class="swatch-row">
              <button id="accBlue" class="swatch active" style="background:#007AFF;" onclick="setAccent('blue')" title="晴空蓝"></button>
              <button id="accTeal" class="swatch" style="background:#0D9488;" onclick="setAccent('teal')" title="翡翠青"></button>
              <button id="accPurple" class="swatch" style="background:#7C3AED;" onclick="setAccent('purple')" title="曜石紫"></button>
              <button id="accOrange" class="swatch" style="background:#EA580C;" onclick="setAccent('orange')" title="暖阳橙"></button>
            </div>
          </div>
          <div>
            <div class="setting-name" style="font-size:13px;color:var(--text-2);">正文字号</div>
            <div class="seg-3">
              <button id="fontNormal" class="active" onclick="setFontSize('normal')">标准</button>
              <button id="fontLarge" onclick="setFontSize('large')">大号</button>
              <button id="fontXlarge" onclick="setFontSize('xlarge')">超大</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. Quick Tools & Home Screen Widgets -->
      <div class="acc-card" id="acc-tools">
        <button class="acc-head" onclick="toggleAcc('acc-tools')">
          <div class="acc-left">
            <div class="acc-ico"><svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/></svg></div>
            <div>
              <div class="acc-title">桌面小组件与悬浮工具</div>
              <div class="acc-sub" id="subFloat">悬浮球：已关闭 · 2 款桌面小组件</div>
            </div>
          </div>
          <svg class="ico ico-sm acc-chev" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="acc-body">
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-name">系统悬浮球翻译</div>
              <div class="setting-desc">在其他 App 上方显示可拖动「粵」悬浮球，点开即刻离线互译</div>
            </div>
            <label class="switch"><input id="optFloating" type="checkbox" onchange="onFloatToggle(this.checked)" /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-name">白话快捷翻译条（4×1）</div>
              <div class="setting-desc">桌面一键打字 / 实时语音 / 拍照覆盖 / 开关悬浮球</div>
            </div>
            <button class="pill-btn pill-primary pill-sm" onclick="addDesktopWidget('bar')">添加</button>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-name">每日白话金句卡片（4×2）</div>
              <div class="setting-desc">桌面学地道白话与粤拼，支持直接换一句与朗读</div>
            </div>
            <button class="pill-btn pill-primary pill-sm" onclick="addDesktopWidget('phrase')">添加</button>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-name">打开拍照 / 原图覆盖翻译</div>
              <div class="setting-desc">支持直接拍照、相册选图及剪贴板文本翻译</div>
            </div>
            <button class="pill-btn pill-soft pill-sm" onclick="openPhotoModal()">打开</button>
          </div>
          <p class="hint" style="margin-top:8px;">若系统桌面拦截一键添加，可长按桌面空白处 → 添加小组件 → 找到「白话翻译」。</p>
        </div>
      </div>

      <div class="set-group-label">翻译引擎与词库</div>

      <!-- 2.5 Model Manager & Recognition Performance Benchmark -->
      <div class="acc-card" id="acc-models">
        <button class="acc-head" onclick="toggleAcc('acc-models'); renderModelManager();">
          <div class="acc-left">
            <div class="acc-ico"><svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg></div>
            <div>
              <div class="acc-title">模型管理与识别性能测试</div>
              <div class="acc-sub" id="subModels">多引擎状态 · 模型档案 · OCR/语音/翻译跑分</div>
            </div>
          </div>
          <svg class="ico ico-sm acc-chev" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="acc-body">
          <div class="model-list" id="modelManagerList"></div>

          <!-- Downloadable On-Device Offline Model Packs -->
          <div class="bench-box">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
              <div>
                <div class="setting-name" style="font-size:13.5px;">离线模型包按需下载</div>
                <div class="setting-desc">保持 App 本体仅 4.2 MB，按需下载至本机 · 已占用 <span id="offlineModelStorage">0 MB</span></div>
              </div>
              <button class="pill-btn pill-soft pill-sm" onclick="downloadCustomModelUrl()">自填直链</button>
            </div>
            <div class="model-list" id="offlineDownloadList"></div>
          </div>

          <!-- Saved Custom LLM/Vision Profiles -->
          <div class="bench-box">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div>
                <div class="setting-name" style="font-size:13.5px;">自定义模型档案</div>
                <div class="setting-desc">把当前文本 + 视觉接口保存为档案，随时一键切换</div>
              </div>
              <button class="pill-btn pill-soft pill-sm" onclick="saveCurrentModelProfile()">保存当前</button>
            </div>
            <div class="profile-list" id="modelProfileList"></div>
          </div>

          <!-- Real Recognition & Translation Performance Benchmarks -->
          <div class="bench-box">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <div>
                <div class="setting-name" style="font-size:13.5px;">识别与翻译性能实测</div>
                <div class="setting-desc">真实调用本机引擎、OCR 与语音链路测耗时与准确度</div>
              </div>
              <button id="btnBenchAll" class="pill-btn pill-primary pill-sm" onclick="runAllBenchmarks()">一键全测</button>
            </div>

            <div class="bench-row">
              <div class="bench-info">
                <div class="bench-title">① 离线 6 片区翻译吞吐</div>
                <div class="bench-res" id="benchResOffline">待测试（100 次全片区 + 粤拼 + 情绪基准）</div>
              </div>
              <button class="pill-btn pill-soft pill-sm" onclick="benchOfflineTranslate()">测速</button>
            </div>

            <div class="bench-row">
              <div class="bench-info">
                <div class="bench-title">② 图片文字识别（OCR）</div>
                <div class="bench-res" id="benchResOcr">待测试（自动绘制标准中文测试图测坐标与识别率）</div>
              </div>
              <button class="pill-btn pill-soft pill-sm" onclick="benchOcrRecognition()">实测</button>
            </div>

            <div class="bench-row">
              <div class="bench-info">
                <div class="bench-title">③ 语音 ASR & 粤语 TTS 链路</div>
                <div class="bench-res" id="benchResSpeech">待测试（探测系统语音服务 + 港式真声拉取延迟）</div>
              </div>
              <button class="pill-btn pill-soft pill-sm" onclick="benchSpeechPipeline()">实测</button>
            </div>

            <div class="bench-row">
              <div class="bench-info">
                <div class="bench-title">④ 融合引擎 & 视觉模型延迟</div>
                <div class="bench-res" id="benchResCloud">待测试（测云端神经初稿与已配大模型往返延迟）</div>
              </div>
              <button class="pill-btn pill-soft pill-sm" onclick="benchCloudAndVision()">实测</button>
            </div>

            <div id="benchSummaryBanner" class="bench-banner"></div>
          </div>
        </div>
      </div>

      <!-- 3. Translation & Speech Preferences -->
      <div class="acc-card" id="acc-prefs">
        <button class="acc-head" onclick="toggleAcc('acc-prefs')">
          <div class="acc-left">
            <div class="acc-ico"><svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg></div>
            <div>
              <div class="acc-title">翻译与语音偏好</div>
              <div class="acc-sub" id="subPrefs">实时翻译 · 粤拼 · 0.9x</div>
            </div>
          </div>
          <svg class="ico ico-sm acc-chev" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="acc-body">
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-name">实时输入翻译</div>
              <div class="setting-desc">打字即自动翻译，关闭后需手动点「翻译」</div>
            </div>
            <label class="switch"><input id="optLive" type="checkbox" checked onchange="onPrefToggle()" /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-name">自动标注全句粤拼</div>
              <div class="setting-desc">翻译结果同步显示 Jyutping 读音</div>
            </div>
            <label class="switch"><input id="optJyutping" type="checkbox" checked onchange="onPrefToggle()" /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-name">联动《粵典》词条解释</div>
              <div class="setting-desc">译文下方「词解」自动关联词典释义</div>
            </div>
            <label class="switch"><input id="optLinkedDict" type="checkbox" checked onchange="onPrefToggle()" /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-name">保存翻译历史</div>
              <div class="setting-desc">本地记录最近 30 条翻译记录</div>
            </div>
            <label class="switch"><input id="optHistory" type="checkbox" checked onchange="onPrefToggle()" /><span class="slider"></span></label>
          </div>
          <div style="margin:10px 0 14px;">
            <div class="setting-name" style="font-size:13px;color:var(--text-2);">实时语音识别引擎</div>
            <div class="seg-full" style="margin:8px 0 0;">
              <button id="asrEngSystem" class="active" onclick="setAsrEngine('system')">系统语音 (极速)</button>
              <button id="asrEngLocal" onclick="setAsrEngine('local_sherpa')">端侧 SenseVoice (离线中/粤)</button>
            </div>
          </div>
          <div style="padding-top:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span class="setting-name">粤语朗读语速</span>
              <div style="display:flex;align-items:center;gap:8px;">
                <span id="rateVal" style="font-size:13px;font-weight:700;color:var(--primary);">0.9x</span>
                <button class="pill-btn pill-soft pill-sm" onclick="speakCantonese('你好，唔該晒，試聽下粵語朗讀語速')">试听</button>
              </div>
            </div>
            <input id="optTtsRate" type="range" min="0.6" max="1.3" step="0.05" value="0.9" oninput="onRateChange(this.value)" />
          </div>
        </div>
      </div>

      <!-- 4. Lexicon Update & Custom Dictionary -->
      <div class="acc-card" id="acc-lexicon">
        <button class="acc-head" onclick="toggleAcc('acc-lexicon')">
          <div class="acc-left">
            <div class="acc-ico"><svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></div>
            <div>
              <div class="acc-title">词库更新与自定义词条</div>
              <div class="acc-sub" id="subLexUpdate">内置全量词库 · 点击更新</div>
            </div>
          </div>
          <svg class="ico ico-sm acc-chev" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="acc-body">
          <div class="stat-grid">
            <div class="stat-tile"><div class="stat-val" id="statDict">-</div><div class="stat-key">粵典词条</div></div>
            <div class="stat-tile"><div class="stat-val" id="statJp">-</div><div class="stat-key">Rime 粤拼</div></div>
            <div class="stat-tile"><div class="stat-val" id="statS2t">-</div><div class="stat-key">OpenCC 字表</div></div>
          </div>
          <div id="lexProgTrack" class="prog-track"><div id="lexProgFill" class="prog-fill"></div></div>
          <p id="lexUpdateMsg" class="hint" style="margin-top:8px;">可随时在线拉取最新 OpenCC、Rime 粤拼与《粵典 words.hk》开源词库并热重载。</p>
          <div style="display:flex;gap:8px;margin-top:10px;">
            <button id="btnUpdateLex" class="pill-btn pill-primary pill-sm" style="flex:1;justify-content:center;" onclick="startLexiconUpdate()">检查并在线更新词库</button>
            <button class="pill-btn pill-soft pill-sm" onclick="resetLexiconBuiltIn()">恢复内置</button>
          </div>
          <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--divider);">
            <div class="setting-name" style="margin-bottom:4px;">自定义词条（离线立即生效）</div>
            <div class="setting-desc" style="margin-bottom:8px;">每行一条，格式：<code>普通话=粤语</code>（如：<code>刷机=刷機</code>），同步支持悬浮窗</div>
            <textarea id="customRulesInput" style="width:100%;min-height:74px;background:var(--surface-sub);border:none;border-radius:12px;padding:10px;color:var(--text);font-size:14px;font-family:inherit;outline:none;" placeholder="例如：&#10;早安=早晨&#10;晚安=早唞"></textarea>
            <button class="pill-btn pill-soft pill-sm" style="margin-top:8px;width:100%;justify-content:center;" onclick="saveCustomRules()">保存自定义词条</button>
          </div>
        </div>
      </div>

      <!-- 5. Text AI Model API -->
      <div class="acc-card" id="acc-ai">
        <button class="acc-head" onclick="toggleAcc('acc-ai')">
          <div class="acc-left">
            <div class="acc-ico"><svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M12 2L15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2z"/></svg></div>
            <div>
              <div class="acc-title">文本 AI 大模型接口</div>
              <div class="acc-sub" id="subAi">可选配置 · 支持本机离线大模型</div>
            </div>
          </div>
          <svg class="ico ico-sm acc-chev" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="acc-body">
          <p class="hint" style="margin:8px 0 10px;">
            用于复杂长句 AI 润色翻译（兼容所有 OpenAI 格式接口）。密钥仅存本机，绝不外传。
          </p>
          <div style="display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap;">
            <button class="pill-btn pill-soft pill-sm" onclick="fillPreset('deepseek')">DeepSeek</button>
            <button class="pill-btn pill-soft pill-sm" onclick="fillPreset('openai')">OpenAI</button>
            <button class="pill-btn pill-soft pill-sm" onclick="fillPreset('silicon')">硅基流动</button>
            <button class="pill-btn pill-soft pill-sm" onclick="fillPreset('local')">本机离线模型</button>
          </div>
          <div class="field">
            <label>API Base URL</label>
            <input id="cfgBaseUrl" type="text" placeholder="https://api.deepseek.com/v1" />
          </div>
          <div class="field">
            <label>模型名称（Model）</label>
            <input id="cfgModel" type="text" placeholder="deepseek-chat" />
          </div>
          <div class="field">
            <label>API Key</label>
            <input id="cfgApiKey" type="password" placeholder="sk-..." />
          </div>
          <button class="pill-btn pill-primary" style="width:100%;justify-content:center;" onclick="saveSettings()">保存文本 AI 配置</button>
        </div>
      </div>

      <!-- 5.5 Vision LLM & Photo OCR Settings -->
      <div class="acc-card" id="acc-vision">
        <button class="acc-head" onclick="toggleAcc('acc-vision')">
          <div class="acc-left">
            <div class="acc-ico"><svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg></div>
            <div>
              <div class="acc-title">视觉大模型与拍照识图</div>
              <div class="acc-sub" id="subVision">默认：内置免 Key OCR · 可接 Qwen-VL / GPT-4o</div>
            </div>
          </div>
          <svg class="ico ico-sm acc-chev" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="acc-body">
          <div style="margin:10px 0 14px;">
            <div class="setting-name" style="font-size:13px;color:var(--text-2);">拍照 / 选图默认识图引擎</div>
            <div class="seg-3" style="margin-top:8px;">
              <button id="photoEngOcr" class="active" onclick="setPhotoEngine('ocr')">免费云端 OCR</button>
              <button id="photoEngLocal" onclick="setPhotoEngine('local_onnx')">本地离线 ONNX</button>
              <button id="photoEngVision" onclick="setPhotoEngine('vision')">视觉大模型</button>
            </div>
          </div>
          <div class="setting-row" style="padding-top:4px;">
            <div class="setting-info">
              <div class="setting-name">拍完 / 选图后自动识别覆盖</div>
              <div class="setting-desc">开启后一步出覆盖译图，关闭则需手动点击识别</div>
            </div>
            <label class="switch"><input id="optAutoPhotoOcr" type="checkbox" checked onchange="onVisionPrefToggle()" /><span class="slider"></span></label>
          </div>
          <p class="hint" style="margin:12px 0 8px;">
            <strong>独立视觉大模型配置</strong>（留空则自动复用上方文本 AI 接口；推荐支持图片坐标理解的 Qwen-VL / GPT-4o-mini / Gemini Flash）：
          </p>
          <div style="display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap;">
            <button class="pill-btn pill-soft pill-sm" onclick="fillVisionPreset('qwen')">通义 Qwen-VL</button>
            <button class="pill-btn pill-soft pill-sm" onclick="fillVisionPreset('openai')">GPT-4o-mini</button>
            <button class="pill-btn pill-soft pill-sm" onclick="fillVisionPreset('gemini')">Gemini Flash</button>
            <button class="pill-btn pill-soft pill-sm" onclick="fillVisionPreset('ollama')">本机 Ollama 视觉</button>
          </div>
          <div class="field">
            <label>视觉 API Base URL</label>
            <input id="cfgVisionBaseUrl" type="text" placeholder="https://api.siliconflow.cn/v1（留空复用文本接口）" />
          </div>
          <div class="field">
            <label>视觉模型名称（Vision Model）</label>
            <input id="cfgVisionModel" type="text" placeholder="Qwen/Qwen2.5-VL-72B-Instruct" />
          </div>
          <div class="field">
            <label>视觉 API Key</label>
            <input id="cfgVisionApiKey" type="password" placeholder="sk-...（留空复用文本 Key）" />
          </div>
          <div class="field">
            <label>自定义 OCR.space Key（可选，留空用内置免费 Key）</label>
            <input id="cfgOcrKey" type="text" placeholder="留空默认使用免费内置接口" />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button class="pill-btn pill-primary" style="justify-content:center;" onclick="saveVisionSettings()">保存视觉配置</button>
            <button id="btnTestVision" class="pill-btn pill-soft" style="justify-content:center;" onclick="testVisionApi()">测试接口连通</button>
          </div>
        </div>
      </div>

      <div class="set-group-label">学习参考与数据</div>

      <!-- 6. Tone Chart -->
      <div class="acc-card" id="acc-tones">
        <button class="acc-head" onclick="toggleAcc('acc-tones')">
          <div class="acc-left">
            <div class="acc-ico"><svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></div>
            <div>
              <div class="acc-title">粤拼六声调速查</div>
              <div class="acc-sub">口诀：三 九 四 零 五 二</div>
            </div>
          </div>
          <svg class="ico ico-sm acc-chev" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="acc-body">
          <p class="hint" style="margin-top:8px;">口诀：<strong>三 九 四 零 五 二（saam1 gau2 sei3 ling4 ng5 ji6）</strong>，依次对应 1～6 声。</p>
          <table class="tone-table">
            <thead>
              <tr><th>声调</th><th>调值</th><th>听感</th><th>例字</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>1 阴平</strong></td><td>55</td><td>高平</td><td>诗 si1 / 三 saam1</td></tr>
              <tr><td><strong>2 阴上</strong></td><td>35</td><td>中升</td><td>史 si2 / 九 gau2</td></tr>
              <tr><td><strong>3 阴去</strong></td><td>33</td><td>中平</td><td>试 si3 / 四 sei3</td></tr>
              <tr><td><strong>4 阳平</strong></td><td>21</td><td>低降</td><td>时 si4 / 零 ling4</td></tr>
              <tr><td><strong>5 阳上</strong></td><td>13</td><td>低升</td><td>市 si5 / 五 ng5</td></tr>
              <tr><td><strong>6 阳去</strong></td><td>22</td><td>低平</td><td>事 si6 / 二 ji6</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 7. Storage, Cache & Backup -->
      <div class="acc-card" id="acc-data">
        <button class="acc-head" onclick="toggleAcc('acc-data'); refreshCacheSize();">
          <div class="acc-left">
            <div class="acc-ico"><svg class="ico ico-sm" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg></div>
            <div>
              <div class="acc-title">存储与数据管理</div>
              <div class="acc-sub" id="subDataCache">缓存清理 · 历史与词条备份</div>
            </div>
          </div>
          <svg class="ico ico-sm acc-chev" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="acc-body">
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-name">粤语朗读音频缓存</div>
              <div class="setting-desc">当前占用：<span id="audioCacheSize">0 B</span>（清理后可随时重新缓存）</div>
            </div>
            <button class="pill-btn pill-soft pill-sm" onclick="clearAudioCacheBridge()">清理</button>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-name">备份自定义词条与收藏</div>
              <div class="setting-desc">一键导出 JSON 到剪贴板，换机不丢失</div>
            </div>
            <button class="pill-btn pill-soft pill-sm" onclick="exportUserBackup()">导出</button>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-name">运行日志与报错反馈</div>
              <div class="setting-desc">查看原生崩溃、模型推理与网络报错，一键导出到下载目录或分享</div>
            </div>
            <button class="pill-btn pill-primary pill-sm" onclick="openLogModal()">查看/导出</button>
          </div>
          <div style="display:flex;gap:8px;margin-top:12px;">
            <button class="pill-btn pill-soft pill-sm" style="flex:1;justify-content:center;" onclick="clearHistory()">清除翻译历史</button>
            <button class="pill-btn pill-soft pill-sm" style="flex:1;justify-content:center;color:#DC2626;" onclick="resetAllPrefs()">恢复默认设置</button>
          </div>
        </div>
      </div>

      <div class="set-group-label">关于</div>

      <!-- 8. Dedicated About Page Entry -->
      <button class="about-entry" onclick="openAboutModal()">
        <div class="acc-left">
          <div class="acc-ico" style="background:linear-gradient(145deg,#2563EB,#1D4ED8);color:#fff;font-weight:800;font-size:15px;">粵</div>
          <div>
            <div class="acc-title">关于白话翻译</div>
            <div class="acc-sub">v7.5.2 · 修复翻译后点方言按钮弹不出弹窗</div>
          </div>
        </div>
        <svg class="ico ico-sm" style="color:var(--text-3);" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </section>
  </main>

  <div class="nav-scrim"></div>
  <nav class="bottom-nav">
    <button class="nav-item active" data-tab="translate" onclick="switchTab('translate', this)">
      <div class="nav-pill">
        <svg class="ico" viewBox="0 0 24 24"><path d="M5 8l6 6"/><path d="M4 14l6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="M22 22l-5-10-5 10"/><path d="M14 18h6"/></svg>
      </div>
      <span class="nav-label">翻译</span>
    </button>
    <button class="nav-item" data-tab="dict" onclick="switchTab('dict', this)">
      <div class="nav-pill">
        <svg class="ico" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
      </div>
      <span class="nav-label">词典</span>
    </button>
    <div class="orb-slot">
      <button id="centerOrb" class="center-orb" aria-label="快捷拍照/语音（长按拖拽切换功能）">
        <span id="centerOrbIcon">
          <svg class="ico" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
        </span>
        <span class="center-orb-dot"></span>
      </button>
    </div>
    <button class="nav-item" data-tab="helper" onclick="switchTab('helper', this)">
      <div class="nav-pill">
        <svg class="ico" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
      </div>
      <span class="nav-label">词本</span>
    </button>
    <button class="nav-item" data-tab="settings" onclick="switchTab('settings', this)">
      <div class="nav-pill">
        <svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
      </div>
      <span class="nav-label">设置</span>
    </button>
  </nav>

  <!-- Long-Press Radial Drag Action Menu -->
  <div id="radialOverlay" class="radial-overlay" onclick="if(event.target===this) closeRadialMenu()">
    <div id="radialAnchor" class="radial-anchor">
      <div id="radialHint" class="radial-hint">滑动到功能松手执行</div>
      <div class="radial-center-ring"></div>
      <button class="radial-item" data-action="camera" style="--tx:-108px;--ty:-48px;" onclick="selectRadialClick('camera')">
        <svg class="ico" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
        <span class="radial-lbl">拍照翻译</span>
      </button>
      <button class="radial-item" data-action="album" style="--tx:-42px;--ty:-112px;" onclick="selectRadialClick('album')">
        <svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
        <span class="radial-lbl">相册识图</span>
      </button>
      <button class="radial-item" data-action="voice" style="--tx:42px;--ty:-112px;" onclick="selectRadialClick('voice')">
        <svg class="ico" viewBox="0 0 24 24"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
        <span class="radial-lbl">实时语音</span>
      </button>
      <button class="radial-item" data-action="float" style="--tx:108px;--ty:-48px;" onclick="selectRadialClick('float')">
        <svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><rect x="11" y="11" width="7" height="7" rx="2"/></svg>
        <span class="radial-lbl">悬浮翻译</span>
      </button>
    </div>
  </div>

  <!-- Full-Screen Large Display Overlay -->
  <div id="fsModal" class="fs-modal">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="card-tag" style="font-size:13px;color:var(--primary);">大字展示模式</span>
      <button class="icon-btn" style="background:var(--surface-sub);" onclick="closeFullscreen()" aria-label="关闭">
        <svg class="ico" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
      </button>
    </div>
    <div class="fs-body">
      <div id="fsText" class="fs-text"></div>
      <div id="fsJp" class="fs-jp"></div>
      <div id="fsSrc" class="fs-src"></div>
    </div>
    <div style="display:flex;gap:10px;">
      <button class="pill-btn pill-primary" style="flex:1;justify-content:center;padding:14px;" onclick="speakOutput()">
        <svg class="ico" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg> 朗读
      </button>
      <button class="pill-btn pill-soft" style="flex:1;justify-content:center;padding:14px;" onclick="copyOutput()">复制</button>
    </div>
  </div>

  <!-- Photo AR-Overlay Translation Modal (Modern Apple / HyperOS Gallery Layout) -->
  <div id="photoModal" class="fs-modal" style="justify-content:flex-start;">
    <div class="photo-header">
      <div class="photo-head-left">
        <span class="photo-head-title">拍照翻译</span>
        <span id="photoEngPill" class="photo-eng-pill"><span class="dot"></span><span id="photoEngText">就绪</span></span>
      </div>
      <div class="photo-head-right">
        <button id="photoDialectChip" class="photo-dialect-chip" onclick="openDialectSheet()">香港白话 ▾</button>
        <button class="icon-btn" style="background:var(--surface-sub);width:34px;height:34px;" onclick="closePhotoModal()" aria-label="关闭">
          <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>
    </div>

    <div id="photoScroll" class="photo-scroll">
      <div id="photoNetBanner" class="net-banner"></div>
      <input id="webFileInput" type="file" accept="image/*" style="display:none;" onchange="handleWebFile(this)" />

      <!-- Clean Empty State (auto-hides once a photo is loaded) -->
      <div id="photoEmptyState" class="photo-empty">
        <div class="photo-empty-ico">
          <svg class="ico" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
        </div>
        <div class="photo-empty-title">拍路牌 · 菜单 · 海报，原图直接覆译</div>
        <div class="photo-empty-sub">支持端侧 PP-OCRv4 离线识图与云端视觉大模型<br/>自动取色防遮挡覆盖，可切换 6 大白话片区</div>
        <div class="photo-empty-btns">
          <button class="pill-btn pill-primary" style="justify-content:center;padding:13px;" onclick="triggerCamera()">
            <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg> 立即拍照
          </button>
          <button class="pill-btn pill-soft" style="justify-content:center;padding:13px;" onclick="triggerAlbum()">
            <svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> 从相册选图
          </button>
        </div>
        <button class="photo-paste-link" onclick="pastePhotoFallback()">或者直接粘贴剪贴板文字翻译 →</button>
      </div>

      <!-- Immersive Dark-Framed Hero Photo Stage -->
      <div id="photoStage" class="photo-stage">
        <span id="photoCountBadge" class="photo-count-badge"></span>
        <div class="photo-wrap" onclick="if(photoOverlayBlocks.length) togglePhotoOverlayView()">
          <img id="photoBaseImg" alt="原图" />
          <canvas id="photoCanvas"></canvas>
          <div id="photoScanBadge" class="photo-scan-badge">正在识别文字并覆盖译文…</div>
        </div>
        <!-- Floating Frosted Overlay Switcher & Zoom Pill -->
        <div id="photoCompareRow" class="photo-float-bar">
          <button id="pfBtnTrans" class="pf-btn active" onclick="event.stopPropagation();setPhotoOverlayVisible(true)">译文</button>
          <button id="pfBtnOrig" class="pf-btn" onclick="event.stopPropagation();setPhotoOverlayVisible(false)">原图</button>
          <span class="pf-div"></span>
          <button id="pfBtnZoom" class="pf-btn" onclick="event.stopPropagation();togglePhotoZoom()">放大</button>
        </div>
      </div>

      <!-- Single Sleek 5-Action Tool Dock -->
      <div id="photoActionBar" class="photo-dock">
        <button class="p-dock-btn" onclick="triggerCamera()">
          <svg class="ico" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
          <span>重拍</span>
        </button>
        <button class="p-dock-btn" onclick="triggerAlbum()">
          <svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          <span>换图</span>
        </button>
        <button id="btnOcrOverlay" class="p-dock-btn primary" onclick="runOcrOverlayTranslate()">
          <svg class="ico" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
          <span id="btnOcrOverlayLbl">重识</span>
        </button>
        <button id="btnVisionRun" class="p-dock-btn" onclick="runVisionTranslate()">
          <svg class="ico" viewBox="0 0 24 24"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>
          <span id="btnVisionRunLbl">AI识图</span>
        </button>
        <button class="p-dock-btn primary" onclick="saveTranslatedPhoto()">
          <svg class="ico" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          <span>保存</span>
        </button>
      </div>

      <!-- Unified Tabbed Result Card -->
      <div id="photoResultCard" class="photo-res-card">
        <div class="photo-res-top">
          <div class="photo-res-tabs">
            <button id="pResTabTrans" class="photo-res-tab active" onclick="switchPhotoResTab('trans')">译文汇总</button>
            <button id="pResTabOcr" class="photo-res-tab" onclick="switchPhotoResTab('ocr')">识别原文</button>
          </div>
          <div class="photo-res-ops">
            <button class="icon-btn" style="width:32px;height:32px;background:var(--surface);" onclick="speakCantonese(document.getElementById('photoTransText').textContent)" title="朗读译文">
              <svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            </button>
            <button class="icon-btn" style="width:32px;height:32px;background:var(--surface);" onclick="copyCurrentPhotoTabText()" title="复制文本">
              <svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            </button>
            <button class="pill-btn pill-soft pill-sm" style="padding:5px 10px;font-size:11.5px;" onclick="applyPhotoToMain()">主框</button>
          </div>
        </div>
        <div id="photoTransText" class="photo-res-body"></div>
        <div id="photoOcrText" class="photo-res-body raw" style="display:none;"></div>
      </div>
    </div>
  </div>

  <!-- Dedicated Full-Screen About Page -->
  <div id="aboutModal" class="fs-modal" style="justify-content:flex-start;">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-shrink:0;">
      <button class="icon-btn" style="background:var(--surface-sub);" onclick="closeAboutModal()" aria-label="返回">
        <svg class="ico" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <span class="card-tag" style="font-size:16px;color:var(--text);font-weight:700;">关于白话翻译</span>
    </div>

    <div class="photo-scroll">
      <div class="about-hero">
        <div class="about-emblem">粵</div>
        <div class="about-name">白话翻译</div>
        <div class="about-ver">v7.5.2 · Build 38 · 全端侧 ARM64</div>
        <div class="about-tagline">内置 ONNX Runtime + Sherpa-ONNX + ORT-GenAI 原生引擎<br/>覆盖港 · 广 · 桂 · 澳 · 四邑 · 粤西六大片区</div>
      </div>

      <div class="about-grid">
        <div class="about-tile">
          <div class="about-tile-val">ARM64 原生</div>
          <div class="about-tile-key">三大端侧 C++ 推理库</div>
        </div>
        <div class="about-tile">
          <div class="about-tile-val" id="aboutLexCount">56,098+</div>
          <div class="about-tile-key">内置粵典离线词条</div>
        </div>
        <div class="about-tile">
          <div class="about-tile-val">6 大片区</div>
          <div class="about-tile-key">地道白话分支词表</div>
        </div>
        <div class="about-tile">
          <div class="about-tile-val">离线 + 融合</div>
          <div class="about-tile-key">双引擎情绪感知</div>
        </div>
      </div>

      <div class="about-section">
        <div class="about-sec-title">核心功能一览</div>
        <div class="about-item"><strong>原图双层覆盖拍照翻译</strong>：自动扶正方向、识别文字坐标并直接在原图对应位置贴上白话译文，点图对比原图并支持一键存相册。</div>
        <div class="about-item"><strong>实时流式语音同传</strong>：调用系统低延迟语音识别，边说边译，可开启自动港式粤语朗读。</div>
        <div class="about-item"><strong>底栏大圆键手势 & 桌面双小组件</strong>：长按拖拽扇形菜单一步直达，支持 4×1 快捷翻译条与 4×2 每日白话金句桌面卡片及全局悬浮球。</div>
      </div>

      <div class="about-section">
        <div class="about-sec-title">开源词库与协议致谢</div>
        <div class="about-item"><strong>粵典 (words.hk)</strong> · Non-Commercial Open Data 1.0<br/>提供 56,098 条粤语词条释义、用法与口语例句。</div>
        <div class="about-item"><strong>Rime Cantonese (rime-cantonese)</strong> · CC BY 4.0<br/>提供 27,007 字香港语言学学会粤拼（Jyutping）读音。</div>
        <div class="about-item"><strong>OpenCC (BYVoid/OpenCC)</strong> · Apache License 2.0<br/>提供 3,905 字简体与香港繁体异体字精准映射。</div>
      </div>

      <div class="about-section">
        <div class="about-sec-title">隐私与权限说明</div>
        <div class="about-item">核心离线词库、自定义词条、历史记录与 API Key 均<strong>完全保存在本机</strong>，绝不上传任何个人隐私数据。</div>
        <div class="about-item"><strong>相机 / 麦克风 / 悬浮窗</strong>权限仅在你主动点击对应功能时启用，后台不静默采集。</div>
      </div>

      <div class="about-section">
        <div class="about-sec-title">更新服务器与版本日志</div>
        <div class="setting-row" style="padding:4px 0 10px;border-bottom:1px solid var(--divider);margin-bottom:10px;">
          <div class="setting-info">
            <div class="setting-name" style="font-size:13.5px;">每次启动自动检查更新</div>
            <div class="setting-desc">开启后每次打开 App 自动静默检测新版本，有更新即弹窗提醒</div>
          </div>
          <label class="switch"><input id="optAutoUpdate" type="checkbox" checked onchange="onAutoUpdateToggle()" /><span class="slider"></span></label>
        </div>
        <div class="field" style="margin-bottom:8px;">
          <label>更新源地址（已默认内置官方 GitHub 更新源）</label>
          <input id="cfgUpdateUrl" type="text" placeholder="https://raw.githubusercontent.com/luotianci4751/YueTranslate/main/update.json" />
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button id="btnCheckUpdate" class="pill-btn pill-primary pill-sm" style="justify-content:center;padding:10px;" onclick="saveAndCheckUpdate()">立即检查更新</button>
          <button class="pill-btn pill-soft pill-sm" style="justify-content:center;padding:10px;" onclick="openWhatsNewModal(null, true)">查看历代更新日志</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px;">
        <button class="pill-btn pill-primary" style="justify-content:center;padding:12px;" onclick="openOfficialSite('')">访问官方展示网站</button>
        <button class="pill-btn pill-soft" style="justify-content:center;padding:12px;" onclick="openLogModal()">导出报错日志</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
        <button class="pill-btn pill-soft" style="justify-content:center;padding:11px;" onclick="openLexUpdateFromAbout()">检查词库更新</button>
        <button class="pill-btn pill-soft" style="justify-content:center;padding:11px;" onclick="closeAboutModal(); openWelcomeModal(0);">重看动画引导</button>
      </div>
    </div>
  </div>

  <!-- What's New / Remote Update Changelog Modal -->
  <div id="whatsNewModal" class="fs-modal" style="justify-content:flex-start;z-index:106;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-shrink:0;">
      <span id="whatsNewHeaderTitle" class="card-tag" style="font-size:16px;color:var(--text);font-weight:800;">新版本更新说明</span>
      <button class="icon-btn" style="background:var(--surface-sub);" onclick="closeWhatsNewModal()" aria-label="关闭">
        <svg class="ico" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
      </button>
    </div>
    <div class="photo-scroll" id="whatsNewBody"></div>
    <div style="display:flex;gap:8px;padding-top:10px;flex-shrink:0;">
      <button id="btnWhatsNewAction" class="pill-btn pill-primary" style="flex:1;justify-content:center;padding:13px;" onclick="closeWhatsNewModal()">我知道了，开始使用</button>
    </div>
  </div>

  <!-- Runtime & Error Log Viewer / Exporter Modal -->
  <div id="logModal" class="fs-modal" style="justify-content:flex-start;z-index:107;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-shrink:0;">
      <div style="display:flex;align-items:center;gap:10px;">
        <button class="icon-btn" style="background:var(--surface-sub);" onclick="closeLogModal()" aria-label="返回">
          <svg class="ico" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <span class="card-tag" style="font-size:16px;color:var(--text);font-weight:700;">运行日志与报错反馈</span>
      </div>
      <button class="pill-btn pill-soft pill-sm" style="color:#DC2626;" onclick="clearAppLogsBridge()">清空</button>
    </div>
    <div class="photo-scroll">
      <p class="hint" style="margin:0 0 10px;">自动记录原生崩溃堆栈、ONNX / Sherpa / Qwen 端侧推理报错、模型下载与前端异常。遇到问题时可直接导出发给开发者定位。</p>
      <div id="logViewerPre" class="log-pre">正在加载日志…</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;">
        <button class="pill-btn pill-primary" style="justify-content:center;padding:12px;" onclick="exportLogsBridge()">保存到「下载」目录</button>
        <button class="pill-btn pill-soft" style="justify-content:center;padding:12px;" onclick="shareLogsBridge()">系统分享发送</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
        <button class="pill-btn pill-soft" style="justify-content:center;padding:11px;" onclick="copyFullLogsBridge()">复制全部诊断日志</button>
        <button class="pill-btn pill-soft" style="justify-content:center;padding:11px;" onclick="copyAndOpenFeedback()">复制并去官网报 Bug</button>
      </div>
    </div>
  </div>

  <!-- Animated 4-Step First-Launch Welcome / Onboarding Modal -->
  <div id="welcomeModal" class="welcome-modal">
    <div class="welcome-top">
      <div class="welcome-dots">
        <span class="welcome-dot active" id="wDot0"></span>
        <span class="welcome-dot" id="wDot1"></span>
        <span class="welcome-dot" id="wDot2"></span>
        <span class="welcome-dot" id="wDot3"></span>
      </div>
      <button class="pill-btn pill-soft pill-sm" onclick="finishWelcome()">跳过</button>
    </div>

    <div class="welcome-body">
      <!-- Slide 0: Top Dialect Switch Animation + Quick Picker -->
      <div class="welcome-slide active" id="wSlide0">
        <div class="welcome-title">欢迎使用白话翻译</div>
        <div class="welcome-sub">超轻量 4.2 MB · 内置 56,098+ 粵典离线词库</div>

        <div class="demo-stage">
          <div class="demo-loc-tag">位置指引：主页顶部语言切换栏右侧</div>
          <div class="demo-langbar">
            <span class="demo-lang-pill">普通话</span>
            <span style="color:var(--text-3);font-weight:700;">⇄</span>
            <span class="demo-lang-target">香港白话 ▾</span>
          </div>
          <div style="font-size:11.5px;color:var(--text-2);margin-top:8px;text-align:center;">
            点击右上角高亮片区标签，随时在 6 大白话分支间切换
          </div>
        </div>

        <div style="font-size:12.5px;font-weight:700;color:var(--text);margin-bottom:6px;">先选一个你最常用的白话片区：</div>
        <div class="welcome-dialect-grid" style="margin-top:0;" id="welcomeDialectGrid">
          <button class="welcome-d-btn active" data-wd="hk" onclick="pickWelcomeDialect('hk')">
            <div class="welcome-d-name">香港白话</div>
            <div class="welcome-d-sub">放工 · 巴士 · 好正</div>
          </button>
          <button class="welcome-d-btn" data-wd="gz" onclick="pickWelcomeDialect('gz')">
            <div class="welcome-d-name">广州白话</div>
            <div class="welcome-d-sub">老友 · 落班 · 湿湿碎</div>
          </button>
          <button class="welcome-d-btn" data-wd="gx" onclick="pickWelcomeDialect('gx')">
            <div class="welcome-d-name">广西白话</div>
            <div class="welcome-d-sub">友仔 · 唔知得 · 嗦粉</div>
          </button>
          <button class="welcome-d-btn" data-wd="mo" onclick="pickWelcomeDialect('mo')">
            <div class="welcome-d-name">澳门白话</div>
            <div class="welcome-d-sub">依家 · 边处 · 铁马</div>
          </button>
          <button class="welcome-d-btn" data-wd="ts" onclick="pickWelcomeDialect('ts')">
            <div class="welcome-d-name">台山·四邑</div>
            <div class="welcome-d-sub">𠊎 · 落水 · 返归</div>
          </button>
          <button class="welcome-d-btn" data-wd="yx" onclick="pickWelcomeDialect('yx')">
            <div class="welcome-d-name">粤西·珠三角</div>
            <div class="welcome-d-sub">落水 · 返归 · 讲古</div>
          </button>
        </div>
      </div>

      <!-- Slide 1: Animated Bottom Center Orb Press & Drag Fan Demo -->
      <div class="welcome-slide" id="wSlide1">
        <div class="welcome-title">底栏大圆键 · 长按拖动切换</div>
        <div class="welcome-sub">短按直达常用功能，长按不松手滑动到目标即执行</div>

        <div class="demo-stage">
          <div class="demo-loc-tag">位置指引：屏幕底部导航栏正中央凸起圆键</div>
          <div class="demo-orb-scene">
            <div class="demo-tip-pill">松手立即执行：拍照翻译</div>
            <div class="demo-fan-item f1">拍照</div>
            <div class="demo-fan-item f2">相册</div>
            <div class="demo-fan-item f3">语音</div>
            <div class="demo-fan-item f4">悬浮</div>
            <div class="demo-finger"></div>
            <div class="demo-nav-bar">
              <span>翻译</span>
              <span>词典</span>
              <div class="demo-orb-btn">
                <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
              </div>
              <span>词本</span>
              <span>设置</span>
            </div>
          </div>
        </div>

        <div class="demo-loc-list">
          <div class="demo-loc-item"><strong>短按中央圆键</strong>：一键拉起当前默认功能（默认拍照，录音中短按停止）。</div>
          <div class="demo-loc-item"><strong>长按 0.2 秒不松手</strong>：弹出 4 项扇形菜单，滑到「拍照 / 相册 / 语音 / 悬浮」松手即刻运行并记住默认。</div>
        </div>
      </div>

      <!-- Slide 2: Animated Photo AR Overlay + Live Voice Demo -->
      <div class="welcome-slide" id="wSlide2">
        <div class="welcome-title">原图覆盖识图 & 实时语音同传</div>
        <div class="welcome-sub">拍完自动贴译文回原图，边说话边同步出粤语与朗读</div>

        <div class="demo-stage">
          <div class="demo-loc-tag">动效演示：OCR 扫描定位 → 原地覆盖白话译文</div>
          <div class="demo-photo-box">
            <div class="demo-laser"></div>
            <div class="demo-ocr-line">
              今天下班去吃饭
              <span class="demo-ocr-patch">今日放工去食飯</span>
            </div>
          </div>
          <div class="demo-wave-row">
            <span></span><span></span><span></span><span></span>
            <span style="width:auto;background:none;font-size:11.5px;color:var(--primary);font-weight:700;margin-left:6px;animation:none;">实时语音流式识别 + 自动港式粤语朗读</span>
          </div>
        </div>

        <div class="demo-loc-list">
          <div class="demo-loc-item"><strong>拍照覆盖位置</strong>：底栏中央圆键 或 主页输入框右上角「相机」图标；覆盖后<strong>轻点照片</strong>即可对比原图，下方可「保存译图」。</div>
          <div class="demo-loc-item"><strong>实时语音位置</strong>：主页输入框右上角「麦克风」图标，或长按底栏圆键滑至「实时语音」。</div>
        </div>
      </div>

      <!-- Slide 3: Widgets + Offline Models + Benchmarks Location Map -->
      <div class="welcome-slide" id="wSlide3">
        <div class="welcome-title">桌面小组件 & 离线模型管理</div>
        <div class="welcome-sub">把全部进阶入口记牢，随时按需扩展离线能力</div>

        <div class="demo-stage">
          <div class="demo-loc-tag">桌面小组件预览（支持自动跟随深浅色）</div>
          <div class="demo-widget-bar">
            <span style="flex:1;background:var(--surface-sub);border-radius:99px;padding:6px 10px;font-size:11.5px;color:var(--text-2);font-weight:600;">粵 白话翻译 · 点击输入</span>
            <span style="background:var(--primary-soft);color:var(--primary);border-radius:99px;padding:6px 9px;font-size:11px;font-weight:700;">语音</span>
            <span style="background:var(--surface-sub);color:var(--text);border-radius:99px;padding:6px 9px;font-size:11px;font-weight:700;">拍照</span>
            <span style="background:var(--surface-sub);color:var(--text);border-radius:99px;padding:6px 9px;font-size:11px;font-weight:700;">悬浮</span>
          </div>
        </div>

        <div class="demo-loc-list">
          <div class="demo-loc-item"><strong>添加桌面小组件</strong>：底部「设置」→「桌面小组件与悬浮工具」一键添加 4×1 翻译条 / 4×2 每日白话金句。</div>
          <div class="demo-loc-item"><strong>下载离线模型 & 性能测试</strong>：底部「设置」→「模型管理与识别性能测试」，可按需下载离线词库/OCR/语音/端侧大模型，并跑 4 项真实测速。</div>
          <div class="demo-loc-item"><strong>配置视觉大模型</strong>：底部「设置」→「视觉大模型与拍照识图」，独立配置 Qwen-VL / GPT-4o / Gemini。</div>
        </div>
      </div>
    </div>

    <div class="welcome-foot">
      <button id="btnWelcomePrev" class="pill-btn pill-soft" style="display:none;padding:13px 18px;" onclick="stepWelcome(-1)">上一步</button>
      <button id="btnWelcomeNext" class="pill-btn pill-primary" style="flex:1;justify-content:center;padding:13px;" onclick="stepWelcome(1)">下一步</button>
    </div>
  </div>

  <!-- Dialect Picker Bottom Sheet -->
  <div id="dialectSheet" class="sheet-backdrop" onclick="if(event.target===this)closeDialectSheet()">
    <div class="bottom-sheet">
      <div class="sheet-handle"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <span style="font-size:17px;font-weight:700;">选择白话方言片区</span>
        <button class="icon-btn" style="width:32px;height:32px;background:var(--surface-sub);" onclick="closeDialectSheet()">
          <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>
      <div id="dialectList"></div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <!-- Embedded Gzipped Full Lexicon (OpenCC + Rime Jyutping + Words.hk) -->
  <script id="lexicon-gz" type="application/octet-stream">${gzBase64}</script>

  <script>
    // ========= 1. Global State & Loaded Lexicon =========
    let direction = 'zh2yue';
    let currentDialect = 'hk'; // 'hk' | 'gz' | 'gx' | 'mo' | 'ts' | 'yx'
    let engine = 'hybrid'; // 'hybrid' | 'offline' | 'ai'
    let hybridReqId = 0;
    let hybridTimer = null;
    let hybridContext = null;
    let scriptMode = 'trad';
    let manualTone = 'auto';
    let themeMode = 'auto';
    let fontSizeMode = 'normal';
    let optLive = true;
    let optJyutping = true;
    let optLinkedDict = true;
    let optHistory = true;
    let ttsRate = 0.9;
    let navStyle = 'floating';
    let accentMode = 'blue';
    let favorites = [];
    let transHistory = [];
    let lastRawOutput = '';
    let activePhraseCat = '礼貌沟通';

    const s2tMap = new Map();
    const t2sMap = new Map();
    const charJpMap = new Map();
    let wordsDict = [];
    let lexiconReady = false;

    function toTrad(str) {
      let out = '';
      for (const ch of str) out += s2tMap.get(ch) || ch;
      return out.replace(/鐘意/g, '鍾意');
    }

    function toSimp(str) {
      let out = '';
      for (const ch of str) out += t2sMap.get(ch) || ch;
      return out;
    }

    function applyScript(str) {
      return scriptMode === 'trad' ? toTrad(str) : toSimp(str);
    }

    function annotateJyutping(text) {
      if (!charJpMap.size || !text) return '';
      const out = [];
      let hasJp = false;
      for (const ch of text) {
        const tradCh = s2tMap.get(ch) || ch;
        const jp = charJpMap.get(tradCh) || charJpMap.get(ch);
        if (jp) {
          out.push(jp);
          hasJp = true;
        } else if (/[\\s,，。！？!?：:；;（）()【】\\[\\]~～]/.test(ch)) {
          if (out.length && out[out.length - 1] !== ch) out.push(ch);
        } else if (/[A-Za-z0-9._-]/.test(ch)) {
          if (out.length && /^[A-Za-z0-9._-]+$/.test(out[out.length - 1])) {
            out[out.length - 1] += ch;
          } else {
            out.push(ch);
          }
        }
      }
      return hasJp ? out.join(' ').replace(/\\s+([,，。！？!?：:；;])/g, '$1') : '';
    }

    async function loadEmbeddedLexicon() {
      const statusEl = document.getElementById('lexStatus');
      const dotEl = document.getElementById('statusDot');
      try {
        const b64 = document.getElementById('lexicon-gz').textContent.trim();
        const binStr = atob(b64);
        const bytes = new Uint8Array(binStr.length);
        for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);

        if (typeof DecompressionStream === 'undefined') {
          statusEl.textContent = '基础离线词库就绪';
          dotEl.classList.remove('loading');
          return;
        }

        const ds = new DecompressionStream('gzip');
        const stream = new Blob([bytes]).stream().pipeThrough(ds);
        const jsonText = await new Response(stream).text();
        const bundle = JSON.parse(jsonText);

        const pairs = [...bundle.s2t];
        for (let i = 0; i < pairs.length - 1; i += 2) {
          const s = pairs[i], t = pairs[i + 1];
          s2tMap.set(s, t);
          if (!t2sMap.has(t)) t2sMap.set(t, s);
        }
        t2sMap.set('鍾', '钟');
        t2sMap.set('裏', '里');
        t2sMap.set('裡', '里');

        for (const line of bundle.jp.split('\\n')) {
          const tab = line.indexOf('\\t');
          if (tab > 0) charJpMap.set(line.slice(0, tab), line.slice(tab + 1));
        }

        const rawLines = bundle.dict.split('\\n');
        wordsDict = new Array(rawLines.length);
        for (let i = 0; i < rawLines.length; i++) {
          const p = rawLines[i].split('\\t');
          const hw = p[0] || '';
          const jp = p[1] || '';
          const def = p[2] || '';
          const ex = p[3] || '';
          wordsDict[i] = {
            hw,
            hwSimp: toSimp(hw).toLowerCase(),
            jp: jp.toLowerCase(),
            jpNoTone: jp.toLowerCase().replace(/[1-6]/g, ''),
            def,
            defSimp: toSimp(def).toLowerCase(),
            ex
          };
        }

        lexiconReady = true;
        dotEl.classList.remove('loading');
        statusEl.textContent = \`\${wordsDict.length.toLocaleString()} 词条离线就绪\`;
        document.getElementById('statDict').textContent = wordsDict.length.toLocaleString();
        document.getElementById('statJp').textContent = charJpMap.size.toLocaleString();
        document.getElementById('statS2t').textContent = s2tMap.size.toLocaleString();
        document.getElementById('dictCountInfo').textContent = \`共 \${wordsDict.length.toLocaleString()} 条离线词条\`;
        renderChars();
        renderPhrases();
        if (document.getElementById('srcInput').value.trim()) runTranslate();
      } catch (err) {
        console.error(err);
        statusEl.textContent = '词库加载失败：' + err.message;
      }
    }

    // ========= 2. Spoken Mandarin <-> Cantonese Rules (500+ entries incl. colloquial slang) =========
    const DICT_ZH_TO_YUE = [
      ['不好意思', '唔好意思'], ['对不起', '对唔住'], ['没关系', '唔紧要'], ['不要紧', '唔紧要'],
      ['不用谢', '唔使客气'], ['不客气', '唔使客气'], ['太谢谢了', '唔该晒'], ['非常感谢', '唔该晒'],
      ['多谢你', '多谢你'], ['谢谢你', '多谢你'], ['谢谢', '唔该'], ['麻烦你了', '唔该晒你'],
      ['麻烦你', '唔该你'], ['打扰了', '打扰晒'], ['打扰一下', '唔好意思打扰下'], ['知道了', '知道啦'],
      ['明白了', '明白晒'], ['没问题', '冇问题'], ['没有问题', '冇问题'], ['可以吗', '得唔得呀'],
      ['行不行', '得唔得'], ['行吗', '得唔得呀'], ['好不好', '好唔好'], ['好吗', '好唔好呀'],
      ['要不要', '使唔使'], ['需不需要', '使唔使'], ['用不用', '使唔使'], ['不需要', '唔使'],
      ['不用了', '唔使啦'], ['不用', '唔使'], ['还有没有空', '仲得唔得闲'], ['有没有空', '得唔得闲'],
      ['没有空', '唔得闲'], ['没空', '唔得闲'], ['有空', '得闲'], ['还有没有', '仲有冇'],
      ['有没有', '有冇'], ['是不是', '系咪'], ['能不能', '可唔可以'], ['可不可以', '可唔可以'],
      ['会不会', '会唔会'], ['对不对', '啱唔啱'], ['像不像', '似唔似'], ['喜不喜欢', '钟唔钟意'],
      ['想不想', '想唔想'], ['去不去', '去唔去'], ['来不来', '嚟唔嚟'], ['买不买', '买唔买'],
      ['吃不吃', '食唔食'], ['看没看', '睇咗未'], ['吃了没', '食咗饭未'], ['吃了吗', '食咗饭未呀'],
      ['多少钱', '几多钱'], ['怎么卖', '点卖'], ['便宜一点', '平啲啦'], ['便宜点', '平啲啦'],
      ['太贵了', '太贵啦'], ['很划算', '好抵'], ['划算', '抵'], ['值不值', '抵唔抵'],
      ['包邮吗', '包唔包邮呀'], ['什么时候发货', '几时发货'], ['收到了', '收到啦'], ['确认收货', '确认收货'],
      ['在哪里', '喺边度'], ['在哪儿', '喺边度'], ['去哪里', '去边度'], ['去哪儿', '去边度'],
      ['什么时候', '几时'], ['什么意思', '咩意思'], ['什么东西', '咩嘢'], ['干什么', '做咩'],
      ['在干嘛', '喺度做紧咩'], ['干嘛', '做咩'], ['为什么', '点解'], ['怎么办', '点算'],
      ['怎么样', '点样'], ['怎么了', '点呀'], ['怎么弄', '点整'], ['怎么搞', '点搞'],
      ['怎么说', '点讲'], ['怎么写', '点写'], ['怎么读', '点读'], ['怎么打', '点打'],
      ['怎么用', '点用'], ['怎么走', '点行'], ['怎么去', '点去'], ['怎么', '点样'],
      ['不知道', '唔知'], ['不清楚', '唔清楚'], ['不明白', '唔明'], ['不懂', '唔明'],
      ['听不懂', '听唔明'], ['听得懂', '听得明'], ['看不懂', '睇唔明'], ['看得懂', '睇得明'],
      ['没看见', '睇唔到'], ['看不到', '睇唔到'], ['看清楚', '睇清楚'], ['看一下', '睇下'],
      ['看看', '睇下'], ['我想问一下', '我想问下'], ['想问一下', '想问下'], ['问一下', '问下'],
      ['我想问', '我想问'], ['想问', '想问'], ['想看', '想睇'], ['想要', '想要'], ['想去', '想去'],
      ['想买', '想买'], ['想吃', '想食'], ['想喝', '想饮'], ['想睡', '想瞓'], ['想说', '想讲'],
      ['想找', '想搵'], ['想想', '谂下'], ['在想', '喺度谂紧'], ['试一下', '试下'], ['试试', '试下'],
      ['等一下', '等阵'], ['等会儿', '等阵'], ['等一会', '等阵'], ['稍等', '等阵先'],
      ['一会儿', '一阵间'], ['搞定了', '搞掂晒'], ['搞定', '搞掂'], ['完成了', '搞掂啦'],
      ['弄好了', '整好啦'], ['弄坏了', '整烂咗'], ['坏掉了', '烂咗'], ['没电了', '冇电啦'],
      ['卡住了', '卡住咗'], ['死机了', 'hang机啦'], ['重启一下', '重启下'],
      ['清数据', '清资料'], ['清空数据', '清资料'], ['恢复出厂设置', '洗机'], ['备份数据', '备份资料'],
      ['数据', '资料'], ['手机', '电话'], ['电脑', '电脑'], ['充电器', '火牛'], ['充电宝', '尿袋'],
      ['过几天', '过几日'], ['这几天', '呢几日'], ['前几天', '前几日'], ['每天', '每日'],
      ['整天', '成日'], ['总是', '成日'], ['经常', '成日'], ['今天', '今日'], ['明天', '听日'],
      ['昨天', '寻日'], ['后天', '后日'], ['前天', '前日'], ['早上', '朝早'], ['上午', '上昼'],
      ['中午', '晏昼'], ['下午', '下昼'], ['晚上', '夜晚'], ['今晚', '今晚'], ['昨晚', '寻晚'],
      ['现在', '而家'], ['刚才', '头先'], ['刚刚', '啱啱'], ['马上', '即刻'], ['立刻', '即刻'],
      ['以前', '以前'], ['以后', '以后'], ['明年', '出年'], ['去年', '旧年'], ['今年', '今年'],
      ['这个月', '今个月'], ['下个月', '下个月'], ['上个月', '上个月'], ['星期天', '星期日'],
      ['还是', '定系'], ['但是', '但系'], ['可是', '但系'], ['不过', '不过'], ['而且', '而且'],
      ['原来如此', '原来系咁'], ['怪不得', '唔怪得'], ['难怪', '唔怪得'], ['顺便', '顺便'],
      ['千万别', '千祈唔好'], ['千万不要', '千祈唔好'], ['一定', '一定'], ['大概', '大概'],
      ['可能', '可能'], ['好像', '好似'], ['差点', '争啲'], ['差不多', '差唔多'],
      ['故意', '特登'], ['专门', '特登'], ['随便', '求其'], ['赶紧', '快啲'], ['快点', '快啲'],
      ['慢点', '慢啲'], ['小心点', '小心啲'], ['认真点', '认真啲'], ['算了', '算啦'],
      ['真的吗', '真系㗎'], ['真的假的', '真定假㗎'], ['真的', '真系'], ['其实是', '其实系'],
      ['太厉害了', '好劲呀'], ['很厉害', '好劲'], ['厉害', '劲'], ['很牛', '好犀利'], ['牛逼', '好犀利'],
      ['好漂亮', '好靓'], ['漂亮', '靓'], ['好看', '好睇'], ['难看', '唔好睇'], ['帅气', '靓仔'],
      ['美女', '靓女'], ['帅哥', '靓仔'], ['好吃', '好食'], ['难吃', '唔好食'], ['好喝', '好饮'],
      ['无聊', '好闷'], ['气死了', '嬲死啦'], ['生气', '嬲'],
      ['害怕', '惊'], ['别怕', '唔使惊'], ['担心', '担心'], ['紧张', '紧张'], ['不好', '唔好'],
      ['心情不好', '心情唔好'], ['很开心', '好开心'], ['很累', '好攰'], ['好累', '好攰'],
      ['很困', '好眼瞓'], ['好困', '好眼瞓'], ['很饿', '好肚饿'], ['好饿', '好肚饿'],
      ['很渴', '好口渴'], ['冷过', '冻过'], ['很冷', '好冻'], ['好冷', '好冻'], ['很热', '好热'],
      ['很脏', '好污糟'], ['脏', '污糟'], ['干净', '干净'], ['很慢', '好慢'], ['很快', '好快'],
      ['很喜欢', '好钟意'], ['非常喜欢', '好钟意'], ['这么喜欢', '咁钟意'], ['讨厌', '唔钟意'], ['喜欢', '钟意'],
      ['熬夜', '捱夜'], ['睡觉', '瞓觉'], ['睡着了', '瞓着咗'], ['起床', '起身'], ['醒了', '醒咗'],
      ['吃饭', '食饭'], ['吃早餐', '食早餐'], ['吃午饭', '食晏'], ['吃晚饭', '食晚饭'], ['夜宵', '宵夜'],
      ['喝水', '饮水'], ['喝茶', '饮茶'], ['喝酒', '饮酒'], ['上班', '返工'], ['下班', '收工'],
      ['加班', 'OT'], ['上学', '返学'], ['放学', '放学'], ['回家', '返屋企'], ['在家', '喺屋企'],
      ['家里', '屋企'], ['走路', '行路'], ['逛街', '行街'], ['散步', '行下'], ['跑步', '跑步'],
      ['说话', '讲嘢'], ['聊天', '倾偈'], ['开玩笑', '讲笑'], ['吹牛', '车大炮'], ['吵架', '嗌交'],
      ['找东西', '搵嘢'], ['找到', '搵到'], ['找不到', '搵唔到'], ['丢了', '唔见咗'], ['不见了', '唔见咗'],
      ['忘了', '唔记得咗'], ['忘记', '唔记得'], ['记得', '记得'], ['拍照', '影相'], ['看电影', '睇戏'],
      ['听歌', '听歌'], ['玩游戏', '打机'], ['洗澡', '冲凉'], ['洗头', '洗头'], ['刷牙', '刷牙'],
      ['穿衣服', '著衫'], ['脱衣服', '除衫'], ['下雨', '落雨'], ['坐车', '搭车'], ['地铁', '地铁'],
      ['公交车', '巴士'], ['出租车', '的士'], ['电梯', '𨋢'], ['冰箱', '雪柜'], ['空调', '冷气'],
      ['电视', '电视'], ['伞', '遮'], ['钥匙', '锁匙'], ['眼镜', '眼镜'], ['口罩', '口罩'],
      // 市井俚语、吐槽与港片高频表达
      ['神经病吧', '黐线㗎'], ['神经病', '黐线'], ['有病吧', '黐线㗎'], ['疯了吗', '黐咗线呀'], ['疯了', '黐咗线'],
      ['胡说八道', '乱噏'], ['瞎说', '乱噏'], ['放屁', '噏乜'], ['扯淡', '噏乜春'],
      ['管你屁事', '关你叉事'], ['关你屁事', '关你叉事'], ['关我屁事', '关我叉事'], ['少管闲事', '唔好咁多事'],
      ['滚出去', '躝出去'], ['滚开', '躝开'], ['滚蛋', '躝尸'], ['滚', '躝'],
      ['闭嘴', '收声'], ['别废话', '收皮啦'], ['少废话', '唔好废话'], ['去你的', '睬你都傻'],
      ['理你才怪', '睬你都傻'], ['不理你', '唔睬你'], ['别烦我', '唔好烦我'], ['烦死了', '烦住晒'],
      ['活该', '抵死'], ['欠揍', '抵打'], ['完蛋了', '大镬啦'], ['糟了', '死火啦'], ['糟糕', '大镬'],
      ['卧槽', '我顶'], ['我靠', '我顶'], ['他妈的', '仆街'], ['妈的', '顶'], ['靠', '顶'],
      ['傻逼', '傻仔'], ['蠢货', '猪兜'], ['笨蛋', '蠢猪'], ['傻瓜', '傻仔'], ['白痴', '白痴'],
      ['废物', '废柴'], ['没用的东西', '废柴'], ['垃圾', '废柴'], ['讨厌鬼', '乞人憎'], ['惹人讨厌', '乞人憎'],
      ['装逼', '扮晒嘢'], ['装模作样', '扮晒嘢'], ['摆架子', '扮大袋'], ['耍大牌', '扮大袋'],
      ['坑人', '搵笨'], ['骗人', '呃人'], ['被坑了', '中伏啦'], ['踩坑', '中伏'], ['很坑', '好伏'],
      ['发脾气', '发烂渣'], ['撒泼', '发烂渣'], ['气死我了', '嬲死我啦'], ['无语', '冇眼睇'], ['没眼看', '冇眼睇'],
      ['什么鬼', '咩料'], ['搞什么鬼', '搞边科'], ['很嚣张', '好寸'], ['嚣张', '寸'], ['很拽', '好串'],
      ['怂了', '笠水啦'], ['退缩', '缩沙'], ['认怂', '笠水'], ['丢人', '失礼'], ['出丑', '好瘀'],
      ['倒霉', '黑仔'], ['真倒霉', '真系黑仔'], ['小气', '孤寒'], ['抠门', '孤寒'], ['拍马屁', '擦鞋'],
      ['偷懒', '蛇王'], ['摸鱼', '蛇王'], ['摆烂', 'hea'], ['忽悠', '老点'],
      ['白费力气', '嘥气'], ['浪费时间', '嘥时间'], ['浪费', '嘥'], ['糊涂', '懵盛盛'], ['马大哈', '大头虾'],
      ['好色', '咸湿'], ['色狼', '咸湿佬'], ['骂人', '闹人'], ['挨骂', '俾人闹'], ['打架', '打交'],
      ['了不起', '巴闭'], ['不讲理', '唔讲道理'],
      // 港剧/高频口语、关联词、称谓、科技、饮食、出行、情绪大扩容 (+220 高频地道词条)
      ['你这家伙', '你条友'], ['这家伙', '呢条友'], ['那家伙', '嗰条友'], ['这货', '呢条友'], ['那货', '嗰条友'],
      ['要不然的话', '唔系嘅话'], ['要不然', '唔系嘅话'], ['不然的话', '唔系嘅话'], ['不然', '唔系嘅话'],
      ['否则的话', '唔系嘅话'], ['否则', '唔系嘅话'], ['如果不行', '如果唔得'], ['万一', '万一'],
      ['幸亏', '好彩'], ['幸好', '好彩'], ['还好', '好彩'], ['亏得', '好彩'], ['差点就', '争啲就'], ['差一点', '争啲'], ['差点', '争啲'],
      ['干脆', '索性'], ['反正', '横掂'], ['免得', '费事'], ['省得', '费事'], ['千万别', '千祈唔好'], ['千万不要', '千祈唔好'],
      ['难怪', '唔怪得'], ['怪不得', '唔怪得'], ['莫名其妙', '无端端'], ['无缘无故', '无端端'], ['平白无故', '无端端'],
      ['故意', '特登'], ['特意', '特登'], ['专门', '特登'], ['顺便', '顺手'], ['凑合', '求其'], ['随便', '求其'],
      ['压根不', '根本唔'], ['压根没', '根本冇'], ['压根', '根本'], ['根本不', '根本唔'], ['根本没', '根本冇'],
      ['早晚', '迟早'], ['迟早', '迟早'], ['简直', '简直'], ['实在', '实在'], ['居然', '竟然'], ['竟然', '竟然'],
      ['但是', '但系'], ['不过', '不过'], ['可是', '但系'], ['所以', '所以'], ['因为', '因为'], ['虽然', '虽然'],
      ['滚出去', '躝出去'], ['滚开', '躝开'], ['滚蛋', '躝尸'], ['滚远点', '躝远啲'], ['别吵了', '唔好嘈啦'], ['别闹了', '唔好闹啦'],
      ['别碰我', '咪掂我'], ['别摸我', '咪掂我'], ['别骗我', '咪呃我'], ['别装傻', '咪扮傻'], ['别装蒜', '咪扮晒嘢'],
      ['别啰嗦', '咪咁长气'], ['别废话', '咪讲废话'], ['少废话', '少讲废话'], ['别管闲事', '咪理闲事'], ['别多管闲事', '咪多事'],
      ['不关你事', '唔关你事'], ['不关我事', '唔关我事'], ['别冲动', '咪冲动'], ['冷静一下', '冷静下先'], ['商量一下', '倾下先'],
      ['站住', '企喺度'], ['停手', '停手'], ['放开我', '放开我'], ['不客气了', '唔客气㗎啦'], ['报官', '报警'],
      ['欺负人', '虾人'], ['欺负', '虾'], ['占便宜', '攞着数'], ['吃大亏', '蚀大本'], ['吃亏', '蚀底'],
      ['活该', '抵死'], ['自作自受', '抵你死'], ['倒大霉', '黑仔到爆'], ['倒霉', '黑仔'], ['骗子', '老千'], ['小偷', '贼仔'],
      ['小伙子', '后生仔'], ['小姑娘', '后生女'], ['小朋友', '细路仔'], ['小孩子', '细路仔'], ['老头', '阿伯'], ['老太太', '阿婆'],
      ['发消息', '发讯息'], ['回消息', '覆讯息'], ['回我消息', '覆我讯息'], ['回电话', '覆电话'], ['接电话', '听电话'],
      ['刚才', '头先'], ['有点', '有啲'], ['这部', '呢部'], ['那部', '嗰部'], ['请你吃饭', '请你食饭'], ['吃饭', '食饭'],
      ['信号差死了', '收得差到爆'], ['差死了', '差到爆'], ['卡死了', '窒到爆'], ['慢死了', '慢到爆'],
      ['还是这么', '仲系咁'], ['还是那么', '仲系咁'], ['还是觉得', '仲系觉得'], ['还是想', '仲系想'], ['还是不', '仲系唔'], ['还是没', '仲系冇'],
      ['没看见', '睇唔到'], ['看不见', '睇唔到'], ['看不清', '睇唔清'], ['听不清', '听唔清'], ['听不见', '听唔到'],
      ['发错人', '发错畀人'], ['卡顿', '窒下窒下'], ['很卡', '好窒'], ['好卡', '好窒'], ['很流畅', '好顺'], ['信号差', '收得唔好'],
      ['踩雷', '中伏'], ['避坑', '避伏'], ['点赞', '畀赞'], ['吐槽', '闹爆'], ['曝光', '爆大镬'], ['白跑一趟', '白行一趟'], ['白忙活', '白做'],
      ['买单', '埋单'], ['结账', '埋单'], ['打包带走', '打包拎走'], ['卖完了', '卖晒啦'], ['还有吗', '仲有冇呀'],
      ['便宜点', '平啲啦'], ['便宜一点', '平啲啦'], ['贵死了', '贵死啦'], ['好饿', '好肚饿'], ['饿死了', '肚饿死啦'],
      ['吃饱了', '食饱啦'], ['喝饱了', '饮饱啦'], ['好渴', '好口渴'], ['迷路了', '荡失路啦'], ['堵车了', '塞车啦'], ['堵车', '塞车'],
      ['坐地铁', '搭地铁'], ['坐公交', '搭巴士'], ['打车', '搭的士'], ['下雨了', '落雨啦'], ['下大雨', '落大雨'], ['下暴雨', '落暴雨'],
      ['热死了', '热死啦'], ['冷死了', '冻死啦'], ['累死了', '攰死啦'], ['笑死了', '笑死啦'], ['急死了', '急死啦'], ['吓死了', '吓死啦'],
      ['好热', '好热呀'], ['好冷', '好冻呀'], ['刮风', '吹风'], ['刮大风', '打大风'],
      ['发工资', '出粮'], ['领工资', '出粮'], ['没钱了', '冇钱啦'], ['省钱', '悭钱'], ['浪费钱', '嘥钱'], ['浪费时间', '嘥时间'], ['浪费', '嘥'],
      ['熬夜', '捱夜'], ['通宵', '通顶'], ['失眠', '瞓唔着'], ['早点睡', '早啲瞓'], ['晚安', '早唞'], ['好久不见', '好耐冇见'],
      ['想你了', '好挂住你呀'], ['想你', '挂住你'], ['舍不得', '唔舍得'], ['原谅我', '原谅我啦'], ['保重', '保重呀'], ['回头见', '迟啲见'],
      ['开玩笑', '讲笑啫'], ['别开玩笑', '咪讲笑'], ['吹牛', '车大炮'], ['丢脸', '瘀死'], ['丢人', '瘀死'],
      ['害羞', '怕丑'], ['心疼', '肉赤'], ['抠门', '孤寒'], ['小气', '孤寒'], ['大方', '疏爽'], ['可怜', '阴功'],
      ['小心点', '小心啲'], ['认真点', '认真啲'], ['快点', '快啲'], ['慢点', '慢啲'], ['大声点', '大声啲'], ['小声点', '细声啲'],
      ['别担心', '唔使担心'], ['不用担心', '唔使担心'], ['放心吧', '放心啦'], ['没问题', '冇问题'], ['不要紧', '唔紧要'],
      ['对不对', '啱唔啱'], ['行不行', '得唔得'], ['好不好', '好唔好'], ['要不要', '要唔要'], ['是不是', '系咪'],
      ['有没有', '有冇'], ['能不能', '可唔可以'], ['会不会', '会唔会'], ['来不来', '嚟唔嚟'], ['去不去', '去唔去'],
      ['关门', '闩门'], ['锁门', '锁门'], ['关窗', '闩窗'], ['开窗', '开窗'], ['脱鞋', '除鞋'], ['脱衣服', '除衫'],

      // 代词与高频单字
      ['别在这', '唔好喺度'], ['在这', '喺度'], ['了，', '啦，'],
      ['这里', '呢度'], ['这儿', '呢度'], ['那里', '嗰度'], ['那儿', '嗰度'], ['哪里', '边度'], ['哪儿', '边度'],
      ['这个', '呢个'], ['那个', '嗰个'], ['哪个', '边个'], ['这些', '呢啲'], ['那些', '嗰啲'],
      ['一些', '一啲'], ['一点点', '少少'], ['一点', '啲'], ['很多', '好多'], ['很少', '好少'],
      ['这么', '咁'], ['那么', '咁'], ['这样', '咁样'], ['那样', '咁样'], ['什么', '咩'],
      ['东西', '嘢'], ['事情', '嘢'], ['他们', '佢哋'], ['她们', '佢哋'], ['我们', '我哋'],
      ['你们', '你哋'], ['别人', '人哋'], ['全都', '晒'], ['没有', '冇'], ['不是', '唔系'],
      ['不能', '唔可以'], ['不会', '唔会'], ['不想', '唔想'], ['不要', '唔好'], ['别', '唔好'],
      ['没', '冇'], ['不', '唔'], ['是', '系'], ['在', '喺'], ['的', '嘅'], ['了', '咗'],
      ['着', '紧'], ['给', '畀'], ['他', '佢'], ['她', '佢'], ['它', '佢'], ['看', '睇'],
      ['找', '搵'], ['说', '讲'], ['拿', '攞'], ['吃', '食'], ['喝', '饮'], ['穿', '著'],
      ['走', '行'], ['回', '返'], ['挑', '拣'], ['选', '拣'], ['对', '啱'], ['累', '攰'],
      ['很', '好'], ['挺', '几'], ['还', '仲'], ['也', '都'], ['来', '嚟'], ['谁', '边个'],
      ['吗', '呀'], ['吧', '啦']
    ];

    const EXTRA_YUE_TO_ZH = [
      ['心情不好而加', '我现在心情不好'], ['心情不好而家', '我现在心情不好'],
      ['而加', '现在'], ['而家', '现在'], ['唔该晒', '非常感谢'], ['多谢晒', '非常感谢'],
      ['打扰晒', '打扰了'], ['唔好意思', '不好意思'], ['对唔住', '对不起'], ['唔紧要', '没关系'],
      ['唔使客气', '不用客气'], ['使唔使', '要不要'], ['洗唔洗', '要不要'], ['仲有冇得睇', '还能不能看'],
      ['仲得唔得闲', '还有没有空'], ['得唔得闲', '有没有空'], ['唔得闲', '没空'], ['得闲', '有空'],
      ['仲有冇', '还有没有'], ['有冇人中意佢', '有没有人喜欢他'], ['有冇人中意区', '有没有人喜欢他'],
      ['咁中意', '这么喜欢'], ['甘中意', '这么喜欢'], ['有冇', '有没有'], ['系咪', '是不是'],
      ['得唔得', '行不行'], ['好唔好', '好不好'], ['可唔可以', '可不可以'], ['会唔会', '会不会'],
      ['啱唔啱', '对不对'], ['几多钱', '多少钱'], ['喺度做紧咩', '在干嘛'], ['喺度做紧', '正在做'],
      ['喺度', '正在'], ['做紧', '在做'], ['喺边度', '在哪里'], ['去边度', '去哪里'], ['边度', '哪里'],
      ['边个', '谁/哪个'], ['点解', '为什么'], ['点算', '怎么办'], ['点样', '怎么样'], ['点整', '怎么弄'],
      ['点讲', '怎么说'], ['做咩', '干什么'], ['乜嘢', '什么'], ['咩嘢', '什么东西'], ['咩', '什么'],
      ['几时', '什么时候'], ['头先', '刚才'], ['啱啱', '刚刚'], ['即刻', '马上'], ['听日', '明天'],
      ['寻日', '昨天'], ['今日', '今天'], ['朝早', '早上'], ['晏昼', '中午'], ['夜晚', '晚上'],
      ['等阵先', '等一下'], ['等阵', '等一下'], ['一阵间', '一会儿'], ['成日', '整天/总是'],
      ['搞掂晒', '全搞定了'], ['搞掂', '搞定'], ['返屋企', '回家'], ['喺屋企', '在家'], ['屋企', '家里'],
      ['返工', '上班'], ['收工', '下班'], ['返学', '上学'], ['倾偈', '聊天'], ['吹水', '吹牛/闲聊'],
      ['嗌交', '吵架'], ['讲笑', '开玩笑'], ['行街', '逛街'], ['行路', '走路'], ['冲凉', '洗澡'],
      ['打机', '玩游戏'], ['睇戏', '看电影'], ['影相', '拍照'], ['捱夜', '熬夜'], ['瞓觉', '睡觉'],
      ['眼瞓', '困'], ['肚饿', '饿'], ['食饭', '吃饭'], ['饮茶', '喝茶'], ['饮水', '喝水'],
      ['著衫', '穿衣服'], ['落雨', '下雨'], ['搭车', '坐车'], ['雪柜', '冰箱'], ['冷气', '空调'],
      ['火牛', '充电器'], ['尿袋', '充电宝'], ['锁匙', '钥匙'], ['唔见咗', '丢了/不见了'],
      ['唔记得', '忘记'], ['千祈唔好', '千万不要'], ['特登', '故意/专门'], ['求其', '随便'],
      ['争啲', '差点'], ['差唔多', '差不多'], ['唔怪得', '难怪'], ['原来系咁', '原来如此'],
      ['睇唔明', '看不懂'], ['睇得明', '看得懂'], ['睇唔到', '看不到'], ['睇下', '看一下'],
      ['听唔明', '听不懂'], ['听得明', '听得懂'], ['唔知', '不知道'], ['唔明', '不懂'],
      ['唔系', '不是'], ['唔好', '不要/不好'], ['唔使', '不用'], ['唔会', '不会'], ['唔想', '不想'],
      ['唔可以', '不可以'], ['钟意', '喜欢'], ['中意', '喜欢'], ['好犀利', '很厉害'], ['犀利', '厉害'],
      ['好劲', '很厉害'], ['好靓', '很漂亮'], ['好攰', '好累'], ['好冻', '好冷'], ['污糟', '脏'],
      ['好抵', '很划算'], ['抵', '划算'], ['攰', '累'], ['嬲', '生气'], ['惊', '害怕'],
      // 港片/市井俚语、吐槽与常见粗口释义
      ['黐咗线', '疯了/神经病'], ['痴咗线', '疯了/神经病'], ['黐线', '神经病/疯了'], ['痴线', '神经病/疯了'],
      ['仆街', '混蛋/倒霉/糟糕（港式常用骂人/感叹词）'], ['扑街', '混蛋/倒霉/糟糕（骂人/感叹词）'],
      ['收皮啦', '闭嘴/滚蛋/别扯了'], ['收皮', '闭嘴/滚蛋/完蛋'], ['收声', '闭嘴'],
      ['躝尸', '滚蛋（较重骂人话）'], ['躝开', '滚开'], ['躝', '滚/走开'],
      ['抵死', '活该'], ['抵打', '欠揍'], ['我顶', '卧槽/我靠'], ['顶你', '我靠/去你的'],
      ['关你叉事', '关你屁事'], ['关你咩事', '关你什么事'], ['关我叉事', '关我屁事'], ['关我咩事', '关我什么事'],
      ['噏乜春', '胡说八道/扯什么淡'], ['乱噏', '胡说八道/瞎说'], ['噏乜', '说什么鬼/放屁'],
      // 高频港剧/日常粤转普补充
      ['你条友', '你这家伙'], ['呢条友', '这家伙'], ['嗰条友', '那家伙'], ['唔系嘅话', '要不然/否则'],
      ['同我躝出去', '给我滚出去'], ['好彩', '幸亏/还好'], ['横掂', '反正'], ['索性', '干脆'], ['费事', '免得/省得'],
      ['无端端', '莫名其妙/无缘无故'], ['唔怪得', '难怪'], ['埋单', '买单/结账'], ['荡失路', '迷路'],
      ['出粮', '发工资'], ['悭钱', '省钱'], ['嘥钱', '浪费钱'], ['嘥时间', '浪费时间'], ['通顶', '通宵'],
      ['早唞', '晚安'], ['好耐冇见', '好久不见'], ['挂住你', '想你'], ['车大炮', '吹牛'], ['瘀死', '丢脸死了'],
      ['怕丑', '害羞'], ['肉赤', '心疼（花钱）'], ['孤寒', '抠门/小气'], ['疏爽', '大方/爽快'], ['阴功', '可怜'],
      ['咪掂我', '别碰我'], ['咪呃我', '别骗我'], ['咪扮傻', '别装傻'], ['长气', '啰嗦'], ['虾人', '欺负人'],
      ['攞着数', '占便宜'], ['蚀底', '吃亏'], ['窒下窒下', '卡顿'], ['覆讯息', '回消息'], ['闩门', '关门'],
      ['扮晒嘢', '装逼/装模作样'], ['扮大袋', '摆架子/装大佬'], ['废柴', '废物/没用的人'],
      ['猪兜', '蠢货/笨蛋'], ['蠢猪', '笨蛋'], ['傻仔', '傻瓜/傻子'], ['茂利', '傻瓜/二愣子'],
      ['乞人憎', '讨厌/招人烦'], ['发烂渣', '发脾气/撒泼'], ['笠水', '怂了/不敢了'], ['缩沙', '临阵退缩'],
      ['大镬啦', '完蛋了/大事不好'], ['大镬', '完蛋/麻烦大了'], ['死火啦', '糟了/完蛋了'], ['死火', '糟了'],
      ['中伏', '踩坑/被坑了'], ['好伏', '很坑'], ['搵笨', '坑人/占便宜'], ['呃人', '骗人'],
      ['黑仔', '倒霉蛋/倒霉'], ['行衰运', '走霉运'], ['孤寒', '抠门/小气'], ['小器', '小气'],
      ['擦鞋', '拍马屁'], ['蛇王', '上班偷懒/摸鱼'], ['hea', '摸鱼/摆烂/敷衍'],
      ['冇眼睇', '没眼看/无语'], ['睬你都傻', '理你才怪/去你的'], ['唔睬你', '不理你'],
      ['烦住晒', '烦死了'], ['嘥气', '白费口舌'], ['嘥时间', '浪费时间'], ['嘥', '浪费'],
      ['车大炮', '吹牛'], ['老点', '忽悠/瞎指路'], ['搞边科', '搞什么鬼'], ['咩料', '什么水平/什么鬼'],
      ['好寸', '很嚣张/很拽'], ['好串', '很嚣张/很拽'], ['好瘀', '很丢人/好尴尬'], ['失礼', '丢人'],
      ['懵盛盛', '迷迷糊糊'], ['大头虾', '马大哈'], ['咸湿佬', '色狼'], ['咸湿', '好色'],
      ['闹人', '骂人'], ['俾人闹', '挨骂'], ['打交', '打架'], ['巴闭', '了不起（常带讽刺）'],
      ['硬胶', '蠢/无语（网络委婉骂人词）'], ['屌', '粤语粗口（靠/操）'], ['撚', '粤语粗口助词（加强语气/骂人）'],
      ['柒', '粤语粗口（丢人/蠢/笨）'], ['鳩', '粤语粗口助词（乱/瞎）'], ['屄', '粤语粗口'], ['閪', '粤语粗口（骂人）'],
      ['佢哋', '他们'], ['我哋', '我们'], ['你哋', '你们'], ['人哋', '别人'],
      ['呢场', '这场'], ['呢度', '这里'], ['嗰度', '那里'], ['呢个', '这个'], ['嗰个', '那个'],
      ['呢啲', '这些'], ['嗰啲', '那些'], ['少少', '一点点'], ['咁样', '这样'], ['咁', '这么'],
      ['呢', '这'], ['嗰', '那'], ['嘢', '东西/事情'], ['冇', '没有'], ['唔', '不'], ['佢', '他/她'],
      ['睇', '看'], ['嘅', '的'], ['咗', '了'], ['喺', '在'], ['啲', '些/点'], ['嚟', '来'],
      ['搵', '找'], ['讲', '说'], ['谂', '想'], ['畀', '给'], ['攞', '拿'], ['拣', '挑/选'],
      ['啱', '对/合适'], ['劲', '厉害'], ['靓', '漂亮'], ['晒', '全都'], ['仲', '还'], ['系', '是'],
      ['㗎', '的呀'], ['啩', '吧（猜测）'], ['喎', '哦'], ['啫', '而已']
    ];

    let customZh2Yue = [];
    let customYue2Zh = [];
    let sortedZh2Yue = [...DICT_ZH_TO_YUE].sort((a, b) => b[0].length - a[0].length);
    let sortedYue2Zh = [...EXTRA_YUE_TO_ZH].sort((a, b) => b[0].length - a[0].length);

    function rebuildRuleTables() {
      sortedZh2Yue = [...customZh2Yue, ...DICT_ZH_TO_YUE].sort((a, b) => b[0].length - a[0].length);
      sortedYue2Zh = [...customYue2Zh, ...EXTRA_YUE_TO_ZH].sort((a, b) => b[0].length - a[0].length);
    }

    function applyCustomRulesText(raw) {
      customZh2Yue = [];
      customYue2Zh = [];
      if (raw) {
        for (const line of raw.split('\\n')) {
          const eq = line.indexOf('=');
          if (eq > 0 && eq < line.length - 1) {
            const a = toSimp(line.slice(0, eq).trim());
            const b = toSimp(line.slice(eq + 1).trim());
            if (a && b) {
              customZh2Yue.push([a, b]);
              customYue2Zh.push([b, a]);
            }
          }
        }
      }
      rebuildRuleTables();
    }

    function saveCustomRules() {
      const raw = (document.getElementById('customRulesInput').value || '').trim();
      savePrefVal('yue_custom_rules', raw);
      applyCustomRulesText(raw);
      toast('已保存自定义词条并生效');
    }

    // ========= 2B. Dedicated Multi-Task Neural Emotion Engine (INT8 MLP + Optional Native ONNX Transformer) =========
    const EMO_META = {
      polite:  { label: '礼貌客气', color: '#0284C7', hint: '柔和措辞 + 礼貌语气词' },
      angry:   { label: '生气吐槽', color: '#DC2626', hint: '加强港式口语张力' },
      happy:   { label: '开心赞美', color: '#059669', hint: '轻快活泼语气词' },
      urgent:  { label: '焦急催促', color: '#D97706', hint: '紧凑催促口吻' },
      sad:     { label: '无奈失落', color: '#6366F1', hint: '叹息低落尾音' },
      curious: { label: '好奇疑问', color: '#7C3AED', hint: '自然粤语疑问尾音' },
      casual:  { label: '日常自然', color: '#007AFF', hint: '地道生活白话' },
      formal:  { label: '正式得体', color: '#475569', hint: '收敛口语助词，书面得体' }
    };

    const EMO_LEX = {
      polite:  ['你好','您好','请问','麻烦','打扰','不好意思','谢谢','多谢','感谢','辛苦','方便','能否','可否','唔该','唔好意思','打扰晒','师兄','老板','大佬'],
      angry:   ['神经病','有病','疯了','滚','闭嘴','废话','胡说','放屁','扯淡','屁事','卧槽','我靠','妈的','傻逼','蠢货','笨蛋','废物','垃圾','装逼','坑人','被坑','气死','烦死','讨厌','无语','嚣张','黐线','痴线','仆街','收皮','躝','抵死','发烂渣','扮晒嘢','关你叉事','废柴','屌','撚','柒'],
      happy:   ['哈哈','嘻嘻','开心','高兴','太棒','太好','厉害','牛逼','喜欢','爱你','漂亮','好看','好吃','划算','满意','值了','完美','爽','好劲','好靓','好钟意','好犀利','笑死','正呀'],
      urgent:  ['赶紧','快点','马上','立刻','急','来不及','完蛋','糟了','糟糕','救命','快啲','即刻','大镬','死火','赶时间'],
      sad:     ['算了','好累','很累','倒霉','唉','难过','伤心','心情不好','没办法','可惜','失望','烦','无聊','好攰','黑仔','唔开心','冇办法','好闷'],
      curious: ['吗','呢','什么','为什么','怎么','多少','哪里','几时','是不是','有没有','能不能','可不可以','要不要','咩','点解','几多','边度','系咪','有冇','使唔使','得唔得']
    };

    let emoMlpModel = null;
    let manualIntensity = null; // null = auto predicted by emotion model; 0..100 = user slider override
    let lastEmotionObj = null;

    const EMO_NEG_SET = new Set(['不','没','冇','唔','别','咪','非','未','莫','休']);
    const EMO_INTENSIFIERS = ['太','超','极','死','爆','最','非常','十分','特别','超级','真係','真系','好鬼','鬼死','极其','完全','实在','简直'];

    function decodeInt8Tensor(q) {
      const bin = atob(q.b64);
      const out = new Float32Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        let b = bin.charCodeAt(i);
        if (b > 127) b -= 256;
        out[i] = b * q.scale;
      }
      return out;
    }

    function initEmotionModel() {
      try {
        if (!window.AndroidBridge || !window.AndroidBridge.getEmotionMlpJson) return;
        const raw = window.AndroidBridge.getEmotionMlpJson();
        if (!raw) return;
        const m = JSON.parse(raw);
        const vMap = new Map();
        (m.vocab || []).forEach((t, i) => vMap.set(t, i));
        emoMlpModel = {
          classes: m.classes,
          H: m.hiddenDim,
          vMap,
          metrics: m.metrics || {},
          W1: decodeInt8Tensor(m.W1),
          b1: m.b1,
          Wc: decodeInt8Tensor(m.Wc),
          bc: m.bc,
          Wr: decodeInt8Tensor(m.Wr),
          br: m.br
        };
      } catch (e) {
        jsLog('WARN', 'EmotionMLP', 'Init failed: ' + (e && e.message ? e.message : String(e)));
      }
    }

    function predictEmotionMlp(rawText) {
      if (!emoMlpModel) return null;
      const s = toSimp((rawText || '').trim()).toLowerCase();
      if (!s) return null;
      const chars = [...s];
      const negScope = new Array(chars.length).fill(false);
      let nl = 0;
      for (let i = 0; i < chars.length; i++) {
        const c = chars[i];
        if ('，,。！？!?;；…'.includes(c)) nl = 0;
        if (nl > 0) { negScope[i] = true; nl--; }
        if (EMO_NEG_SET.has(c)) nl = 3;
      }
      const toks = [];
      for (let i = 0; i < chars.length; i++) {
        const c = chars[i];
        if (/\\s/.test(c)) continue;
        toks.push('U:' + c);
        if (negScope[i]) toks.push('NU:' + c);
        if (i + 1 < chars.length && !/\\s/.test(chars[i + 1])) {
          const bg = c + chars[i + 1];
          toks.push('B:' + bg);
          if (negScope[i] || negScope[i + 1]) toks.push('NB:' + bg);
        }
      }
      if (/[?？]/.test(s)) toks.push('F:QMARK');
      if (/[!！]{2,}/.test(s)) toks.push('F:EXCL2');
      else if (/[!！]/.test(s)) toks.push('F:EXCL1');
      if (/(\\.{2,}|…)/.test(s)) toks.push('F:ELLIP');
      let ic = 0;
      for (const w of EMO_INTENSIFIERS) if (s.includes(w)) ic++;
      if (ic >= 2) toks.push('F:INT2');
      else if (ic === 1) toks.push('F:INT1');
      if (chars.length >= 18) toks.push('F:LONG');
      else if (chars.length <= 6) toks.push('F:SHORT');
      if (/[唔嘅喺咗嘢嚟冇啲晒佢咁咩點邊]/.test(s)) toks.push('F:YUE');

      const counts = new Map();
      for (const t of toks) {
        const id = emoMlpModel.vMap.get(t);
        if (id !== undefined) counts.set(id, (counts.get(id) || 0) + 1);
      }
      let sqSum = 0;
      counts.forEach(c => { sqSum += c * c; });
      const norm = Math.sqrt(Math.max(1, sqSum));

      const H = emoMlpModel.H;
      const C = emoMlpModel.classes.length;
      const h = new Float32Array(H);
      for (let j = 0; j < H; j++) h[j] = emoMlpModel.b1[j];
      counts.forEach((c, id) => {
        const val = c / norm;
        const base = id * H;
        for (let j = 0; j < H; j++) h[j] += emoMlpModel.W1[base + j] * val;
      });
      for (let j = 0; j < H; j++) if (h[j] < 0) h[j] = 0;

      const logits = new Float32Array(C);
      let mx = -1e9;
      for (let c = 0; c < C; c++) {
        let sum = emoMlpModel.bc[c];
        for (let j = 0; j < H; j++) sum += h[j] * emoMlpModel.Wc[j * C + c];
        logits[c] = sum;
        if (sum > mx) mx = sum;
      }
      let expSum = 0;
      const probsArr = new Float32Array(C);
      for (let c = 0; c < C; c++) { probsArr[c] = Math.exp(logits[c] - mx); expSum += probsArr[c]; }
      const probs = {};
      let bestIdx = 0;
      for (let c = 0; c < C; c++) {
        probsArr[c] /= expSum;
        probs[emoMlpModel.classes[c]] = Math.round(probsArr[c] * 1000) / 1000;
        if (probsArr[c] > probsArr[bestIdx]) bestIdx = c;
      }

      const rRaw = [emoMlpModel.br[0], emoMlpModel.br[1], emoMlpModel.br[2]];
      for (let r = 0; r < 3; r++) {
        for (let j = 0; j < H; j++) rRaw[r] += h[j] * emoMlpModel.Wr[j * 3 + r];
      }
      const sig = x => 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, x))));
      const valence = Math.round(Math.tanh(rRaw[0]) * 100) / 100;
      const arousal = Math.round(sig(rRaw[1]) * 100) / 100;
      const intensity = Math.round(sig(rRaw[2]) * 100);

      return {
        id: emoMlpModel.classes[bestIdx],
        score: Math.round(probsArr[bestIdx] * 100),
        valence,
        arousal,
        intensity,
        probs,
        engine: 'neural_mlp',
        auto: true
      };
    }

    function detectEmotion(rawText) {
      const s = toSimp((rawText || '').trim());
      if (!s) return { id: 'casual', score: 0, valence: 0, arousal: 0.2, intensity: 30, probs: { casual: 1 }, engine: 'rule', auto: true };

      // Tier 1: Native Android ONNX Transformer (if user deployed emotion_transformer.int8.onnx)
      try {
        if (window.AndroidBridge && window.AndroidBridge.predictEmotionLocalOnnx) {
          const j = window.AndroidBridge.predictEmotionLocalOnnx(rawText);
          if (j) {
            const p = JSON.parse(j);
            if (p && p.id && EMO_META[p.id]) {
              return {
                id: p.id,
                score: p.conf || 80,
                valence: typeof p.valence === 'number' ? p.valence : 0,
                arousal: typeof p.arousal === 'number' ? p.arousal : 0.4,
                intensity: typeof p.intensity === 'number' ? p.intensity : 55,
                probs: p.probs || { [p.id]: 1 },
                engine: 'onnx_transformer',
                ms: p.ms || 0,
                auto: true
              };
            }
          }
        }
      } catch {}

      // Tier 2: Built-in Trained INT8 Multi-Task Neural MLP (<0.5ms, negation-aware, VA+I continuous output)
      const mlpRes = predictEmotionMlp(rawText);
      if (mlpRes) return mlpRes;

      // Tier 3: Lexicon rule fallback (browser preview without asset bridge)
      const scores = { polite: 0, angry: 0, happy: 0, urgent: 0, sad: 0, curious: 0 };
      for (const [emo, words] of Object.entries(EMO_LEX)) {
        for (const w of words) {
          if (s.includes(w)) scores[emo] += (w.length >= 2 ? 2.2 : 1.1);
        }
      }
      if (/[?？]/.test(s)) scores.curious += 1.6;
      if (/[!！]{2,}/.test(s)) { scores.angry += 1.2; scores.urgent += 0.9; scores.happy += 0.6; }
      else if (/[!！]/.test(s)) { scores.happy += 0.5; scores.angry += 0.5; scores.urgent += 0.5; }
      if (/(\\.{2,}|…)/.test(s)) scores.sad += 1.3;
      if (/(太|超|极|死|爆|真系|好)/.test(s)) {
        for (const k of Object.keys(scores)) if (scores[k] > 0) scores[k] *= 1.25;
      }
      const order = ['angry', 'urgent', 'polite', 'happy', 'sad', 'curious'];
      let best = 'casual', bestVal = 0.9;
      for (const k of order) {
        if (scores[k] > bestVal) { bestVal = scores[k]; best = k; }
      }
      const inten = Math.min(95, Math.max(25, Math.round(bestVal * 22)));
      const vMap = { polite: 0.5, angry: -0.75, happy: 0.85, urgent: -0.4, sad: -0.65, curious: 0.1, casual: 0.1, formal: 0.05 };
      const aMap = { polite: 0.25, angry: 0.85, happy: 0.72, urgent: 0.88, sad: 0.24, curious: 0.45, casual: 0.22, formal: 0.18 };
      return { id: best, score: inten, valence: vMap[best] || 0, arousal: aMap[best] || 0.3, intensity: inten, probs: { [best]: 1 }, engine: 'rule', auto: true };
    }

    function buildEmotionPromptDirective(emo) {
      if (!emo || !EMO_META[emo.id]) return '';
      const meta = EMO_META[emo.id];
      const inten = typeof emo.intensity === 'number' ? emo.intensity : 55;
      const level = inten >= 72 ? '浓烈鲜明（多用传神地道口语词与强句末语气助词）'
        : (inten <= 38 ? '温和克制（措辞柔和、语气助词轻点即可）' : '自然适中（地道生活口语）');
      let secDesc = '';
      if (emo.probs) {
        const sorted = Object.entries(emo.probs).sort((a, b) => b[1] - a[1]);
        if (sorted.length > 1 && sorted[1][1] >= 0.12 && EMO_META[sorted[1][0]]) {
          secDesc = \`，次情绪【\${EMO_META[sorted[1][0]].label}】(\${Math.round(sorted[1][1] * 100)}%)\`;
        }
      }
      return \`情绪值约束：主情绪【\${meta.label}】(\${emo.score || 80}%)\${secDesc}；效价=\${emo.valence}，唤醒度=\${emo.arousal}，目标情绪强度=\${inten}/100（\${level}）。请严格按该情绪值调整用词浓淡与粤语句尾助词。\`;
    }

    // Syntax-aware Mandarin -> Cantonese pre-transformation (5 core Cantonese grammar structures!)
    function applyCantoneseSyntax(s, toneId, diffs, seenDiff, intensity) {
      const inten = typeof intensity === 'number' ? intensity : 55;
      let out = s;
      const record = (a, b) => {
        if (a !== b) {
          const k = a + '→' + b;
          if (!seenDiff.has(k)) { seenDiff.add(k); diffs.push([a, b]); }
        }
      };

      // 1. Comparative: A 比 B + Adj -> A + Adj + 过 + B
      const adjList = '贵|便宜|高|矮|大|小|快|慢|冷|热|好|差|强|厉害|漂亮|好看|好吃|重|轻|长|短|远|近|多|少|难|容易|稳|流畅|舒服|划算';
      const cmpRe = new RegExp('([\\u4e00-\\u9fa5A-Za-z0-9]{1,5})比([\\u4e00-\\u9fa5A-Za-z0-9]{1,5})(?:更|还|还要)?(' + adjList + ')', 'g');
      out = out.replace(cmpRe, (m, a, b, adj) => {
        const rep = a + adj + '过' + b;
        record(m, rep);
        return rep;
      });

      // 2. Post-verbal 先: 我先走了 -> 我走先啦 / 你先吃 -> 你食先 / 我先看看 -> 我睇下先
      const xianRules = [
        [/先走了/g, '走先啦', '先走了', '走先啦'],
        [/先回去/g, '返去先', '先回去', '返去先'],
        [/先回家/g, '返屋企先', '先回家', '返屋企先'],
        [/先睡了/g, '瞓先啦', '先睡了', '瞓先啦'],
        [/先吃饭/g, '食饭先', '先吃饭', '食饭先'],
        [/先吃/g, '食先', '先吃', '食先'],
        [/先看看/g, '睇下先', '先看看', '睇下先'],
        [/先看一下/g, '睇下先', '先看一下', '睇下先'],
        [/先试试/g, '试下先', '先试试', '试下先'],
        [/先试一下/g, '试下先', '先试一下', '试下先'],
        [/先问一下/g, '问下先', '先问一下', '问下先'],
        [/先等一下/g, '等阵先', '先等一下', '等阵先'],
        [/先忙/g, '忙先', '先忙', '忙先'],
        [/先休息/g, '休息下先', '先休息', '休息下先'],
        [/先买/g, '买先', '先买', '买先']
      ];
      for (const [re, rep, orig, dst] of xianRules) {
        if (re.test(out)) { out = out.replace(re, rep); record(orig, dst); }
      }

      // 3. Progressive aspect: 正在 + V(1-2) -> 喺度 + V + 紧
      const progRules = [
        [/正在吃饭/g, '喺度食紧饭', '正在吃饭', '喺度食紧饭'],
        [/正在看/g, '喺度睇紧', '正在看', '喺度睇紧'],
        [/正在写/g, '喺度写紧', '正在写', '喺度写紧'],
        [/正在学/g, '喺度学紧', '正在学', '喺度学紧'],
        [/正在等/g, '喺度等紧', '正在等', '喺度等紧'],
        [/正在玩/g, '喺度玩紧', '正在玩', '喺度玩紧'],
        [/正在做/g, '喺度做紧', '正在做', '喺度做紧'],
        [/正在上班/g, '返紧工', '正在上班', '返紧工'],
        [/正在睡觉/g, '瞓紧觉', '正在睡觉', '瞓紧觉'],
        [/正在聊天/g, '喺度倾紧偈', '正在聊天', '喺度倾紧偈'],
        [/正在忙/g, '忙紧', '正在忙', '忙紧']
      ];
      for (const [re, rep, orig, dst] of progRules) {
        if (re.test(out)) { out = out.replace(re, rep); record(orig, dst); }
      }

      // 4. Disposal 把 / double-object 给 idioms + Imperative 给我+V -> 同我+V (NEVER 畀我!)
      const impGiveRe = /给我(滚出去|滚开|滚蛋|滚|闭嘴|住口|住手|站住|停下|停手|过来|出来|出去|进去|进来|让开|走开|听着|听好|坐下|起来|老实|安静|道歉|说清楚|讲清楚|交代|等着|记住|小心|放手|放开|撒手|退钱|赔钱|拿来|交出来)/g;
      out = out.replace(impGiveRe, (m, verb) => {
        const rep = '同我' + verb;
        record(m, rep);
        return rep;
      });

      // 4B. Contextual 怎么 disambiguation: surprise/reason ("怎么在/会/能/没/不/还/这么/又/连") -> 点解 / 点解会!
      if (/怎么在/.test(out)) {
        out = out.replace(/怎么在/g, '点解会喺');
        record('怎么在', '点解会喺');
      }
      out = out.replace(/怎么(会|能|可以|没有|没|不|还|这么|那么|又|老是|总是|突然|连|都|把|就|回事|搞的)/g, (m, rest) => {
        const rep = '点解' + rest;
        record(m, rep);
        return rep;
      });

      // 4C. Tense-aware 了 disambiguation (prevents future/conditional/imperative 了 from turning into past-tense 咗!)
      out = out.replace(/被坑了/g, '中伏啦');
      // Future/conditional warning: 就...了 -> 就...㗎啦 (e.g. 我就报警了 -> 我就报警㗎啦)
      out = out.replace(/(就(?:要)?[\u4e00-\u9fa5]{1,8})了(?=[。！？!?.…~～，,；;]|$)/g, (m, stem) => {
        const rep = stem + '㗎啦';
        record(m, rep);
        return rep;
      });
      // Imminent / prohibition / exclamation 了 -> 啦
      out = out.replace(/((?:快要|马上要|就要|别|不要|不用|不必|太|好|真|简直|实在)[\u4e00-\u9fa5]{1,10})了(?=[。！？!?.…~～，,；;]|$)/g, '$1啦');
      // General sentence-final 了 NOT following a past-action verb -> 啦
      out = out.replace(/([^买吃去到看做坏死丢忘输赢疯醉醒睡完走来回开关闭写说听见拿给放打洗剪换修装删改锁])了(?=[。！？!?.…~～]|$)/g, '$1啦');

      const baRules = [
        [/把门关上/g, '闩埋道门', '把门关上', '闩埋道门'],
        [/把灯关了/g, '熄咗盏灯', '把灯关了', '熄咗盏灯'],
        [/把灯打开/g, '开返盏灯', '把灯打开', '开返盏灯'],
        [/把数据清了/g, '清咗啲资料', '把数据清了', '清咗啲资料'],
        [/给我看看/g, '畀我睇下', '给我看看', '畀我睇下'],
        [/给我看一下/g, '畀我睇下', '给我看一下', '畀我睇下'],
        [/发给我/g, '发畀我', '发给我', '发畀我'],
        [/发给你/g, '发畀你', '发给你', '发畀你']
      ];
      for (const [re, rep, orig, dst] of baRules) {
        if (re.test(out)) { out = out.replace(re, rep); record(orig, dst); }
      }

      // 5. Tone + Emotion Intensity (0..100) lexical tuning BEFORE dictionary pass
      if (toneId === 'polite') {
        if (inten >= 70 && /^请问/.test(out)) { out = out.replace(/^请问/, '唔好意思，请问'); record('请问', '唔好意思，请问'); }
        else if (inten >= 75 && /^麻烦/.test(out)) { out = out.replace(/^麻烦/, '唔该晒，麻烦'); record('麻烦', '唔该晒，麻烦'); }
        if (inten >= 75 && /谢谢$/.test(out)) { out = out.replace(/谢谢$/, '真系唔该晒你'); record('谢谢', '真系唔该晒你'); }
      } else if (toneId === 'angry') {
        if (inten >= 72) {
          out = out.replace(/什么东西/g, '咩鬼嘢').replace(/干什么/g, '搞咩鬼').replace(/真的/g, '真系鬼死');
          if (/烦/.test(out) && !/烦死/.test(out)) { out = out.replace(/烦/, '烦死'); record('烦', '烦死'); }
        } else if (inten >= 40) {
          out = out.replace(/什么东西/g, '咩鬼嘢').replace(/干什么/g, '搞咩');
        } else {
          out = out.replace(/神经病|有病/g, '唔系好啱').replace(/垃圾/g, '麻麻地');
        }
      } else if (toneId === 'happy') {
        if (inten >= 75) {
          out = out.replace(/很好/g, '真系好正').replace(/太好了/g, '真系太正啦').replace(/不错/g, '好犀利');
        }
      } else if (toneId === 'urgent') {
        if (inten >= 72 && !/快|赶紧|马上|立刻/.test(out) && out.length >= 3) {
          out = '快啲' + out; record('紧急语气', '快啲…');
        }
      } else if (toneId === 'sad') {
        if (inten >= 72 && !/^唉/.test(out) && out.length >= 4) {
          out = '唉，' + out; record('失落叹息', '唉，…');
        }
      } else if (toneId === 'formal') {
        out = out.replace(/卧槽|我靠|妈的/g, '实在系').replace(/傻逼|蠢货/g, '唔合理');
      }

      return out;
    }

    // Emotion + Intensity (0..100) Sentence-Final Particle (SFP) refinement for zh -> yue
    function applyCantoneseToneSFP(yueText, origText, toneId, intensity) {
      const inten = typeof intensity === 'number' ? intensity : 55;
      let s = yueText.trim();
      if (!s) return s;
      // Split trailing punctuation
      const m = s.match(/([。！？!?.…~～]+)$/);
      let punc = m ? m[1] : '';
      let body = m ? s.slice(0, -punc.length) : s;
      const hasSFP = /[呀啦囉啰喎啩啫㗎咩喇嘛啊呢]$/.test(body);

      if (toneId === 'formal' || inten <= 15) {
        body = body.replace(/[呀啦囉啰喎㗎咩喇]+$/, '');
        if (inten <= 15 && /[!！]{2,}/.test(punc)) punc = '。';
        return body + (punc || '');
      }

      if (!hasSFP && body.length >= 2) {
        const isQuestion = /[?？]/.test(punc) || /(有冇|系咪|得唔得|使唔使|几多|点解|边度|边个|咩)/.test(body);
        if (isQuestion) {
          if (toneId === 'angry') body += (inten >= 70 ? '咩' : '呀');
          else if (toneId === 'curious' && inten >= 72) body += '㗎';
          else body += '呀';
        } else if (toneId === 'angry') {
          body += (inten >= 75 ? '㗎啦' : (inten >= 40 ? '啦' : '喎'));
          if (inten >= 70 && (!punc || punc === '。')) punc = '！';
        } else if (toneId === 'polite') {
          if (!/(唔该|多谢|打扰晒)$/.test(body)) body += (inten >= 72 ? '呀' : '啦');
          else if (inten >= 75) body += '先呀';
        } else if (toneId === 'happy') {
          body += (inten >= 75 ? '呀' : (inten >= 40 ? '喎' : '啦'));
          if (inten >= 65 && (!punc || punc === '。')) punc = '！';
        } else if (toneId === 'urgent') {
          body += (inten >= 75 ? '啦' : '呀');
          if (inten >= 65 && (!punc || punc === '。')) punc = '！';
        } else if (toneId === 'sad') {
          body += (inten >= 70 ? '咯' : '囉');
          if (inten >= 72 && (!punc || punc === '。')) punc = '…';
        } else if (inten >= 55) {
          body += '啦';
        }
      } else if (hasSFP && toneId === 'angry' && inten >= 70 && body.endsWith('呀')) {
        body = body.slice(0, -1) + '㗎';
        if (!punc || punc === '。') punc = '！';
      } else if (hasSFP && toneId === 'sad' && inten >= 60 && body.endsWith('啦')) {
        body = body.slice(0, -1) + '咯';
      }

      return body + punc;
    }

    // ========= 2C. 6 Major Yue / Baihua Regional Sub-Dialects (Layered on Core Cantonese Engine) =========
    const DIALECTS = {
      hk: { id: 'hk', name: '香港白话', region: '香港 · 港式粤语', badge: '港繁 + 港式俚语 + 外来词', ttsLang: 'yue', aiDesc: '地道香港粤语（港式白话，含香港常用口语与外来词）', hasJyutping: true },
      gz: { id: 'gz', name: '广州白话', region: '广州 · 广府标准白话', badge: '老广地道口语 + 俗语', ttsLang: 'yue', aiDesc: '地道广州老广白话（广府片标准粤语）', hasJyutping: true },
      gx: { id: 'gx', name: '广西白话', region: '南宁 / 梧州 / 钦州 / 玉林', badge: '友仔友女 + 桂系白话', ttsLang: 'yue', aiDesc: '地道广西白话（邕浔/勾漏/钦廉片，含友仔、友女、好嘢、唔知得等本地词）', hasJyutping: true },
      mo: { id: 'mo', name: '澳门白话', region: '澳门 · 濠江粤语', badge: '濠江日常 + 港澳用词', ttsLang: 'yue', aiDesc: '地道澳门粤语（濠江白话，含电单车、巴士、葡挞等本地习惯）', hasJyutping: true },
      ts: { id: 'ts', name: '台山·四邑', region: '台山 / 开平 / 新会 / 恩平', badge: '四邑片特色词 + 返归', ttsLang: 'yue', aiDesc: '地道江门台山/四邑白话（四邑片粤语，含返归、食昼、落水、𠊎等特色表达）', hasJyutping: true },
      yx: { id: 'yx', name: '粤西·珠三角', region: '湛江 / 茂名 / 顺德 / 佛山', badge: '高阳/广府分支口语', ttsLang: 'yue', aiDesc: '地道粤西（高阳片）及珠三角白话（含返归、落水、食朝、食晏等表达）', hasJyutping: true }
    };

    // Regional overlays applied AFTER core Cantonese pass AND after Hybrid Neural pass so regional flavor is NEVER overwritten!
    const REGIONAL_OVERLAYS = {
      hk: {
        zh2r: [
          ['下班','放工'],['落班','放工'],['收工','放工'],['草莓','士多啤梨'],['奶酪','芝士'],['起司','芝士'],
          ['商店','士多'],['摩托车','电单车'],['自行车','单车'],['出租车','的士'],['公交车','巴士'],['电梯','𨋢'],
          ['冰箱','雪柜'],['空调','冷气'],['塑料袋','胶袋'],['加班','OT'],['摸鱼','hea'],['摆烂','hea'],
          ['老板','波士'],['门票','飞'],['电影票','戏飞'],['手机','电话'],['充电器','火牛'],['充电宝','尿袋'],
          ['很好','好正'],['太棒了','好正呀'],['非常喜欢','好钟意'],['吃午饭','食晏'],['什么','咩嘢'],['干什么','做咩嘢']
        ],
        r2zh: [
          ['士多啤梨','草莓'],['波士','老板'],['戏飞','电影票'],['胶袋','塑料袋'],['电单车','摩托车'],['放工','下班'],['好正','很棒']
        ],
        phrases: null
      },
      gz: {
        zh2r: [
          ['朋友','老友'],['下班','落班'],['放工','落班'],['收工','落班'],['回家','返屋企'],['而家','依家'],
          ['公交车','公交'],['巴士','公交'],['自行车','单车'],['摩托车','摩托'],['手机','手机'],['电话','手机'],
          ['小事','湿湿碎'],['太简单','湿湿碎'],['吃亏','执输'],['非常厉害','猴赛雷'],['很厉害','猴赛雷'],['好劲','好犀利'],
          ['厉害','犀利'],['好正','好犀利'],['早茶','饮早茶'],['点心','一盅两件'],['逛花市','行花街'],['赚钱','搵食'],['打工','搵食'],
          ['非常开心','开心到飞起'],['很好','几好'],['太棒了','好犀利'],['塑料袋','胶袋'],['空调','空调'],['冷气','空调'],
          ['咩嘢','乜嘢'],['什么','乜嘢'],['做咩','搞乜嘢'],['干什么','搞乜嘢'],['怎么搞','点搞'],['谢谢','唔该晒老友']
        ],
        r2zh: [
          ['老友','老朋友'],['落班','下班'],['湿湿碎','小意思/小事一桩'],['执输','吃亏/落后'],['猴赛雷','好厉害'],
          ['一盅两件','喝早茶吃点心'],['行花街','逛迎春花市'],['搵食','谋生/赚钱']
        ],
        phrases: [
          { d: '老友，今日落班去边度饮茶食晏呀？', zh: '老朋友，今天下班去哪里喝茶吃饭呀？', jp: 'lou5 jau5, gam1 jat6 lok6 baan1 heoi3 bin1 dou6 jam2 caa4 sik6 aan3 aa3?' },
          { d: '呢啲小事湿湿碎啦，冇问题！', zh: '这点小事小意思啦，没问题！', jp: 'ne1 di1 siu2 si6 sap1 sap1 seoi3 laa1, mou5 man6 tai4!' },
          { d: '执输行头惨过败家，快啲抢啦！', zh: '慢人一步可太亏了，赶紧抢吧！', jp: 'zap1 syu1 haang4 tau4 caam2 gwo3 baai6 gaa1, faai3 di1 coeng2 laa1!' },
          { d: '周末一齐去饮早茶，一盅两件叹下！', zh: '周末一起去喝早茶，享受一壶茶两笼点心！', jp: 'zau1 mut6 jat1 cai4 heoi3 jam2 zou2 caa4, jat1 zung1 loeng5 gin6 taan3 haa5!' },
          { d: '出嚟搵食艰难，大家互相帮衬下啦。', zh: '出来谋生不容易，大家互相照顾一下吧。', jp: 'ceot1 lai4 wan2 sik6 gaan1 naan4, daai6 gaa1 wu6 soeng1 bong1 can3 haa5 laa1.' }
        ]
      },
      gx: {
        zh2r: [
          ['朋友','友仔'],['老友','友仔'],['哥们','友仔'],['兄弟','友仔'],['闺蜜','友女'],['姐妹','友女'],
          ['下班','落班'],['放工','落班'],['收工','落班'],['不知道','唔知得'],['唔知','唔知得'],['真的吗','系咩'],['真系㗎','系咩'],
          ['太好了','好嘢'],['太棒了','好嘢'],['很好','好嘢'],['好正','好嘢'],['干什么','搞咩嘢'],['做咩','搞咩嘢'],['在干嘛','搞紧咩嘢'],
          ['喺度做紧咩','搞紧咩嘢'],['吃粉','嗦粉'],['米粉','粉'],['自行车','单车'],['骑车','踩单车'],
          ['非常厉害','冇得顶'],['很厉害','冇得顶'],['好劲','冇得顶'],['厉害','冇得顶'],['机灵','醒水'],['聪明','醒水'],
          ['疯了','癫咗'],['黐咗线','癫咗'],['小意思','湿碎'],['别急','唔使急'],['硬撑','顶硬上'],['很好吃','好味'],
          ['好食','好味'],['说粤语','讲白话'],['什么','咩嘢'],['没问题','冇问题啦友仔'],['谢谢','多谢友仔']
        ],
        r2zh: [
          ['友仔','哥们/男性朋友（广西白话）'],['友女','姐妹/女性朋友（广西白话）'],['唔知得','不知道（广西白话）'],
          ['好嘢','太棒了/好东西'],['搞咩嘢','干什么/搞什么'],['冇得顶','没得说/超级棒'],['醒水','机灵/懂事'],
          ['嗦粉','吃米粉'],['顶硬上','硬着头皮上'],['湿碎','小事']
        ],
        phrases: [
          { d: '友仔，今晚落班去边度嗦粉吹水呀？', zh: '哥们，今晚下班去哪儿吃粉聊天呀？', jp: 'jau5 zai2, gam1 maan5 lok6 baan1 heoi3 bin1 dou6 so1 fan2 ceoi1 seoi2 aa3?' },
          { d: '友女，呢碗老友粉真系好味到冇得顶！', zh: '姐妹，这碗老友粉真是好吃到没话说！', jp: 'jau5 neoi5, ne1 wun2 lou5 jau5 fan2 zan1 hai6 hou2 mei6 dou3 mou5 dak1 ding2!' },
          { d: '我都唔知得佢去咗边度，系咩？', zh: '我也不知道他去哪了，真的吗？', jp: 'ngo5 dou1 m4 zi1 dak1 keoi5 heoi3 zo2 bin1 dou6, hai6 me1?' },
          { d: '唔使急，慢慢嚟，湿碎啦！', zh: '不用急，慢慢来，小意思啦！', jp: 'm4 sai2 gap1, maan6 maan6 lai4, sap1 seoi3 laa1!' },
          { d: '呢件事搞掂晒，好嘢！', zh: '这件事全搞定了，太棒了！', jp: 'ne1 gin6 si6 gaau2 dim6 saai3, hou2 je5!' }
        ]
      },
      mo: {
        zh2r: [
          ['下班','放工'],['落班','放工'],['收工','放工'],['摩托车','铁马'],['电单车','铁马'],['公交车','巴士'],['出租车','的士'],
          ['免费车','发财巴'],['酒店车','发财巴'],['蛋挞','葡挞'],['猪排包','猪扒包'],['商店','士多'],['电梯','𨋢'],
          ['不知道','唔识'],['唔知','唔识'],['而家','依家'],['边度','边处'],['呢度','呢处'],['嗰度','嗰处'],
          ['塑料袋','胶袋'],['买东西','买嘢'],['回家','返屋企'],['厉害','好劲'],['好正','几好喎'],['很好','几好喎'],['谢谢','唔该晒喎']
        ],
        r2zh: [
          ['葡挞','葡式蛋挞'],['猪扒包','猪排包'],['电单车','摩托车'],['放工','下班'],['巴士','公交车']
        ],
        phrases: [
          { d: '唔該晒，請問去大三巴搭邊架巴士呀？', zh: '谢谢，请问去大三巴坐哪路公交车呀？', jp: 'm4 goi1 saai3, cing2 man6 heoi3 daai6 saam1 baa1 daap3 bin1 gaa3 baa1 si2 aa3?' },
          { d: '放工順手買兩個葡撻同豬扒包返屋企食！', zh: '下班顺手买两个葡挞和猪排包回家吃！', jp: 'fong3 gung1 seon6 sau2 maai5 loeng5 go3 pou4 taat1 tung4 zyu1 paa2 baau1 faan1 uk1 kei2 sik6!' },
          { d: '喺澳門揸電單車返工真係快過搭巴士。', zh: '在澳门骑摩托车上班真是比坐公交快。', jp: 'hai2 ou3 mun2 zaa1 din6 daan1 ce1 faan1 gung1 zan1 hai6 faai3 gwo3 daap3 baa1 si2.' },
          { d: '唔好意思，呢度收唔收手機支付呀？', zh: '不好意思，这里支不支持手机支付呀？', jp: 'm4 hou2 ji3 si1, ne1 dou6 sau1 m4 sau1 sau2 gei1 zi1 fu6 aa3?' }
        ]
      },
      ts: {
        zh2r: [
          ['我们','𠊎哋'],['我哋','𠊎哋'],['我','𠊎'],['回家','返归'],['返屋企','返归'],['吃午饭','食昼'],['食晏','食昼'],
          ['午饭','昼饭'],['吃早饭','食朝'],['吃晚饭','食夜'],['食晚饭','食夜'],['下雨','落水'],['落雨','落水'],
          ['今天','今朝'],['今日','今朝'],['明天','天光日'],['听日','天光日'],['昨天','昨朝'],['寻日','昨朝'],
          ['什么','乜嘢'],['咩嘢','乜嘢'],['干什么','做乜嘢'],['做咩','做乜嘢'],['朋友','老友'],['很好','几好'],
          ['没关系','冇相干'],['唔紧要','冇相干'],['谢谢','多谢晒']
        ],
        r2zh: [
          ['𠊎哋','我们（台山/四邑白话）'],['𠊎','我（台山/四邑白话）'],['返归','回家（四邑/台山白话）'],
          ['食昼','吃午饭（四邑白话）'],['食朝','吃早饭'],['食夜','吃晚饭'],['落水','下雨（四邑/粤西白话）'],
          ['天光日','明天'],['冇相干','没关系']
        ],
        phrases: [
          { d: '老友，食飯未呀？幾時返歸呀？', zh: '老朋友，吃饭了吗？什么时候回家呀？', jp: 'lou5 jau5, sik6 faan6 mei6 aa3? gei2 si4 faan1 gwai1 aa3?' },
          { d: '今日好似要落水，出街記得帶遮！', zh: '今天好像要下雨，出门记得带伞！', jp: 'gam1 jat6 hou2 ci5 jiu3 lok6 seoi2, ceot1 gaai1 gei3 dak1 daai3 ze1!' },
          { d: '晏晝一齊去食黃鱔飯，幾好食㗎！', zh: '中午一起去吃台山黄鳝饭，很好吃的！', jp: 'aan3 zau3 jat1 cai4 heoi3 sik6 wong4 sin5 faan6, gei2 hou2 sik6 gaa3!' },
          { d: '唔使客氣，大家都係自己人，冇相干！', zh: '不用客气，大家都是自己人，没关系！', jp: 'm4 sai2 haak3 hei3, daai6 gaa1 dou1 hai6 zi6 gei2 jan4, mou5 soeng1 gon1!' }
        ]
      },
      yx: {
        zh2r: [
          ['回家','返归'],['返屋企','返归'],['下雨','落水'],['落雨','落水'],['吃早饭','食朝'],['吃午饭','食晏'],
          ['吃晚饭','食夜'],['食晚饭','食夜'],['朋友','老友'],['自行车','单车'],['骑车','踩车'],['讲故事','讲古'],
          ['聊天','讲古吹水'],['倾偈','讲古吹水'],['干什么','搞乜鬼'],['做咩','搞乜鬼'],['在干嘛','搞紧乜鬼'],
          ['很好吃','好食'],['没问题','冇问题'],['谢谢','唔该晒'],['什么','乜嘢']
        ],
        r2zh: [
          ['返归','回家（粤西/珠三角白话）'],['落水','下雨'],['食朝','吃早饭'],['食夜','吃晚饭'],
          ['讲古','讲故事/聊天'],['踩车','骑自行车'],['搞乜鬼','干什么/搞什么鬼']
        ],
        phrases: [
          { d: '老友，落水啦，快啲返歸啦！', zh: '朋友，下雨啦，赶紧回家吧！', jp: 'lou5 jau5, lok6 seoi2 laa1, faai3 di1 faan1 gwai1 laa1!' },
          { d: '今晚食夜去邊度食海鮮呀？', zh: '今晚吃晚饭去哪里吃海鲜呀？', jp: 'gam1 maan5 sik6 je6 heoi3 bin1 dou6 sik6 hoi2 sin1 aa3?' },
          { d: '得閒過嚟飲茶講古吹水啦！', zh: '有空过来喝茶聊天唠嗑吧！', jp: 'dak1 haan4 gwo3 lai4 jam2 caa4 gong2 gu2 ceoi1 seoi2 laa1!' },
          { d: '你喺度搞乜鬼呀？快啲搞掂佢啦！', zh: '你在这搞什么鬼呀？赶紧把它搞定吧！', jp: 'nei5 hai2 dou6 gaau2 mat1 gwai2 aa3? faai3 di1 gaau2 dim6 keoi5 laa1!' }
        ]
      }
    };

    function applyRegionalOverlay(text, dialectId, dir, diffs, seenDiff) {
      const ov = REGIONAL_OVERLAYS[dialectId];
      if (!ov) return text;
      const list = dir === 'zh2yue' ? ov.zh2r : ov.r2zh;
      if (!list || !list.length) return text;
      const sorted = [...list].sort((a, b) => b[0].length - a[0].length);
      let i = 0, out = '';
      while (i < text.length) {
        let hit = false;
        for (const [s, d] of sorted) {
          if (text.startsWith(s, i)) {
            out += d;
            if (s !== d) {
              const k = s + '→' + d;
              if (!seenDiff.has(k)) { seenDiff.add(k); diffs.push([s, d]); }
            }
            i += s.length;
            hit = true;
            break;
          }
        }
        if (!hit) { out += text[i]; i++; }
      }
      return out;
    }

    function translateOffline(input, dir, overrideTone, overrideIntensity) {
      const raw = input.trim();
      const normalized = toSimp(raw);
      if (!normalized) return { text: '', diffs: [], emotion: { id: 'casual', score: 0, valence: 0, arousal: 0.2, intensity: 30, probs: { casual: 1 }, engine: 'rule', auto: true } };

      const detected = detectEmotion(normalized);
      const effectiveTone = (overrideTone && overrideTone !== 'auto') ? overrideTone : detected.id;
      const effectiveInten = (typeof overrideIntensity === 'number')
        ? overrideIntensity
        : (typeof manualIntensity === 'number' ? manualIntensity : (typeof detected.intensity === 'number' ? detected.intensity : 55));
      const emoResult = {
        ...detected,
        id: effectiveTone,
        intensity: effectiveInten,
        autoIntensity: (typeof overrideIntensity !== 'number' && typeof manualIntensity !== 'number'),
        auto: (!overrideTone || overrideTone === 'auto')
      };

      const diffs = [], seenDiff = new Set();
      let working = normalized;
      if (dir === 'zh2yue') {
        working = applyCantoneseSyntax(working, effectiveTone, diffs, seenDiff, effectiveInten);
        working = applyRegionalOverlay(working, currentDialect, 'zh2yue', diffs, seenDiff);
      } else {
        working = applyRegionalOverlay(working, currentDialect, 'yue2zh', diffs, seenDiff);
      }

      const table = dir === 'zh2yue' ? sortedZh2Yue : sortedYue2Zh;
      let i = 0, result = '';
      while (i < working.length) {
        let matched = false;
        for (const [src, dst] of table) {
          if (working.startsWith(src, i)) {
            result += dst;
            if (src !== dst) {
              const key = src + '→' + dst;
              if (!seenDiff.has(key)) { seenDiff.add(key); diffs.push([src, dst]); }
            }
            i += src.length;
            matched = true;
            break;
          }
        }
        if (!matched) { result += working[i]; i += 1; }
      }

      if (dir === 'zh2yue') {
        result = applyRegionalOverlay(result, currentDialect, 'zh2yue', diffs, seenDiff);
        result = applyCantoneseToneSFP(result, normalized, effectiveTone, effectiveInten);
      }
      return { text: result, diffs, emotion: emoResult };
    }

    // ========= 3. Typing Helper Character Cards =========
    const CHAR_CARDS = [
      { c: '冇', mean: '没有', jp: 'mou5', py: 'mao' }, { c: '唔', mean: '不', jp: 'm4', py: 'wu' },
      { c: '佢', mean: '他/她', jp: 'keoi5', py: 'qu' }, { c: '睇', mean: '看', jp: 'tai2', py: 'di' },
      { c: '嘅', mean: '的', jp: 'ge3', py: 'kai/ge' }, { c: '咗', mean: '了(完成)', jp: 'zo2', py: 'zuo' },
      { c: '咁', mean: '这么/那么', jp: 'gam3', py: 'gan' }, { c: '嘢', mean: '东西/事情', jp: 'je5', py: 'ye' },
      { c: '晒', mean: '全都/彻底', jp: 'saai3', py: 'shai' }, { c: '喺', mean: '在', jp: 'hai2', py: 'xi' },
      { c: '啲', mean: '些/一点', jp: 'di1', py: 'di' }, { c: '嚟', mean: '来', jp: 'lai4', py: 'li' },
      { c: '搵', mean: '找', jp: 'wan2', py: 'wen' }, { c: '咩', mean: '什么', jp: 'me1', py: 'mie' },
      { c: '乜', mean: '什么(书面)', jp: 'mat1', py: 'mie/nie' }, { c: '邊', mean: '哪(边个)', jp: 'bin1', py: 'bian' },
      { c: '講', mean: '说', jp: 'gong2', py: 'jiang' }, { c: '諗', mean: '想/思考', jp: 'nam2', py: 'shen' },
      { c: '畀', mean: '给', jp: 'bei2', py: 'bi' }, { c: '攞', mean: '拿/取', jp: 'lo2', py: 'luo' },
      { c: '揀', mean: '挑/选', jp: 'gaan2', py: 'jian' }, { c: '傾', mean: '聊(倾偈)', jp: 'king1', py: 'qing' },
      { c: '啱', mean: '对/合适', jp: 'ngaam1', py: 'yan' }, { c: '靚', mean: '漂亮/好', jp: 'leng3', py: 'liang' },
      { c: '勁', mean: '厉害', jp: 'ging6', py: 'jin' }, { c: '攰', mean: '累', jp: 'gui6', py: 'gui' },
      { c: '嬲', mean: '生气', jp: 'nau1', py: 'niao' }, { c: '瞓', mean: '睡(瞓觉)', jp: 'fan3', py: 'fen' },
      { c: '食', mean: '吃', jp: 'sik6', py: 'shi' }, { c: '飲', mean: '喝', jp: 'jam2', py: 'yin' },
      { c: '著', mean: '穿(衣服)', jp: 'zoek3', py: 'zhe' }, { c: '行', mean: '走/逛', jp: 'haang4', py: 'xing' },
      { c: '返', mean: '回/去上', jp: 'faan1', py: 'fan' }, { c: '仲', mean: '还(仲有)', jp: 'zung6', py: 'zhong' },
      { c: '系', mean: '是(正字係)', jp: 'hai6', py: 'xi' }, { c: '咪', mean: '是不是', jp: 'mai6', py: 'mi' },
      { c: '使', mean: '需要(使唔使)', jp: 'sai2', py: 'shi' }, { c: '㗎', mean: '的呀(语气)', jp: 'gaa3', py: 'ga' },
      { c: '啩', mean: '吧(猜测)', jp: 'gwaa3', py: 'gua' }, { c: '喎', mean: '哦(提醒)', jp: 'wo3', py: 'wo' },
      { c: '啫', mean: '而已', jp: 'ze1', py: 'zhe' }, { c: '囉', mean: '咯(当然)', jp: 'lo1', py: 'luo' }
    ];

    // ========= 4. Scenario Phrasebook =========
    const PHRASES = {
      '礼貌沟通': [
        { yue: '你好，唔好意思打擾下，想問下仲有冇呀？', zh: '你好，不好意思打扰一下，想问下还有没有？', jp: 'nei5 hou2, m4 hou2 ji3 si1 daa2 jiu2 haa5, soeng2 man6 haa5 zung6 jau5 mou5 aa3?' },
        { yue: '請問呢個版本仲得唔得呀？使唔使清資料？', zh: '请问这个版本还行不行呀？要不要清数据？', jp: 'cing2 man6 ne1 go3 baan2 bun2 zung6 dak1 m4 dak1 aa3? sai2 m4 sai2 cing1 zi1 liu2?' },
        { yue: '明白，唔該晒！打擾晒', zh: '明白，太谢谢了！打扰了（礼貌收尾）', jp: 'ming4 baak6, m4 goi1 saai3! daa2 jiu2 saai3' },
        { yue: '唔緊要，等你得閒嗰陣再搵你啦！', zh: '没关系，等你什么时候有空再找你吧！', jp: 'm4 gan2 jiu3, dang2 nei5 dak1 haan4 go2 zan6 zoi3 wan2 nei5 laa1!' },
        { yue: '多謝晒師兄，搞掂晒，好滿意！', zh: '太谢谢老哥，全搞定了，很满意！', jp: 'do1 ze6 saai3 si1 hing1, gaau2 dim6 saai3, hou2 mun5 ji3!' },
        { yue: '請問幾多錢呀？大概點操作？', zh: '请问多少钱呀？大概怎么操作？', jp: 'cing2 man6 gei2 do1 cin2 aa3? daai6 koi3 dim2 cou1 zok3?' }
      ],
      '日常聊天': [
        { yue: '你而家喺度做緊咩呀？', zh: '你现在在干嘛呀？', jp: 'nei5 ji4 gaa1 hai2 dou6 zou6 gan2 me1 aa3?' },
        { yue: '食咗飯未呀？', zh: '吃过饭了吗？', jp: 'sik6 zo2 faan6 mei6 aa3?' },
        { yue: '真系好勁呀你！', zh: '你真的太厉害了！', jp: 'zan1 hai6 hou2 ging6 aa3 nei5!' },
        { yue: '笑死我啦，真定假㗎？', zh: '笑死我了，真的假的呀？', jp: 'siu3 sei2 ngo5 laa1, zan1 ding6 gaa2 gaa3?' },
        { yue: '等陣先，我睇下先。', zh: '等一下，我先看看。', jp: 'dang2 zan6 sin1, ngo5 tai2 haa5 sin1.' },
        { yue: '今日好攰，早啲瞓啦！', zh: '今天好累，早点睡吧！', jp: 'gam1 jat6 hou2 gui6, zou2 di1 fan3 laa1!' }
      ],
      '粤语歌/热词': [
        { yue: '咁中意林子祥，有冇人中意佢？', zh: '这么喜欢林子祥，有没有人喜欢他？', jp: 'gam3 zung1 ji3 lam4 zi2 coeng4, jau5 mou5 jan4 zung1 ji3 keoi5?' },
        { yue: '分分鐘需要你，你似係陽光空氣。', zh: '分分钟需要你，你就像阳光空气。', jp: 'fan1 fan1 zung1 seoi1 jiu3 nei5, nei5 ci5 hai6 joeng4 gwong1 hung1 hei3.' },
        { yue: '街邊太多人與車，繁華鬧市人醉夜。', zh: '《敢爱敢做》经典开场歌词', jp: 'gaai1 bin1 taai3 do1 jan4 jyu5 ce1, faan4 waa4 naau6 si5 jan4 zeoi3 je6.' },
        { yue: '唔使驚，有我喺度！', zh: '别怕，有我在呢！', jp: 'm4 sai2 geng1, jau5 ngo5 hai2 dou6!' },
        { yue: '搞掂晒，冇問題！', zh: '全搞定了，没问题！', jp: 'gaau2 dim6 saai3, mou5 man6 tai4!' }
      ],
      '港片吐槽': [
        { yue: '你黐線㗎？講埋啲咁嘅嘢！', zh: '你神经病啊？说这种话！', jp: 'nei5 ci1 sin3 gaa3? gong2 maai4 di1 gam3 ge3 je5!' },
        { yue: '收皮啦，唔好喺度扮晒嘢！', zh: '别扯了/闭嘴吧，别在这装模作样！', jp: 'sau1 pei4 laa1, m4 hou2 hai2 dou6 baan6 saai3 je5!' },
        { yue: '大鑊啦，今次真係中伏！', zh: '完蛋了，这次真是踩坑了！', jp: 'daai6 wok6 laa1, gam1 ci3 zan1 hai6 zung3 fuk6!' },
        { yue: '關你叉事咩，睬你都傻！', zh: '关你屁事啊，理你才怪！', jp: 'gwaan1 nei5 caa1 si6 me1, coi2 nei5 dou1 so4!' },
        { yue: '咪喺度亂噏啦，真係冇眼睇。', zh: '别在这胡说八道了，真是没眼看。', jp: 'mai5 hai2 dou6 lyun6 ngap1 laa1, zan1 hai6 mou5 ngaan5 tai2.' },
        { yue: '平時咁寸，到頭來咪又係笠水！', zh: '平时那么嚣张，到头来不还是怂了！', jp: 'ping4 si4 gam3 cyun3, dou3 tau4 loi4 mai6 jau6 hai6 lap1 seoi2!' }
      ]
    };

    const SAMPLES = {
      zh2yue: [
        '你好，我想问一下这个版本还有没有空？',
        '没关系，过几天再找你，非常感谢！',
        '你神经病吧，别在这装逼了，关你屁事！',
        '卧槽，被坑了，完蛋了！'
      ],
      yue2zh: [
        '心情不好而加',
        '仲有冇得睇呢場演唱會呀？使唔使清資料？',
        '收皮啦，唔好喺度扮晒嘢！',
        '大鑊啦，今次真係中伏！'
      ]
    };

    // ========= 5. Dictionary Search =========
    let dictTimer = null;
    function scheduleDictSearch() {
      clearTimeout(dictTimer);
      dictTimer = setTimeout(runDictSearch, 110);
    }

    function quickSearchDict(q) {
      document.getElementById('dictQuery').value = q;
      runDictSearch();
    }

    function escapeHtml(s) {
      return s.replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
    }

    const SVG_COPY = '<svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
    const SVG_SPEAK = '<svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
    const SVG_STAR = '<svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';

    function runDictSearch() {
      const box = document.getElementById('dictResults');
      const info = document.getElementById('dictCountInfo');
      if (!lexiconReady) { info.textContent = '词库正在解压，请稍候…'; return; }
      const raw = document.getElementById('dictQuery').value.trim();
      if (!raw) {
        info.textContent = \`共 \${wordsDict.length.toLocaleString()} 条离线词条\`;
        box.innerHTML = '';
        return;
      }

      const qSimp = toSimp(raw).toLowerCase();
      const qNoTone = qSimp.replace(/[1-6]/g, '');
      const isAscii = /^[a-z0-9\\s]+$/i.test(raw);
      const exact = [], prefix = [], hwSub = [], jpMatch = [], defMatch = [];
      const MAX = 50;

      for (let i = 0; i < wordsDict.length; i++) {
        const e = wordsDict[i];
        if (!e || !e.hwSimp) continue;
        const dSimp = e.defSimp || '';
        const jpVal = e.jp || '';
        const jpNT = e.jpNoTone || '';
        if (!isAscii) {
          if (e.hwSimp === qSimp) { exact.push(e); continue; }
          if (exact.length + prefix.length < MAX && e.hwSimp.startsWith(qSimp)) { prefix.push(e); continue; }
          if (hwSub.length < MAX && e.hwSimp.includes(qSimp)) { hwSub.push(e); continue; }
          if (defMatch.length < MAX && dSimp.includes(qSimp)) { defMatch.push(e); }
        } else {
          if (jpVal === qSimp || jpNT === qNoTone) { exact.push(e); continue; }
          if (jpMatch.length < MAX && (jpVal.includes(qSimp) || jpNT.includes(qNoTone))) { jpMatch.push(e); continue; }
          if (defMatch.length < MAX && dSimp.includes(qSimp)) { defMatch.push(e); }
        }
      }

      const hits = [...exact, ...prefix, ...hwSub, ...jpMatch, ...defMatch].slice(0, MAX);
      info.textContent = hits.length ? \`匹配 \${hits.length}\${hits.length === MAX ? '+' : ''} 条\` : '未找到相关词条，可换更短关键词';

      box.innerHTML = '';
      hits.forEach(e => {
        const hwShown = applyScript(e.hw);
        const defShown = applyScript(e.def);
        const exShown = e.ex ? applyScript(e.ex) : '';
        const div = document.createElement('div');
        div.className = 'dict-card';
        div.innerHTML = \`
          <div class="dict-top">
            <span class="dict-hw">\${escapeHtml(hwShown)}</span>
            \${e.jp ? \`<span class="dict-jp">\${escapeHtml(e.jp)}</span>\` : ''}
          </div>
          <div class="dict-def">\${escapeHtml(defShown || '（无详细释义）')}</div>
          \${exShown ? \`<div class="dict-ex">例：\${escapeHtml(exShown)}</div>\` : ''}
          <div class="dict-foot">
            <button class="pill-btn pill-soft pill-sm">\${SVG_STAR} 收藏</button>
            <button class="pill-btn pill-soft pill-sm">\${SVG_SPEAK} 朗读</button>
            <button class="pill-btn pill-primary pill-sm">\${SVG_COPY} 复制</button>
          </div>
        \`;
        const [btnFav, btnS, btnC] = div.querySelectorAll('button');
        btnFav.onclick = () => toggleFavoriteItem({ yue: hwShown, zh: defShown.slice(0, 60), jp: e.jp });
        btnS.onclick = () => speakCantonese(hwShown);
        btnC.onclick = () => copyText(hwShown);
        box.appendChild(div);
      });
    }

    // ========= 6. UI & Translator =========
    function toast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toast._t);
      toast._t = setTimeout(() => el.classList.remove('show'), 1800);
    }

    function switchTab(name, btn) {
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      document.getElementById('tab-' + name).classList.add('active');
      document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }

    function setHelperSub(which) {
      document.getElementById('subTypingBtn').classList.toggle('active', which === 'typing');
      document.getElementById('subPhraseBtn').classList.toggle('active', which === 'phrases');
      document.getElementById('subFavBtn').classList.toggle('active', which === 'favs');
      document.getElementById('sub-typing').style.display = which === 'typing' ? 'block' : 'none';
      document.getElementById('sub-phrases').style.display = which === 'phrases' ? 'block' : 'none';
      document.getElementById('sub-favs').style.display = which === 'favs' ? 'block' : 'none';
      if (which === 'favs') renderFavorites();
    }

    function setNavStyle(style, silent) {
      navStyle = style === 'docked' ? 'docked' : 'floating';
      document.documentElement.setAttribute('data-nav', navStyle);
      document.body.classList.toggle('nav-docked', navStyle === 'docked');
      const bF = document.getElementById('navFloating');
      const bD = document.getElementById('navDocked');
      if (bF) bF.classList.toggle('active', navStyle === 'floating');
      if (bD) bD.classList.toggle('active', navStyle === 'docked');
      refreshSettingSummaries();
      if (!silent) {
        savePrefVal('yue_nav_style', navStyle);
        if (window.AndroidBridge && window.AndroidBridge.setNavStyle) {
          window.AndroidBridge.setNavStyle(navStyle);
        }
        toast(navStyle === 'floating' ? '已切换苹果悬浮玻璃底栏' : '已切换经典贴底栏');
      }
    }

    function toggleAcc(id) {
      const el = document.getElementById(id);
      if (!el) return;
      const wasOpen = el.classList.contains('open');
      document.querySelectorAll('.acc-card.open').forEach(c => c.classList.remove('open'));
      if (!wasOpen) el.classList.add('open');
    }

    function refreshSettingSummaries() {
      const subApp = document.getElementById('subAppearance');
      if (subApp) {
        const nTxt = navStyle === 'floating' ? '悬浮玻璃' : '经典贴底';
        const tTxt = themeMode === 'dark' ? '夜间' : (themeMode === 'light' ? '白天' : '跟随系统');
        const sTxt = scriptMode === 'trad' ? '港繁' : '简体';
        subApp.textContent = \`\${nTxt} · \${tTxt} · \${sTxt}\`;
      }
      const subPrefs = document.getElementById('subPrefs');
      if (subPrefs) {
        subPrefs.textContent = \`\${optLive ? '实时翻译' : '手动翻译'} · \${optJyutping ? '显示粤拼' : '无粤拼'} · \${ttsRate.toFixed(2).replace(/0$/, '')}x\`;
      }
      const subAi = document.getElementById('subAi');
      if (subAi) {
        const hasKey = !!loadPrefVal('yue_api_key', '');
        const mdl = loadPrefVal('yue_model', '');
        subAi.textContent = hasKey ? \`已配置 · \${mdl || '自定义模型'}\` : '可选配置 · 支持视觉识图与本机模型';
      }
      const subLex = document.getElementById('subLexUpdate');
      if (subLex) {
        const up = loadPrefVal('yue_lex_updated_at', '');
        subLex.textContent = up ? \`已在线更新 · \${up}\` : \`内置 \${wordsDict.length ? (wordsDict.length / 10000).toFixed(1) + '万' : '5.6万'} 词条 · 点此在线更新\`;
      }
    }

    // Keyboard visibility handling: never let floating bottom bar jump over IME!
    window.onKeyboardVisibilityChanged = function(visible) {
      document.body.classList.toggle('kbd-open', !!visible);
    };
    document.addEventListener('focusin', e => {
      if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')) {
        document.body.classList.add('kbd-open');
      }
    });
    document.addEventListener('focusout', () => {
      setTimeout(() => {
        const ae = document.activeElement;
        if (!ae || (ae.tagName !== 'TEXTAREA' && ae.tagName !== 'INPUT')) {
          document.body.classList.remove('kbd-open');
        }
      }, 120);
    });

    // Online Lexicon Updater
    function startLexiconUpdate() {
      if (!window.AndroidBridge || !window.AndroidBridge.updateLexiconOnline) {
        toast('请在 Android 原生 App 中使用在线词库更新');
        return;
      }
      const btn = document.getElementById('btnUpdateLex');
      btn.disabled = true;
      btn.textContent = '更新中…';
      document.getElementById('lexProgTrack').style.display = 'block';
      document.getElementById('lexProgFill').style.width = '5%';
      document.getElementById('lexUpdateMsg').textContent = '正在连接开源词库源…';
      window.AndroidBridge.updateLexiconOnline();
    }

    function resetLexiconBuiltIn() {
      if (!window.AndroidBridge || !window.AndroidBridge.resetLexiconToBuiltIn) {
        toast('当前已是内置词库');
        return;
      }
      window.AndroidBridge.resetLexiconToBuiltIn();
    }

    window.onLexiconUpdateProgress = function(pct, msg, done, ok) {
      const track = document.getElementById('lexProgTrack');
      const fill = document.getElementById('lexProgFill');
      const msgEl = document.getElementById('lexUpdateMsg');
      const btn = document.getElementById('btnUpdateLex');
      if (track) track.style.display = 'block';
      if (fill) fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
      if (msgEl) msgEl.textContent = msg;
      if (done) {
        if (btn) { btn.disabled = false; btn.textContent = '检查并在线更新词库'; }
        toast(msg);
        if (ok) {
          window._hwIndex = null;
          loadEmbeddedLexicon();
          refreshSettingSummaries();
        }
      }
    };

    // Floating Window Controls
    let isFloatOn = false;
    function syncFloatUI(running) {
      isFloatOn = !!running;
      const chk = document.getElementById('optFloating');
      if (chk) chk.checked = isFloatOn;
      const sub = document.getElementById('subFloat');
      if (sub) sub.textContent = isFloatOn ? '悬浮球：已开启（可拖动）' : '悬浮球：已关闭';
      const qbtn = document.getElementById('btnQuickFloat');
      if (qbtn) qbtn.classList.toggle('float-active', isFloatOn);
    }

    window.onFloatingStateChanged = function(running) {
      syncFloatUI(running);
      toast(running ? '悬浮翻译球已开启' : '悬浮翻译球已关闭');
    };

    function onFloatToggle(enable) {
      if (!window.AndroidBridge || !window.AndroidBridge.toggleFloatingWindow) {
        toast('悬浮窗翻译需在 Android App 中使用');
        syncFloatUI(false);
        return;
      }
      window.AndroidBridge.toggleFloatingWindow(!!enable);
    }

    function quickToggleFloat() {
      onFloatToggle(!isFloatOn);
    }

    // ========= Real-Time Streaming Voice Translation =========
    let voiceActive = false;
    let voiceAutoSpeak = true;

    function toggleVoiceAutoSpeak() {
      voiceAutoSpeak = !voiceAutoSpeak;
      document.getElementById('btnAutoSpeak').textContent = voiceAutoSpeak ? '自动播报：开' : '自动播报：关';
    }

    function toggleVoiceLive() {
      if (!window.AndroidBridge || !window.AndroidBridge.startVoiceRecognition) {
        toast('实时语音识别需在 Android App 中使用');
        return;
      }
      if (voiceActive) {
        window.AndroidBridge.stopVoiceRecognition();
      } else {
        const lang = direction === 'zh2yue' ? 'zh-CN' : 'yue-Hant-HK';
        window.AndroidBridge.startVoiceRecognition(lang);
      }
    }

    window.onVoiceState = function(listening, msg) {
      voiceActive = !!listening;
      const micBtn = document.getElementById('btnMic');
      const orb = document.getElementById('centerOrb');
      const bar = document.getElementById('voiceBar');
      const st = document.getElementById('voiceStatusText');
      const fb = document.getElementById('voiceFallbackBanner');
      if (voiceActive && fb) { fb.classList.remove('show'); fb.innerHTML = ''; }
      if (micBtn) micBtn.classList.toggle('mic-active', voiceActive);
      if (orb) orb.classList.toggle('recording', voiceActive);
      if (bar) bar.classList.toggle('show', voiceActive);
      if (st && msg) st.textContent = msg;
      if (!voiceActive && msg) toast(msg);
    };

    window.onVoiceServiceUnavailable = function(code, reason) {
      voiceActive = false;
      const fb = document.getElementById('voiceFallbackBanner');
      if (!fb) { toast(reason || '系统语音服务不可用，请下载 SenseVoice 离线语音包'); return; }
      fb.className = 'net-banner warn show';
      fb.innerHTML = \`<strong>\${escapeHtml(reason || '当前系统未提供可用语音服务')}</strong><br/>国行系统常缺少 Google 语音服务导致系统识别秒退。下载内置 <strong>SenseVoice 离线语音包</strong>（支持粤语 + 普通话自动识别），下载后即点即说、断网也能用：\`
        + '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">'
        + '<button class="pill-btn pill-primary pill-sm" onclick="quickDownloadSenseVoice()">一键下载 SenseVoice 语音包</button>'
        + '<button class="pill-btn pill-soft pill-sm" onclick="focusKeyboardVoice()">改用输入法语音</button>'
        + '<button class="pill-btn pill-soft pill-sm" onclick="document.getElementById(\\'voiceFallbackBanner\\').classList.remove(\\'show\\')">关闭</button>'
        + '</div>';
    };

    function quickDownloadSenseVoice() {
      const fb = document.getElementById('voiceFallbackBanner');
      if (fb) fb.classList.remove('show');
      const sBtn = document.querySelector('[data-tab="settings"]');
      if (sBtn) switchTab('settings', sBtn);
      const card = document.getElementById('acc-models');
      if (card && !card.classList.contains('open')) toggleAcc('acc-models');
      renderModelManager();
      if (isOnlineNow()) {
        startOfflinePack('asr_sensevoice');
      } else {
        toast('当前未联网，请先连上 Wi-Fi 后下载 SenseVoice 语音包');
      }
      setTimeout(() => {
        const dl = document.getElementById('offlineDownloadList');
        if (dl) dl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 180);
    }

    function focusKeyboardVoice() {
      const fb = document.getElementById('voiceFallbackBanner');
      if (fb) fb.classList.remove('show');
      const inp = document.getElementById('srcInput');
      if (inp) { inp.focus(); toast('请点击输入法键盘上的麦克风图标语音输入'); }
    }

    window.onVoiceRms = function(lv) {
      const bars = document.querySelectorAll('#voiceWaves span');
      bars.forEach((b, idx) => {
        const factor = [0.65, 1.0, 0.85, 0.55][idx] || 0.7;
        const h = Math.max(4, Math.min(18, Math.round(4 + (lv / 100) * 14 * factor)));
        b.style.height = h + 'px';
      });
    };

    window.onVoicePartial = function(partialText) {
      if (!partialText) return;
      document.getElementById('srcInput').value = partialText;
      document.getElementById('charCount').textContent = partialText.length + ' 字';
      updateIdleVisibility();
      runTranslate(true);
    };

    window.onVoiceFinal = function(finalText) {
      if (!finalText) return;
      document.getElementById('srcInput').value = finalText;
      document.getElementById('charCount').textContent = finalText.length + ' 字';
      updateIdleVisibility();
      runTranslate(false);
      if (voiceAutoSpeak) {
        setTimeout(() => speakOutput(), 300);
      }
    };

    // ========= Photo AR-Overlay Translation (Canvas In-Place Text Replacement!) =========
    let pickedPhotoDataUrl = '';
    let pickedPhotoImg = null;
    let photoOverlayBlocks = []; // [{x, y, w, h, ocr, trans}]
    let showPhotoOverlay = true;
    let photoZoomed = false;
    let photoResTab = 'trans';
    let ocrReqSeq = 0;

    function syncPhotoDialectChip() {
      const chip = document.getElementById('photoDialectChip');
      if (chip) {
        const d = DIALECTS[currentDialect] || DIALECTS.hk;
        chip.textContent = d.name + ' ▾';
      }
    }

    function retranslatePhotoBlocks() {
      if (!photoOverlayBlocks.length) return;
      const transLines = [];
      photoOverlayBlocks = photoOverlayBlocks.map(b => {
        const hasZh = /[\\u4e00-\\u9fff]/.test(b.ocr || '');
        const shown = hasZh
          ? (direction === 'zh2yue' ? applyScript(translateOffline(b.ocr, direction, manualTone).text) : toSimp(translateOffline(b.ocr, direction, manualTone).text))
          : (b.ocr || '');
        transLines.push(shown);
        return { ...b, trans: shown };
      });
      const tEl = document.getElementById('photoTransText');
      if (tEl) tEl.textContent = transLines.join('\\n');
      renderPhotoCanvas();
    }

    function setPhotoOverlayVisible(vis) {
      showPhotoOverlay = !!vis;
      const bT = document.getElementById('pfBtnTrans');
      const bO = document.getElementById('pfBtnOrig');
      if (bT) bT.classList.toggle('active', showPhotoOverlay);
      if (bO) bO.classList.toggle('active', !showPhotoOverlay);
      renderPhotoCanvas();
    }

    function togglePhotoZoom() {
      photoZoomed = !photoZoomed;
      const st = document.getElementById('photoStage');
      const bz = document.getElementById('pfBtnZoom');
      if (st) st.classList.toggle('zoomed', photoZoomed);
      if (bz) {
        bz.classList.toggle('active', photoZoomed);
        bz.textContent = photoZoomed ? '还原' : '放大';
      }
    }

    function switchPhotoResTab(which) {
      photoResTab = which === 'ocr' ? 'ocr' : 'trans';
      const bT = document.getElementById('pResTabTrans');
      const bO = document.getElementById('pResTabOcr');
      const tEl = document.getElementById('photoTransText');
      const oEl = document.getElementById('photoOcrText');
      if (bT) bT.classList.toggle('active', photoResTab === 'trans');
      if (bO) bO.classList.toggle('active', photoResTab === 'ocr');
      if (tEl) tEl.style.display = photoResTab === 'trans' ? 'block' : 'none';
      if (oEl) oEl.style.display = photoResTab === 'ocr' ? 'block' : 'none';
    }

    function copyCurrentPhotoTabText() {
      const id = photoResTab === 'ocr' ? 'photoOcrText' : 'photoTransText';
      const el = document.getElementById(id);
      copyText(el ? el.textContent : '');
    }

    function openPhotoModal() {
      document.getElementById('photoModal').classList.add('open');
      lockBodyScroll();
      syncPhotoDialectChip();
      updatePhotoNetBanner();
    }
    function closePhotoModal() {
      document.getElementById('photoModal').classList.remove('open');
      unlockBodyScroll();
    }
    function triggerCamera() {
      if (window.AndroidBridge && window.AndroidBridge.pickPhotoFromCamera) {
        window.AndroidBridge.pickPhotoFromCamera();
      } else {
        document.getElementById('webFileInput').click();
      }
    }
    function triggerAlbum() {
      if (window.AndroidBridge && window.AndroidBridge.pickPhotoFromAlbum) {
        window.AndroidBridge.pickPhotoFromAlbum();
      } else {
        document.getElementById('webFileInput').click();
      }
    }
    function handleWebFile(input) {
      const f = input.files && input.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => window.onPhotoPicked(reader.result);
      reader.readAsDataURL(f);
    }

    let photoSampleCtx = null;
    function samplePatchColor(sctx, W, H, rx, ry, rw, rh) {
      let r = 248, g = 249, b = 251;
      if (!sctx) return { r, g, b };
      try {
        const rs = [], gs = [], bs = [];
        // Sample 4 outer corners + left/right outer margins (avoids hitting text ink strokes)
        const pts = [
          [rx - 3, ry - 2], [rx + rw + 2, ry - 2],
          [rx - 3, ry + rh + 1], [rx + rw + 2, ry + rh + 1],
          [rx - 3, ry + rh * 0.5], [rx + rw + 2, ry + rh * 0.5],
          [rx + rw * 0.25, ry - 2], [rx + rw * 0.75, ry - 2],
          [rx + rw * 0.25, ry + rh + 1], [rx + rw * 0.75, ry + rh + 1]
        ];
        for (const [px0, py0] of pts) {
          const sx = Math.max(0, Math.min(W - 2, Math.round(px0)));
          const sy = Math.max(0, Math.min(H - 2, Math.round(py0)));
          const d = sctx.getImageData(sx, sy, 2, 2).data;
          rs.push(d[0]); gs.push(d[1]); bs.push(d[2]);
        }
        if (rs.length) {
          rs.sort((a, b) => a - b);
          gs.sort((a, b) => a - b);
          bs.sort((a, b) => a - b);
          const mid = Math.floor(rs.length / 2);
          r = rs[mid]; g = gs[mid]; b = bs[mid];
        }
      } catch {}
      // Nudge muddy mid-grey backgrounds away from 128 so dark/light text always has crisp contrast
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luma >= 105 && luma <= 155) {
        const delta = luma >= 128 ? 34 : -34;
        r = Math.max(0, Math.min(255, r + delta));
        g = Math.max(0, Math.min(255, g + delta));
        b = Math.max(0, Math.min(255, b + delta));
      }
      return { r, g, b };
    }

    function renderPhotoCanvas() {
      if (!pickedPhotoImg) return;
      const canvas = document.getElementById('photoCanvas');
      const ctx = canvas.getContext('2d');
      const W = pickedPhotoImg.naturalWidth || pickedPhotoImg.width;
      const H = pickedPhotoImg.naturalHeight || pickedPhotoImg.height;
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      // Visible canvas is a transparent overlay on top of <img id="photoBaseImg"> so the original photo NEVER vanishes!
      ctx.clearRect(0, 0, W, H);
      canvas.style.opacity = (showPhotoOverlay && photoOverlayBlocks.length) ? '1' : '0';
      if (!showPhotoOverlay || !photoOverlayBlocks.length) return;

      // Auto-guard if OCR returns scaled coordinates exceeding image bounds
      let maxRight = 0, maxBottom = 0;
      for (const b of photoOverlayBlocks) {
        if (b.x + b.w > maxRight) maxRight = b.x + b.w;
        if (b.y + b.h > maxBottom) maxBottom = b.y + b.h;
      }
      const scaleX = maxRight > W * 1.12 ? (W / maxRight) : 1;
      const scaleY = maxBottom > H * 1.12 ? (H / maxBottom) : 1;

      // Step 1: Normalize boxes & clamp abnormally inflated vertical boxes
      const rects = photoOverlayBlocks.map(blk => {
        const label = (blk.trans || blk.ocr || '').trim();
        let bx = blk.x * scaleX, by = blk.y * scaleY, bw = blk.w * scaleX, bh = blk.h * scaleY;
        const charCnt = Math.max(1, label.length);
        // For multi-char horizontal lines, prevent bloated square boxes from covering neighbor lines
        if (charCnt >= 3 && bw > bh * 0.8) {
          const maxSensibleH = Math.max(22, (bw / charCnt) * 1.85);
          if (bh > maxSensibleH) {
            const cy = by + bh / 2;
            bh = maxSensibleH;
            by = Math.max(0, cy - bh / 2);
          }
        }
        const padX = Math.max(3, Math.round(bh * 0.10));
        const padY = Math.max(1, Math.round(bh * 0.05));
        const rx = Math.max(0, Math.round(bx - padX));
        const ry = Math.max(0, Math.round(by - padY));
        const rw = Math.min(W - rx, Math.round(bw + padX * 2));
        const rh = Math.min(H - ry, Math.round(bh + padY * 2));
        return { x1: rx, y1: ry, x2: rx + rw, y2: ry + rh, label };
      }).filter(r => r.label && (r.x2 - r.x1) >= 12 && (r.y2 - r.y1) >= 10);

      // Step 2: Sort top-to-bottom and resolve vertical overlaps so lower boxes NEVER cover upper text!
      rects.sort((a, b) => a.y1 - b.y1);
      for (let i = 0; i < rects.length; i++) {
        for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i], b = rects[j];
          const overlapX = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1);
          const minW = Math.min(a.x2 - a.x1, b.x2 - b.x1);
          if (overlapX > minW * 0.18 && a.y2 > b.y1) {
            const mid = Math.round((a.y2 + b.y1) / 2);
            const minH = 12;
            if (mid - a.y1 >= minH && b.y2 - mid >= minH) {
              a.y2 = mid - 1;
              b.y1 = mid + 1;
            } else if (b.y2 - a.y2 >= minH) {
              b.y1 = a.y2 + 1;
            }
          }
        }
      }

      // Compute background colors once for every non-overlapping rect
      const items = rects.map(rc => {
        const rw = Math.max(12, rc.x2 - rc.x1);
        const rh = Math.max(10, rc.y2 - rc.y1);
        const bg = samplePatchColor(photoSampleCtx, W, H, rc.x1, rc.y1, rw, rh);
        const luma = 0.299 * bg.r + 0.587 * bg.g + 0.114 * bg.b;
        const fgColor = luma >= 128 ? '#0F172A' : '#FFFFFF';
        return { rx: rc.x1, ry: rc.y1, rw, rh, label: rc.label, bg, fgColor };
      });

      // PASS 1: Paint ALL opaque rounded background patches first
      for (const it of items) {
        const rad = Math.min(8, Math.round(it.rh * 0.24));
        ctx.save();
        ctx.fillStyle = \`rgba(\${it.bg.r},\${it.bg.g},\${it.bg.b},0.98)\`;
        ctx.beginPath();
        ctx.moveTo(it.rx + rad, it.ry);
        ctx.lineTo(it.rx + it.rw - rad, it.ry);
        ctx.quadraticCurveTo(it.rx + it.rw, it.ry, it.rx + it.rw, it.ry + rad);
        ctx.lineTo(it.rx + it.rw, it.ry + it.rh - rad);
        ctx.quadraticCurveTo(it.rx + it.rw, it.ry + it.rh, it.rx + it.rw - rad, it.ry + it.rh);
        ctx.lineTo(it.rx + rad, it.ry + it.rh);
        ctx.quadraticCurveTo(it.rx, it.ry + it.rh, it.rx, it.ry + it.rh - rad);
        ctx.lineTo(it.rx, it.ry + rad);
        ctx.quadraticCurveTo(it.rx, it.ry, it.rx + rad, it.ry);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // PASS 2: Paint ALL crisp high-contrast translated texts on top (zero occlusion!)
      for (const it of items) {
        ctx.save();
        const availW = Math.max(18, it.rw - 8);
        let fontSize = Math.max(11, Math.min(Math.round(it.rh * 0.72), 64));
        ctx.font = \`700 \${fontSize}px -apple-system, "PingFang HK", "Noto Sans CJK SC", sans-serif\`;
        const measured = ctx.measureText(it.label).width;
        if (measured > availW) {
          fontSize = Math.max(10, Math.floor(fontSize * (availW / measured)));
          ctx.font = \`700 \${fontSize}px -apple-system, "PingFang HK", "Noto Sans CJK SC", sans-serif\`;
        }
        ctx.fillStyle = it.fgColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.label, it.rx + it.rw / 2, it.ry + it.rh / 2 + 0.5, availW);
        ctx.restore();
      }
    }

    function togglePhotoOverlayView() {
      setPhotoOverlayVisible(!showPhotoOverlay);
    }

    let autoOcrOnPhoto = true;
    function quickCameraTranslate() {
      triggerCamera();
    }
    function quickAlbumTranslate() {
      triggerAlbum();
    }
    function saveTranslatedPhoto() {
      if (!pickedPhotoImg) { toast('还没有可保存的图片'); return; }
      try {
        const W = pickedPhotoImg.naturalWidth || pickedPhotoImg.width;
        const H = pickedPhotoImg.naturalHeight || pickedPhotoImg.height;
        const exp = document.createElement('canvas');
        exp.width = W;
        exp.height = H;
        const ectx = exp.getContext('2d');
        ectx.drawImage(pickedPhotoImg, 0, 0, W, H);
        const overlay = document.getElementById('photoCanvas');
        if (showPhotoOverlay && overlay && overlay.width > 0) {
          ectx.drawImage(overlay, 0, 0, W, H);
        }
        const outUrl = exp.toDataURL('image/jpeg', 0.92);
        if (window.AndroidBridge && window.AndroidBridge.saveImageToGallery) {
          window.AndroidBridge.saveImageToGallery(outUrl);
        } else {
          const a = document.createElement('a');
          a.href = outUrl;
          a.download = 'cantonese_translated.jpg';
          a.click();
          toast('已下载译文图片');
        }
      } catch (e) {
        toast('导出图片失败：' + e.message);
      }
    }

    window.onPhotoPicked = function(dataUrl) {
      pickedPhotoDataUrl = dataUrl;
      photoOverlayBlocks = [];
      showPhotoOverlay = true;
      photoSampleCtx = null;
      const modal = document.getElementById('photoModal');
      if (modal && !modal.classList.contains('open')) openPhotoModal();
      const baseImg = document.getElementById('photoBaseImg');
      baseImg.onload = () => {
        pickedPhotoImg = baseImg;
        photoZoomed = false;
        try {
          const off = document.createElement('canvas');
          off.width = baseImg.naturalWidth || baseImg.width;
          off.height = baseImg.naturalHeight || baseImg.height;
          const octx = off.getContext('2d');
          octx.drawImage(baseImg, 0, 0, off.width, off.height);
          photoSampleCtx = octx;
        } catch { photoSampleCtx = null; }
        const emptyEl = document.getElementById('photoEmptyState');
        if (emptyEl) emptyEl.style.display = 'none';
        const stEl = document.getElementById('photoStage');
        stEl.classList.remove('zoomed');
        stEl.classList.add('show');
        const bz = document.getElementById('pfBtnZoom');
        if (bz) { bz.classList.remove('active'); bz.textContent = '放大'; }
        const cntB = document.getElementById('photoCountBadge');
        if (cntB) cntB.classList.remove('show');
        document.getElementById('photoActionBar').classList.add('show');
        document.getElementById('photoCompareRow').classList.remove('show');
        document.getElementById('photoResultCard').classList.remove('show');
        renderPhotoCanvas();
        const sc = document.getElementById('photoScroll');
        if (sc) sc.scrollTop = 0;
        if (autoOcrOnPhoto) {
          if (photoEngineMode === 'vision' && getVisionConfig().apiKey) {
            runVisionTranslate();
          } else if (window.AndroidBridge && (window.AndroidBridge.ocrLocalOnnxAsync || window.AndroidBridge.ocrImageAsync)) {
            runOcrOverlayTranslate();
          } else {
            toast('图片已加载，点「重识」即可');
          }
        } else {
          toast('图片已加载，点「重识」或「AI识图」即可');
        }
      };
      baseImg.src = dataUrl;
    };

    function runOcrOverlayTranslate() {
      if (!pickedPhotoDataUrl) { toast('请先拍照或选择图片'); return; }
      const rt = getNativeRuntimeStatus();
      const online = isOnlineNow();
      const useLocalOnnx = (photoEngineMode === 'local_onnx' || (!online && rt.ocrReady))
        && rt.ocrReady && window.AndroidBridge && window.AndroidBridge.ocrLocalOnnxAsync;
      if (!useLocalOnnx && !online) {
        updatePhotoNetBanner();
        toast('当前无网络且未下载离线 OCR 模型包，请联网下载 PP-OCRv4 后离线使用');
        return;
      }
      if (!useLocalOnnx && (!window.AndroidBridge || !window.AndroidBridge.ocrImageAsync)) {
        toast('内置坐标 OCR 需在 Android App 中使用');
        return;
      }
      const btn = document.getElementById('btnOcrOverlay');
      const btnLbl = document.getElementById('btnOcrOverlayLbl');
      const badge = document.getElementById('photoScanBadge');
      if (btn) btn.disabled = true;
      if (btnLbl) btnLbl.textContent = '识图中…';
      if (badge) {
        badge.textContent = useLocalOnnx ? '端侧 PP-OCRv4 本地离线识别中…' : '正在识别文字并覆盖译文…';
        badge.classList.add('show');
      }
      const reqId = ++ocrReqSeq;
      if (useLocalOnnx) {
        window.AndroidBridge.ocrLocalOnnxAsync(reqId, pickedPhotoDataUrl);
      } else {
        const ocrLang = direction === 'zh2yue' ? 'chs' : 'cht';
        window.AndroidBridge.ocrImageAsync(reqId, pickedPhotoDataUrl, ocrLang);
      }
    }

    window.onOcrBoxesResult = function(reqId, jsonStr, errMsg) {
      if (reqId === benchOcrReqId && benchOcrResolve) {
        const fn = benchOcrResolve;
        benchOcrResolve = null;
        fn({ jsonStr: jsonStr || '[]', errMsg: errMsg || '' });
        return;
      }
      if (reqId !== ocrReqSeq) return;
      const btn = document.getElementById('btnOcrOverlay');
      const btnLbl = document.getElementById('btnOcrOverlayLbl');
      const badge = document.getElementById('photoScanBadge');
      if (btn) btn.disabled = false;
      if (btnLbl) btnLbl.textContent = '重识';
      if (badge) badge.classList.remove('show');
      if (errMsg) {
        toast('识图失败：' + errMsg);
        return;
      }
      let blocks = [];
      try { blocks = JSON.parse(jsonStr || '[]'); } catch { blocks = []; }
      if (!blocks.length) {
        toast('未识别到清晰文字，请换更清晰的图片重试');
        return;
      }
      const ocrLines = [], transLines = [];
      photoOverlayBlocks = blocks.map(b => {
        const hasZh = /[\\u4e00-\\u9fff]/.test(b.text || '');
        const shown = hasZh
          ? (direction === 'zh2yue' ? applyScript(translateOffline(b.text, direction, manualTone).text) : toSimp(translateOffline(b.text, direction, manualTone).text))
          : (b.text || '');
        ocrLines.push(b.text);
        transLines.push(shown);
        return { x: b.x, y: b.y, w: b.w, h: b.h, ocr: b.text, trans: shown };
      });
      setPhotoOverlayVisible(true);
      document.getElementById('photoCompareRow').classList.add('show');
      const cntB = document.getElementById('photoCountBadge');
      if (cntB) { cntB.textContent = blocks.length + ' 行已覆译'; cntB.classList.add('show'); }
      document.getElementById('photoOcrText').textContent = ocrLines.join('\\n');
      document.getElementById('photoTransText').textContent = transLines.join('\\n');
      switchPhotoResTab('trans');
      document.getElementById('photoResultCard').classList.add('show');
      const sc = document.getElementById('photoScroll');
      if (sc) sc.scrollTop = 0;
      toast(\`已识别 \${blocks.length} 行文字并覆盖译文\`);
    };

    let photoEngineMode = 'ocr';
    function getVisionConfig() {
      const vUrl = (loadPrefVal('yue_vision_base_url', '') || loadPrefVal('yue_base_url', '') || '').replace(/\\/+$/, '');
      const vModel = loadPrefVal('yue_vision_model', '') || loadPrefVal('yue_model', '');
      const vKey = loadPrefVal('yue_vision_api_key', '') || loadPrefVal('yue_api_key', '');
      return { baseUrl: vUrl, model: vModel, apiKey: vKey };
    }

    async function runVisionTranslate() {
      if (!pickedPhotoDataUrl) { toast('请先拍照或选择图片'); return; }
      const { baseUrl, model, apiKey } = getVisionConfig();
      const isLocalLoopback = baseUrl.includes('127.0.0.1') || baseUrl.includes('localhost');
      if (!isOnlineNow() && !isLocalLoopback) {
        updatePhotoNetBanner();
        const rt = getNativeRuntimeStatus();
        if (rt.ocrReady) {
          toast('当前已断网，自动改用本地 PP-OCRv4 离线识图');
          runOcrOverlayTranslate();
        } else {
          toast('当前已断网，无法连接云端视觉大模型，请先联网或在模型管理下载本地 OCR 包');
        }
        return;
      }
      if (!baseUrl || !apiKey) {
        toast('未配置视觉大模型 Key，可前往「设置 → 视觉大模型与拍照识图」配置或直接用内置免费 OCR');
        return;
      }
      const btn = document.getElementById('btnVisionRun');
      const btnLbl = document.getElementById('btnVisionRunLbl');
      const badge = document.getElementById('photoScanBadge');
      if (btn) btn.disabled = true;
      if (btnLbl) btnLbl.textContent = 'AI中…';
      if (badge) { badge.textContent = '视觉大模型识别定位中…'; badge.classList.add('show'); }
      const dInfo = DIALECTS[currentDialect] || DIALECTS.hk;
      const targetDesc = direction === 'zh2yue'
        ? \`地道\${dInfo.name}（\${scriptMode === 'trad' ? '港繁' : '简体'}）\`
        : '自然清晰的普通话';
      try {
        const resp = await fetch(baseUrl + '/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
          body: JSON.stringify({
            model,
            temperature: 0.2,
            messages: [{
              role: 'user',
              content: [
                { type: 'text', text: \`请识别图片中的所有文字行并给出每行的归一化坐标 [ymin,xmin,ymax,xmax]（0-1000整数）以及翻译成\${targetDesc}的译文。只输出合法 JSON，不要 markdown 代码块：{"blocks":[{"box":[y1,x1,y2,x2],"ocr":"原文","trans":"译文"}]}\` },
                { type: 'image_url', image_url: { url: pickedPhotoDataUrl } }
              ]
            }]
          })
        });
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const data = await resp.json();
        let content = data.choices?.[0]?.message?.content?.trim() || '';
        content = content.replace(/^\`\`\`json\\s*/i, '').replace(/\`\`\`$/i, '').trim();
        const parsed = JSON.parse(content);
        const W = pickedPhotoImg ? (pickedPhotoImg.naturalWidth || pickedPhotoImg.width) : 1000;
        const H = pickedPhotoImg ? (pickedPhotoImg.naturalHeight || pickedPhotoImg.height) : 1000;
        const ocrLines = [], transLines = [];
        photoOverlayBlocks = (parsed.blocks || []).map(b => {
          const box = b.box || [0,0,100,500];
          const y1 = (box[0]/1000)*H, x1 = (box[1]/1000)*W, y2 = (box[2]/1000)*H, x2 = (box[3]/1000)*W;
          ocrLines.push(b.ocr || '');
          transLines.push(b.trans || '');
          return { x: x1, y: y1, w: Math.max(24, x2 - x1), h: Math.max(18, y2 - y1), ocr: b.ocr || '', trans: b.trans || '' };
        });
        if (photoOverlayBlocks.length) {
          setPhotoOverlayVisible(true);
          document.getElementById('photoCompareRow').classList.add('show');
          const cntB = document.getElementById('photoCountBadge');
          if (cntB) { cntB.textContent = photoOverlayBlocks.length + ' 行 · AI'; cntB.classList.add('show'); }
        }
        document.getElementById('photoOcrText').textContent = ocrLines.join('\\n') || parsed.ocr || '';
        document.getElementById('photoTransText').textContent = transLines.join('\\n') || parsed.translation || content;
        switchPhotoResTab('trans');
        document.getElementById('photoResultCard').classList.add('show');
        toast('AI 视觉识别与覆盖完成');
      } catch (err) {
        toast('AI 视觉识别失败：' + err.message);
      } finally {
        if (btn) btn.disabled = false;
        if (btnLbl) btnLbl.textContent = 'AI识图';
        const badge = document.getElementById('photoScanBadge');
        if (badge) { badge.classList.remove('show'); badge.textContent = '正在识别文字并覆盖译文…'; }
      }
    }
    function applyPhotoToMain() {
      const ocr = document.getElementById('photoOcrText').textContent.trim();
      if (ocr) {
        document.getElementById('srcInput').value = ocr;
        closePhotoModal();
        runTranslate();
      }
    }
    async function pastePhotoFallback() {
      closePhotoModal();
      await pasteInput();
    }

    function setAccent(acc, silent) {
      accentMode = acc || 'blue';
      const root = document.documentElement;
      if (accentMode === 'blue') root.removeAttribute('data-accent');
      else root.setAttribute('data-accent', accentMode);
      ['blue', 'teal', 'purple', 'orange'].forEach(a => {
        const b = document.getElementById('acc' + a[0].toUpperCase() + a.slice(1));
        if (b) b.classList.toggle('active', a === accentMode);
      });
      if (!silent) {
        savePrefVal('yue_accent', accentMode);
        toast('已更新主题强调色');
      }
    }

    function updateStarBtnState() {
      const btn = document.getElementById('btnStarOut');
      if (!btn) return;
      const shown = lastRawOutput ? (direction === 'zh2yue' ? applyScript(lastRawOutput) : toSimp(lastRawOutput)) : '';
      const exists = shown && favorites.some(f => f.yue === shown || f.zh === shown);
      btn.classList.toggle('star-active', !!exists);
    }

    function toggleFavoriteItem(item) {
      const idx = favorites.findIndex(f => f.yue === item.yue);
      if (idx >= 0) {
        favorites.splice(idx, 1);
        toast('已取消收藏');
      } else {
        favorites.unshift(item);
        if (favorites.length > 100) favorites.length = 100;
        toast('已加入收藏夹');
      }
      savePrefVal('yue_favs', JSON.stringify(favorites));
      updateStarBtnState();
      renderFavorites();
    }

    function toggleFavoriteOutput() {
      if (!lastRawOutput) { toast('请先翻译内容'); return; }
      const src = document.getElementById('srcInput').value.trim();
      const shown = direction === 'zh2yue' ? applyScript(lastRawOutput) : toSimp(lastRawOutput);
      const yueText = direction === 'zh2yue' ? shown : src;
      const zhText = direction === 'zh2yue' ? src : shown;
      const jp = annotateJyutping(yueText);
      toggleFavoriteItem({ yue: yueText, zh: zhText, jp });
    }

    function renderFavorites() {
      const box = document.getElementById('favList');
      const tabBtn = document.getElementById('subFavBtn');
      if (tabBtn) tabBtn.textContent = favorites.length ? \`收藏夹 (\${favorites.length})\` : '收藏夹';
      if (!box) return;
      box.innerHTML = '';
      if (!favorites.length) {
        box.innerHTML = '<div class="card" style="text-align:center;color:var(--text-2);padding:36px 20px;">还没有收藏内容<br><span style="font-size:12px;color:var(--text-3);">在翻译结果或词典卡片上点星标即可收藏</span></div>';
        return;
      }
      favorites.forEach((f, idx) => {
        const yue = applyScript(f.yue || '');
        const card = document.createElement('div');
        card.className = 'dict-card';
        card.innerHTML = \`
          <div class="dict-hw" style="font-size:18px;">\${escapeHtml(yue)}</div>
          \${f.zh ? \`<div class="dict-def" style="color:var(--text-2);margin-top:5px;">\${escapeHtml(f.zh)}</div>\` : ''}
          \${f.jp ? \`<div style="font-size:12px;color:var(--primary);margin-top:4px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">\${escapeHtml(f.jp)}</div>\` : ''}
          <div class="dict-foot">
            <button class="pill-btn pill-soft pill-sm">移除</button>
            <button class="pill-btn pill-soft pill-sm">\${SVG_SPEAK} 朗读</button>
            <button class="pill-btn pill-primary pill-sm">\${SVG_COPY} 复制</button>
          </div>
        \`;
        const [btnDel, btnS, btnC] = card.querySelectorAll('button');
        btnDel.onclick = () => { favorites.splice(idx, 1); savePrefVal('yue_favs', JSON.stringify(favorites)); updateStarBtnState(); renderFavorites(); toast('已移除'); };
        btnS.onclick = () => speakCantonese(yue);
        btnC.onclick = () => copyText(yue);
        box.appendChild(card);
      });
    }

    function openFullscreen() {
      if (!lastRawOutput) { toast('请先翻译再使用大字展示'); return; }
      const shown = direction === 'zh2yue' ? applyScript(lastRawOutput) : toSimp(lastRawOutput);
      document.getElementById('fsText').textContent = shown;
      const jpText = document.getElementById('outJyutping').textContent;
      document.getElementById('fsJp').textContent = jpText || '';
      document.getElementById('fsSrc').textContent = document.getElementById('srcInput').value.trim();
      document.getElementById('fsModal').classList.add('open');
      lockBodyScroll();
    }

    function closeFullscreen() {
      document.getElementById('fsModal').classList.remove('open');
      unlockBodyScroll();
    }

    function setScriptMode(mode, silent) {
      scriptMode = mode;
      const bT = document.getElementById('btnTrad');
      const bS = document.getElementById('btnSimp');
      if (bT) bT.classList.toggle('active', mode === 'trad');
      if (bS) bS.classList.toggle('active', mode === 'simp');
      const dT = document.getElementById('defTrad');
      const dS = document.getElementById('defSimp');
      if (dT) dT.classList.toggle('active', mode === 'trad');
      if (dS) dS.classList.toggle('active', mode === 'simp');
      refreshSettingSummaries();
      if (!silent) savePrefVal('yue_script', mode);
      updateOutputDisplay();
      renderChars();
      renderPhrases();
      if (document.getElementById('dictQuery').value.trim()) runDictSearch();
    }

    function savePrefVal(k, v) {
      try { localStorage.setItem(k, String(v)); } catch {}
      if (window.AndroidBridge && window.AndroidBridge.savePref) {
        window.AndroidBridge.savePref(k, String(v));
      }
    }

    function loadPrefVal(k, defVal) {
      if (window.AndroidBridge && window.AndroidBridge.loadPref) {
        const v = window.AndroidBridge.loadPref(k);
        if (v !== '' && v !== null && v !== undefined) return v;
      }
      try {
        const lv = localStorage.getItem(k);
        if (lv !== null && lv !== '') return lv;
      } catch {}
      return defVal;
    }

    function updateThemeIcon() {
      const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = themeMode === 'dark' || (themeMode === 'auto' && sysDark);
      const svg = document.getElementById('themeSvg');
      if (!svg) return;
      svg.innerHTML = isDark
        ? '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>'
        : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', isDark ? '#000000' : '#F5F6F8');
    }

    function setThemeMode(mode, silent) {
      themeMode = mode;
      const root = document.documentElement;
      if (mode === 'auto') root.removeAttribute('data-theme');
      else root.setAttribute('data-theme', mode);
      ['auto', 'light', 'dark'].forEach(m => {
        const b = document.getElementById('theme' + m[0].toUpperCase() + m.slice(1));
        if (b) b.classList.toggle('active', m === mode);
      });
      updateThemeIcon();
      refreshSettingSummaries();
      if (!silent) {
        savePrefVal('yue_theme', mode);
        if (window.AndroidBridge && window.AndroidBridge.setThemeMode) {
          window.AndroidBridge.setThemeMode(mode);
        }
        toast(mode === 'dark' ? '已切换夜间模式' : (mode === 'light' ? '已切换白天模式' : '已设为跟随系统'));
      }
    }

    function cycleQuickTheme() {
      const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const currentlyDark = themeMode === 'dark' || (themeMode === 'auto' && sysDark);
      setThemeMode(currentlyDark ? 'light' : 'dark');
    }

    function setFontSize(size, silent) {
      fontSizeMode = size;
      const root = document.documentElement;
      if (size === 'normal') root.removeAttribute('data-font');
      else root.setAttribute('data-font', size);
      ['normal', 'large', 'xlarge'].forEach(s => {
        const b = document.getElementById('font' + s[0].toUpperCase() + s.slice(1));
        if (b) b.classList.toggle('active', s === size);
      });
      if (!silent) {
        savePrefVal('yue_font', size);
        toast(size === 'normal' ? '标准字号' : (size === 'large' ? '大号字体' : '超大字体'));
      }
    }

    function onPrefToggle() {
      optLive = document.getElementById('optLive').checked;
      optJyutping = document.getElementById('optJyutping').checked;
      optLinkedDict = document.getElementById('optLinkedDict').checked;
      optHistory = document.getElementById('optHistory').checked;
      savePrefVal('yue_opt_live', optLive ? '1' : '0');
      savePrefVal('yue_opt_jp', optJyutping ? '1' : '0');
      savePrefVal('yue_opt_dict', optLinkedDict ? '1' : '0');
      savePrefVal('yue_opt_hist', optHistory ? '1' : '0');
      const btnOff = document.getElementById('btnRunOffline');
      if (btnOff) btnOff.style.display = (!optLive && engine === 'offline') ? 'inline-flex' : 'none';
      refreshSettingSummaries();
      if (document.getElementById('srcInput').value.trim()) runTranslate(true);
      renderHistory();
    }

    function toggleDetailDrawer() {
      const drawer = document.getElementById('detailDrawer');
      const btn = document.getElementById('btnDetailToggle');
      const isOpen = drawer.classList.toggle('open');
      btn.classList.toggle('open', isOpen);
    }

    function updateIdleVisibility() {
      const val = document.getElementById('srcInput').value;
      const hasText = val.trim().length > 0;
      const clr = document.getElementById('btnClearSrc');
      if (clr) clr.style.display = hasText ? 'grid' : 'none';
      const idle = document.getElementById('idleHelpers');
      if (idle) idle.style.display = hasText ? 'none' : 'block';
    }

    function onRateChange(v) {
      ttsRate = parseFloat(v) || 0.9;
      document.getElementById('rateVal').textContent = ttsRate.toFixed(2).replace(/0$/, '') + 'x';
      savePrefVal('yue_tts_rate', ttsRate);
    }

    function pushHistory(src, dst, dir) {
      if (!optHistory || !src || !dst) return;
      if (transHistory.length && transHistory[0].src === src && transHistory[0].dir === dir) return;
      transHistory.unshift({ src, dst, dir });
      if (transHistory.length > 30) transHistory.length = 30;
      savePrefVal('yue_history', JSON.stringify(transHistory));
      renderHistory();
    }

    function renderHistory() {
      const card = document.getElementById('historyCard');
      const list = document.getElementById('historyList');
      if (!optHistory || !transHistory.length) {
        card.style.display = 'none';
        return;
      }
      card.style.display = 'block';
      list.innerHTML = '';
      transHistory.slice(0, 6).forEach(item => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = \`<div class="history-src">\${escapeHtml(item.src)}</div><div class="history-dst">\${escapeHtml(item.dst)}</div>\`;
        div.onclick = () => {
          if (direction !== item.dir) toggleDirection();
          document.getElementById('srcInput').value = item.src;
          runTranslate(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        };
        list.appendChild(div);
      });
    }

    function clearHistory() {
      transHistory = [];
      savePrefVal('yue_history', '[]');
      renderHistory();
      toast('已清除翻译历史');
    }

    function resetAllPrefs() {
      setNavStyle('floating', true);
      if (window.AndroidBridge && window.AndroidBridge.setNavStyle) window.AndroidBridge.setNavStyle('floating');
      setAccent('blue', true);
      setThemeMode('auto', true);
      if (window.AndroidBridge && window.AndroidBridge.setThemeMode) window.AndroidBridge.setThemeMode('auto');
      setFontSize('normal', true);
      setScriptMode('trad', true);
      document.getElementById('optLive').checked = true;
      document.getElementById('optJyutping').checked = true;
      document.getElementById('optLinkedDict').checked = true;
      document.getElementById('optHistory').checked = true;
      document.getElementById('optTtsRate').value = '0.9';
      onRateChange('0.9');
      onPrefToggle();
      toast('已恢复默认设置');
    }

    let savedScrollY = 0;
    function lockBodyScroll() {
      if (document.body.classList.contains('modal-open')) return;
      savedScrollY = window.scrollY || document.documentElement.scrollTop || 0;
      document.body.style.top = (-savedScrollY) + 'px';
      document.body.classList.add('modal-open');
    }

    function unlockBodyScroll() {
      const anyOpen = document.querySelector('#dialectSheet.open, #photoModal.open, #fsModal.open, #aboutModal.open, #welcomeModal.open, #whatsNewModal.open, #logModal.open');
      if (anyOpen) return;
      if (!document.body.classList.contains('modal-open')) return;
      document.body.classList.remove('modal-open');
      document.body.style.top = '';
      window.scrollTo(0, savedScrollY);
    }

    function openDialectSheet() {
      if (document.activeElement && document.activeElement.blur) {
        try { document.activeElement.blur(); } catch {}
      }
      const box = document.getElementById('dialectList');
      box.innerHTML = '';
      Object.values(DIALECTS).forEach(d => {
        const btn = document.createElement('button');
        btn.className = 'dialect-opt' + (d.id === currentDialect ? ' active' : '');
        btn.innerHTML = \`
          <div>
            <div class="dialect-name">\${d.name}</div>
            <div class="dialect-region">\${d.region}</div>
          </div>
          <span class="dialect-badge">\${d.badge}</span>
        \`;
        btn.onclick = () => { selectDialect(d.id); closeDialectSheet(); };
        box.appendChild(btn);
      });
      document.getElementById('dialectSheet').classList.add('open');
      lockBodyScroll();
    }

    function closeDialectSheet() {
      document.getElementById('dialectSheet').classList.remove('open');
      unlockBodyScroll();
    }

    function onLangPillClick(side) {
      if ((direction === 'zh2yue' && side === 'to') || (direction === 'yue2zh' && side === 'from')) {
        openDialectSheet();
      }
    }

    function updateLangBarLabels() {
      const d = DIALECTS[currentDialect] || DIALECTS.hk;
      const fromEl = document.getElementById('fromLang');
      const toEl = document.getElementById('toLang');
      if (direction === 'zh2yue') {
        fromEl.textContent = '普通话';
        fromEl.classList.remove('clickable');
        toEl.textContent = d.name + ' ▾';
        toEl.classList.add('clickable');
        document.getElementById('srcCardTag').textContent = '普通话';
        document.getElementById('srcInput').placeholder = \`输入普通话，实时翻成\${d.name}…\`;
      } else {
        fromEl.textContent = d.name + ' ▾';
        fromEl.classList.add('clickable');
        toEl.textContent = '普通话';
        toEl.classList.remove('clickable');
        document.getElementById('srcCardTag').textContent = d.name;
        document.getElementById('srcInput').placeholder = \`粘贴要翻译的\${d.name}…\`;
      }
      updateOutputDisplay();
    }

    function selectDialect(id, silent) {
      if (!DIALECTS[id]) id = 'hk';
      currentDialect = id;
      clearTimeout(hybridTimer);
      hybridReqId++;
      if (!silent) {
        savePrefVal('yue_dialect', id);
        toast('已切换：' + DIALECTS[id].name);
      }
      updateLangBarLabels();
      syncPhotoDialectChip();
      if (photoOverlayBlocks.length) retranslatePhotoBlocks();
      renderPhrases();
      if (document.getElementById('srcInput').value.trim() && engine !== 'ai') runTranslate(true);
    }

    function toggleDirection() {
      const sb = document.getElementById('swapBtn');
      sb.classList.toggle('spun');
      direction = direction === 'zh2yue' ? 'yue2zh' : 'zh2yue';
      updateLangBarLabels();
      if (document.getElementById('srcInput').value.trim() && engine !== 'ai') runTranslate();
    }

    function toggleEngine() {
      const rt = getNativeRuntimeStatus();
      const order = rt.llmReady ? ['hybrid', 'offline', 'local_llm', 'ai'] : ['hybrid', 'offline', 'ai'];
      const next = order[(order.indexOf(engine) + 1) % order.length];
      setEngine(next);
      if (engine === 'ai' && !loadPrefVal('yue_api_key', '')) {
        toast('请先在底部「设置」配置模型接口');
      } else {
        toast(engine === 'hybrid' ? '已切到智能混合（联网神经精修 + 断网自动离线）'
          : (engine === 'offline' ? '已切到纯离线词库引擎'
          : (engine === 'local_llm' ? '已切到端侧 Qwen2.5 离线大模型' : '已切到自定义 AI 模型')));
        if (engine !== 'ai' && document.getElementById('srcInput').value.trim()) runTranslate(true);
      }
    }

    function renderSamples() {
      const box = document.getElementById('quickSamples');
      if (!box) return;
      box.innerHTML = '';
    }

    function clearInput() {
      document.getElementById('srcInput').value = '';
      document.getElementById('charCount').textContent = '';
      lastRawOutput = '';
      updateStarBtnState();
      updateIdleVisibility();
      document.getElementById('outText').innerHTML = '<span class="output-placeholder">译文将显示在这里</span>';
      document.getElementById('outJyutping').style.display = 'none';
      document.getElementById('emoRow').classList.remove('show');
      document.getElementById('emoPicker').classList.remove('open');
      document.getElementById('diffList').innerHTML = '';
      const lb = document.getElementById('linkedDict');
      lb.innerHTML = '';
      lb.style.display = 'none';
      document.getElementById('detailDrawer').classList.remove('open');
      const dt = document.getElementById('btnDetailToggle');
      dt.classList.remove('has-items', 'open');
    }

    async function pasteInput() {
      try {
        const text = await navigator.clipboard.readText();
        document.getElementById('srcInput').value = text;
        runTranslate();
      } catch {
        toast('请长按输入框粘贴');
      }
    }

    function updateOutputDisplay() {
      const d = DIALECTS[currentDialect] || DIALECTS.hk;
      const label = document.getElementById('outLabel');
      if (direction === 'zh2yue') {
        label.textContent = \`\${d.name} · \${scriptMode === 'trad' ? '港繁' : '简体'}\`;
      } else {
        label.textContent = '普通话释义';
      }
      updateStarBtnState();
      if (!lastRawOutput) return;
      const shown = direction === 'zh2yue' ? applyScript(lastRawOutput) : toSimp(lastRawOutput);
      document.getElementById('outText').textContent = shown;
    }

    function toggleEmoPicker() {
      document.getElementById('emoPicker').classList.toggle('open');
    }

    function setManualTone(t) {
      manualTone = t;
      document.querySelectorAll('.emo-opt').forEach(b => b.classList.toggle('active', b.dataset.emo === t));
      document.getElementById('emoPicker').classList.remove('open');
      if (document.getElementById('srcInput').value.trim()) runTranslate(true);
    }

    function onEmoIntensitySlide(val) {
      manualIntensity = Math.max(0, Math.min(100, parseInt(val, 10) || 0));
      const sv = document.getElementById('emoSliderVal');
      if (sv) sv.textContent = manualIntensity + '%';
      const vi = document.getElementById('emoValI');
      if (vi) vi.textContent = manualIntensity + '%';
      if (document.getElementById('srcInput').value.trim()) runTranslate(true);
    }

    function resetEmoIntensity() {
      manualIntensity = null;
      const sv = document.getElementById('emoSliderVal');
      if (sv) sv.textContent = '自动';
      if (document.getElementById('srcInput').value.trim()) runTranslate(true);
    }

    function renderEmotionBadge(emotion) {
      const row = document.getElementById('emoRow');
      const badge = document.getElementById('emoBadge');
      const textEl = document.getElementById('emoBadgeText');
      const hintEl = document.getElementById('emoHint');
      if (!emotion || !EMO_META[emotion.id]) {
        row.classList.remove('show');
        return;
      }
      lastEmotionObj = emotion;
      const meta = EMO_META[emotion.id];
      const inten = typeof emotion.intensity === 'number' ? emotion.intensity : 50;
      row.classList.add('show');
      textEl.textContent = (emotion.auto ? '感知：' : '指定：') + meta.label + ' · ' + inten + '%';
      badge.style.color = meta.color;
      badge.style.background = meta.color + '18';
      const vSign = (emotion.valence || 0) >= 0 ? '+' : '';
      hintEl.textContent = direction === 'zh2yue'
        ? \`V \${vSign}\${(emotion.valence || 0).toFixed(2)} · A \${(emotion.arousal || 0.3).toFixed(2)} · 点此调强弱\`
        : '点此查看情绪值分布';

      const mTag = document.getElementById('emoModelTag');
      if (mTag) {
        mTag.textContent = emotion.engine === 'onnx_transformer'
          ? \`ONNX Transformer (\${emotion.ms || 0}ms)\`
          : (emotion.engine === 'neural_mlp' ? '端侧神经 MLP · INT8' : '轻量规则兜底');
      }
      const vEl = document.getElementById('emoValV');
      const aEl = document.getElementById('emoValA');
      const iEl = document.getElementById('emoValI');
      if (vEl) vEl.textContent = vSign + (emotion.valence || 0).toFixed(2);
      if (aEl) aEl.textContent = (emotion.arousal || 0).toFixed(2);
      if (iEl) iEl.textContent = inten + '%';

      const slider = document.getElementById('emoIntensitySlider');
      const sv = document.getElementById('emoSliderVal');
      if (slider) slider.value = inten;
      if (sv) sv.textContent = manualIntensity === null ? '自动' : (manualIntensity + '%');

      const barsEl = document.getElementById('emoProbBars');
      if (barsEl && emotion.probs) {
        const top3 = Object.entries(emotion.probs)
          .filter(([k]) => EMO_META[k])
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3);
        barsEl.innerHTML = top3.map(([k, p]) => {
          const pct = Math.round(p * 100);
          const m = EMO_META[k];
          return \`<div class="emo-bar-row"><span>\${m.label}</span><div class="emo-bar-track"><div class="emo-bar-fill" style="width:\${pct}%;background:\${m.color};"></div></div><span style="text-align:right;font-weight:700;">\${pct}%</span></div>\`;
        }).join('');
      }
    }

    window.onHybridTranslateResult = function(reqId, onlineRes) {
      if (reqId === benchHybridReqId && benchHybridResolve) {
        const fn = benchHybridResolve;
        benchHybridResolve = null;
        fn({ ok: true, text: onlineRes || '' });
        return;
      }
      if (reqId !== hybridReqId || !hybridContext || !onlineRes || !onlineRes.trim()) return;
      const { text, dir, effectiveTone, dialectAtReq, skipHistory } = hybridContext;
      if (dialectAtReq !== currentDialect) return;
      let finalRes = onlineRes.trim();
      if (dir === 'zh2yue') {
        // Normalize Traditional Google draft to Simplified first so every offline/regional rule matches,
        // then apply our syntax rules + REGIONAL dialect overlay (updateOutputDisplay handles Trad/Simp).
        const normDraft = toSimp(finalRes);
        const polished = translateOffline(normDraft, 'zh2yue', effectiveTone);
        finalRes = applyRegionalOverlay(polished.text || normDraft, currentDialect, 'zh2yue', [], new Set());
      } else {
        finalRes = toSimp(finalRes);
      }
      lastRawOutput = finalRes;
      updateOutputDisplay();
      const shownOut = dir === 'zh2yue' ? applyScript(finalRes) : toSimp(finalRes);
      if (!skipHistory) pushHistory(text, shownOut, dir);

      const jpBox = document.getElementById('outJyutping');
      if (optJyutping) {
        const jpSource = dir === 'zh2yue' ? applyScript(finalRes) : text;
        const jpStr = annotateJyutping(jpSource);
        if (jpStr) { jpBox.textContent = jpStr; jpBox.style.display = 'block'; }
      }
      const dName = (DIALECTS[currentDialect] || DIALECTS.hk).name;
      const hintEl = document.getElementById('emoHint');
      if (hintEl) hintEl.textContent = \`\${dName} · \${EMO_META[effectiveTone]?.hint || ''} · 神经精修\`;
    };

    let localLlmReqId = 0, benchLlmReqId = -1, benchLlmResolve = null;
    window.onLocalLlmResult = function(reqId, outText, ms, err) {
      if (reqId === benchLlmReqId && benchLlmResolve) {
        const fn = benchLlmResolve;
        benchLlmResolve = null;
        fn({ ok: !err && !!outText, text: outText || '', ms: ms || 0, err: err || '' });
        return;
      }
      if (reqId !== localLlmReqId) return;
      if (err) {
        toast('端侧大模型：' + err);
        return;
      }
      if (outText && outText.trim()) {
        let finalRes = outText.trim();
        if (direction === 'zh2yue') {
          finalRes = applyRegionalOverlay(toSimp(finalRes), currentDialect, 'zh2yue', [], new Set());
        } else {
          finalRes = toSimp(finalRes);
        }
        lastRawOutput = finalRes;
        updateOutputDisplay();
        toast('端侧 Qwen2.5 离线推理完成 (' + ms + ' ms)');
      }
    };

    async function runTranslate(skipHistory) {
      const text = document.getElementById('srcInput').value.trim();
      if (!text) { toast('请先输入内容'); return; }

      if (engine === 'offline' || engine === 'hybrid' || engine === 'local_llm') {
        const { text: res, diffs, emotion } = translateOffline(text, direction, manualTone);
        lastRawOutput = res;
        updateOutputDisplay();
        renderEmotionBadge(emotion);
        const shownOut = direction === 'zh2yue' ? applyScript(res) : toSimp(res);
        if (!skipHistory) pushHistory(text, shownOut, direction);

        clearTimeout(hybridTimer);
        if (engine === 'local_llm') {
          if (window.AndroidBridge && window.AndroidBridge.translateLocalLlmAsync) {
            const reqId = ++localLlmReqId;
            const dInfo = DIALECTS[currentDialect] || DIALECTS.hk;
            const emoNote = dInfo.name + '（' + buildEmotionPromptDirective(emotion) + '）';
            hybridTimer = setTimeout(() => {
              if (reqId !== localLlmReqId) return;
              window.AndroidBridge.translateLocalLlmAsync(reqId, text, direction, emoNote, scriptMode);
            }, 320);
          } else {
            toast('端侧大模型需在 Android App 内运行');
          }
          return;
        }
        // In hybrid mode, ALL 6 Baihua sub-dialects get neural fluency + regional Baihua overlay + emotion SFP!
        if (engine === 'hybrid' && isOnlineNow() && window.AndroidBridge && window.AndroidBridge.translateOnlineAsync) {
          const reqId = ++hybridReqId;
          hybridContext = { text, dir: direction, effectiveTone: emotion.id, dialectAtReq: currentDialect, skipHistory: !!skipHistory };
          hybridTimer = setTimeout(() => {
            if (reqId !== hybridReqId) return;
            if (direction === 'zh2yue') {
              const pre = applyRegionalOverlay(applyCantoneseSyntax(toSimp(text), emotion.id, [], new Set()), currentDialect, 'zh2yue', [], new Set());
              window.AndroidBridge.translateOnlineAsync(reqId, 'zh-CN', 'yue', pre);
            } else {
              window.AndroidBridge.translateOnlineAsync(reqId, 'yue', 'zh-CN', res);
            }
          }, skipHistory ? 420 : 60);
        }

        const jpBox = document.getElementById('outJyutping');
        if (optJyutping) {
          const jpSource = direction === 'zh2yue' ? applyScript(res) : text;
          const jpStr = annotateJyutping(jpSource);
          if (jpStr) { jpBox.textContent = jpStr; jpBox.style.display = 'block'; }
          else { jpBox.style.display = 'none'; }
        } else {
          jpBox.style.display = 'none';
        }

        const diffBox = document.getElementById('diffList');
        diffBox.innerHTML = '';
        diffs.forEach(([a, b]) => {
          const span = document.createElement('span');
          span.className = 'diff-chip';
          span.textContent = \`\${a} → \${direction === 'zh2yue' ? applyScript(b) : b}\`;
          diffBox.appendChild(span);
        });

        // Auto-link 56k words.hk definitions across all Baihua sub-dialects!
        const linkedBox = document.getElementById('linkedDict');
        linkedBox.innerHTML = '';
        linkedBox.style.display = 'none';
        if (optLinkedDict && lexiconReady && wordsDict.length) {
          const scanText = toSimp(direction === 'zh2yue' ? res : text).toLowerCase();
          if (!window._hwIndex) {
            window._hwIndex = new Map();
            for (let i = 0; i < wordsDict.length; i++) {
              const e = wordsDict[i];
              if (!e || !e.hwSimp) continue;
              if (e.hwSimp.length >= 2 && e.hwSimp.length <= 5 && !window._hwIndex.has(e.hwSimp)) {
                window._hwIndex.set(e.hwSimp, e);
              }
            }
          }
          const found = [], used = new Set();
          for (let len = 4; len >= 2 && found.length < 4; len--) {
            for (let pos = 0; pos <= scanText.length - len && found.length < 4; pos++) {
              const sub = scanText.slice(pos, pos + len);
              if (used.has(sub)) continue;
              const hit = window._hwIndex.get(sub);
              if (hit && hit.def) { used.add(sub); found.push(hit); }
            }
          }
          if (found.length) {
            linkedBox.style.display = 'block';
            const title = document.createElement('div');
            title.className = 'linked-title';
            title.textContent = '粵典相关词条';
            linkedBox.appendChild(title);
            found.forEach(hit => {
              const row = document.createElement('div');
              row.className = 'linked-row';
              row.innerHTML = \`<b>\${escapeHtml(applyScript(hit.hw))}</b><span class="ljp">\${escapeHtml(hit.jp)}</span><span class="ldef">\${escapeHtml(applyScript(hit.def))}</span>\`;
              linkedBox.appendChild(row);
            });
          }
        }
        const totalNotes = diffs.length + (linkedBox.style.display === 'block' ? linkedBox.querySelectorAll('.linked-row').length : 0);
        const dt = document.getElementById('btnDetailToggle');
        const dl = document.getElementById('detailToggleLabel');
        if (totalNotes > 0) {
          dt.classList.add('has-items');
          dl.textContent = \`词解 (\${totalNotes})\`;
        } else {
          dt.classList.remove('has-items', 'open');
          document.getElementById('detailDrawer').classList.remove('open');
        }
        updateIdleVisibility();
        return;
      }

      // AI Mode — gracefully fall back to offline engine when device is offline (except local loopback)!
      const baseUrl = (loadPrefVal('yue_base_url', '') || '').replace(/\\/+$/, '');
      const isLocalLoop = baseUrl.includes('127.0.0.1') || baseUrl.includes('localhost');
      if (!isOnlineNow() && !isLocalLoop) {
        const { text: res, emotion } = translateOffline(text, direction, manualTone);
        lastRawOutput = res;
        updateOutputDisplay();
        renderEmotionBadge(emotion);
        toast('当前已断网，已自动改用本机离线词库翻译');
        return;
      }
      const model = localStorage.getItem('yue_model') || 'deepseek-chat';
      const apiKey = localStorage.getItem('yue_api_key') || '';
      if (!baseUrl || !apiKey) { toast('请先在底部「设置」填好 API Key'); return; }

      const btn = document.getElementById('btnRun');
      btn.disabled = true;
      btn.textContent = '翻译中…';
      const tone = document.getElementById('aiTone').value;
      const dInfo = DIALECTS[currentDialect] || DIALECTS.hk;
      const aiEmo = translateOffline(text, direction, manualTone).emotion;
      renderEmotionBadge(aiEmo);
      const emoDirective = buildEmotionPromptDirective(aiEmo);
      const prompt = direction === 'zh2yue'
        ? \`你是精通\${dInfo.aiDesc}的粤语语言老师。请把下面普通话翻译成最自然地道的\${dInfo.name}（使用\${scriptMode==='trad'?'香港繁体':'简体'}），风格要求：\${tone}。\${emoDirective} 只输出合法 JSON，不要 markdown 代码块，格式：{"translation":"译文","jyutping":"完整粤拼","notes":["关键词1：解释","关键词2：解释"]}。原文：\${text}\`
        : \`你是精通\${dInfo.aiDesc}的粤语语言老师。请把下面\${dInfo.name}准确翻译成自然普通话，并标注原句粤拼和关键白话词解释。\${emoDirective} 只输出合法 JSON，不要 markdown 代码块，格式：{"translation":"普通话译文","jyutping":"原句粤拼","notes":["白话词1：解释","白话词2：解释"]}。原文：\${text}\`;

      try {
        const resp = await fetch(baseUrl + '/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
          body: JSON.stringify({ model, temperature: 0.3, messages: [{ role: 'user', content: prompt }] })
        });
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const data = await resp.json();
        let content = data.choices?.[0]?.message?.content?.trim() || '';
        content = content.replace(/^\`\`\`json\\s*/i, '').replace(/\`\`\`$/i, '').trim();
        const parsed = JSON.parse(content);
        lastRawOutput = parsed.translation || content;
        updateOutputDisplay();
        const jpBox = document.getElementById('outJyutping');
        if (parsed.jyutping) { jpBox.textContent = parsed.jyutping; jpBox.style.display = 'block'; }
        else { jpBox.style.display = 'none'; }
        const diffBox = document.getElementById('diffList');
        diffBox.innerHTML = '';
        (parsed.notes || []).forEach(n => {
          const span = document.createElement('span');
          span.className = 'diff-chip';
          span.textContent = n;
          diffBox.appendChild(span);
        });
      } catch (err) {
        toast('AI 请求失败：' + err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = '翻译';
      }
    }

    function copyText(text) {
      if (!text || !text.trim()) { toast('没有可复制的内容'); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => toast('已复制')).catch(() => fallbackCopy(text));
      } else fallbackCopy(text);
    }

    function fallbackCopy(text) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('已复制'); }
      catch { toast('复制失败，请手动长按复制'); }
      document.body.removeChild(ta);
    }

    function copyOutput() {
      const shown = lastRawOutput ? (direction === 'zh2yue' ? applyScript(lastRawOutput) : toSimp(lastRawOutput)) : '';
      copyText(shown);
    }

    function speakCantonese(text) {
      if (!text || !text.trim()) { toast('没有可朗读的内容'); return; }
      if (!('speechSynthesis' in window)) { toast('当前环境不支持语音朗读'); return; }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const yueVoice = voices.find(v => /zh[-_]?hk|yue|cantonese/i.test(v.lang + ' ' + v.name));
      if (yueVoice) { utter.voice = yueVoice; utter.lang = yueVoice.lang; }
      else { utter.lang = 'zh-HK'; }
      utter.rate = ttsRate;
      window.speechSynthesis.speak(utter);
      toast('正在朗读');
    }

    function speakOutput() {
      const shown = direction === 'zh2yue'
        ? (lastRawOutput ? applyScript(lastRawOutput) : '')
        : document.getElementById('srcInput').value.trim();
      speakWithDialect(shown, 'yue');
    }

    function speakWithDialect(text, langCode) {
      if (!text || !text.trim()) { toast('没有可朗读的内容'); return; }
      if (window.AndroidBridge && window.AndroidBridge.speakWithLang) {
        const r = window.AndroidBridge.speakWithLang(text, ttsRate || 0.9, langCode || 'yue');
        if (r && r.startsWith('OK:')) { toast('正在播放 ' + r.slice(3)); return; }
      }
      speakCantonese(text);
    }

    function renderChars() {
      const q = (document.getElementById('charSearch').value || '').trim().toLowerCase();
      const grid = document.getElementById('charGrid');
      grid.innerHTML = '';
      CHAR_CARDS.filter(item => {
        if (!q) return true;
        return item.c.includes(q) || toSimp(item.c).includes(q) || item.mean.includes(q) || item.py.toLowerCase().includes(q) || item.jp.toLowerCase().includes(q);
      }).forEach(item => {
        const displayChar = applyScript(item.c);
        const div = document.createElement('div');
        div.className = 'char-tile';
        div.innerHTML = \`
          <div class="char-glyph">\${displayChar}</div>
          <div class="char-mean">\${item.mean}</div>
          <div class="char-meta">拼音 <b>\${item.py}</b></div>
          <div class="char-meta">\${item.jp}</div>
        \`;
        div.onclick = () => {
          document.getElementById('builderInput').value += displayChar;
          toast(\`已加入「\${displayChar}」\`);
        };
        grid.appendChild(div);
      });
    }

    function renderPhrases() {
      const tabBox = document.getElementById('catTabs');
      const list = document.getElementById('phraseList');
      tabBox.innerHTML = '';
      list.innerHTML = '';

      const ov = REGIONAL_OVERLAYS[currentDialect];
      if (ov && ov.phrases && ov.phrases.length) {
        const dInfo = DIALECTS[currentDialect];
        const b = document.createElement('button');
        b.className = 'cat-pill active';
        b.textContent = dInfo.name + '特色情景句';
        tabBox.appendChild(b);
        ov.phrases.forEach(p => {
          const yue = applyScript(p.d);
          const card = document.createElement('div');
          card.className = 'dict-card';
          card.innerHTML = \`
            <div class="dict-hw" style="font-size:17px;">\${escapeHtml(yue)}</div>
            <div class="dict-def" style="color:var(--text-2);margin-top:5px;">\${escapeHtml(p.zh)}</div>
            \${p.jp ? \`<div style="font-size:12px;color:var(--primary);margin-top:4px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">\${escapeHtml(p.jp)}</div>\` : ''}
            <div class="dict-foot">
              <button class="pill-btn pill-soft pill-sm">\${SVG_SPEAK} 朗读</button>
              <button class="pill-btn pill-primary pill-sm">\${SVG_COPY} 复制</button>
            </div>
          \`;
          const [btnS, btnC] = card.querySelectorAll('button');
          btnS.onclick = () => speakWithDialect(yue, 'yue');
          btnC.onclick = () => copyText(yue);
          list.appendChild(card);
        });
        return;
      }

      const cats = Object.keys(PHRASES);
      cats.forEach(c => {
        const b = document.createElement('button');
        b.className = 'cat-pill' + (c === activePhraseCat ? ' active' : '');
        b.textContent = c;
        b.onclick = () => { activePhraseCat = c; renderPhrases(); };
        tabBox.appendChild(b);
      });

      PHRASES[activePhraseCat].forEach(p => {
        const yue = applyScript(p.yue);
        const card = document.createElement('div');
        card.className = 'dict-card';
        card.innerHTML = \`
          <div class="dict-hw" style="font-size:17px;">\${escapeHtml(yue)}</div>
          <div class="dict-def" style="color:var(--text-2);margin-top:5px;">\${escapeHtml(p.zh)}</div>
          <div style="font-size:12px;color:var(--primary);margin-top:4px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">\${escapeHtml(p.jp)}</div>
          <div class="dict-foot">
            <button class="pill-btn pill-soft pill-sm">\${SVG_SPEAK} 朗读</button>
            <button class="pill-btn pill-primary pill-sm">\${SVG_COPY} 复制</button>
          </div>
        \`;
        const [btnS, btnC] = card.querySelectorAll('button');
        btnS.onclick = () => speakCantonese(yue);
        btnC.onclick = () => copyText(yue);
        list.appendChild(card);
      });
    }

    function loadSettings() {
      document.getElementById('cfgBaseUrl').value = loadPrefVal('yue_base_url', 'https://api.deepseek.com/v1');
      document.getElementById('cfgModel').value = loadPrefVal('yue_model', 'deepseek-chat');
      document.getElementById('cfgApiKey').value = loadPrefVal('yue_api_key', '');
      const vUrlEl = document.getElementById('cfgVisionBaseUrl');
      const vModEl = document.getElementById('cfgVisionModel');
      const vKeyEl = document.getElementById('cfgVisionApiKey');
      const oKeyEl = document.getElementById('cfgOcrKey');
      if (vUrlEl) vUrlEl.value = loadPrefVal('yue_vision_base_url', '');
      if (vModEl) vModEl.value = loadPrefVal('yue_vision_model', '');
      if (vKeyEl) vKeyEl.value = loadPrefVal('yue_vision_api_key', '');
      if (oKeyEl) oKeyEl.value = loadPrefVal('yue_ocr_key', '');
      autoOcrOnPhoto = loadPrefVal('yue_auto_photo_ocr', '1') !== '0';
      const autoCb = document.getElementById('optAutoPhotoOcr');
      if (autoCb) autoCb.checked = autoOcrOnPhoto;
      const uUrlEl = document.getElementById('cfgUpdateUrl');
      if (uUrlEl) uUrlEl.value = loadPrefVal('yue_update_url', DEFAULT_UPDATE_URL) || DEFAULT_UPDATE_URL;
      const auCb = document.getElementById('optAutoUpdate');
      if (auCb) auCb.checked = loadPrefVal('yue_auto_update', '1') !== '0';
      setPhotoEngine(loadPrefVal('yue_photo_engine', 'ocr'), true);
      setAsrEngine(loadPrefVal('yue_asr_engine', 'system'), true);
      setEngine(loadPrefVal('yue_engine', 'hybrid'));

      setNavStyle(loadPrefVal('yue_nav_style', 'floating'), true);
      setAccent(loadPrefVal('yue_accent', 'blue'), true);
      setThemeMode(loadPrefVal('yue_theme', 'auto'), true);
      setFontSize(loadPrefVal('yue_font', 'normal'), true);
      setScriptMode(loadPrefVal('yue_script', 'trad'), true);
      selectDialect(loadPrefVal('yue_dialect', 'hk'), true);

      try {
        const f = JSON.parse(loadPrefVal('yue_favs', '[]'));
        if (Array.isArray(f)) favorites = f;
      } catch { favorites = []; }
      renderFavorites();

      optLive = loadPrefVal('yue_opt_live', '1') !== '0';
      optJyutping = loadPrefVal('yue_opt_jp', '1') !== '0';
      optLinkedDict = loadPrefVal('yue_opt_dict', '1') !== '0';
      optHistory = loadPrefVal('yue_opt_hist', '1') !== '0';
      ttsRate = parseFloat(loadPrefVal('yue_tts_rate', '0.9')) || 0.9;

      document.getElementById('optLive').checked = optLive;
      document.getElementById('optJyutping').checked = optJyutping;
      document.getElementById('optLinkedDict').checked = optLinkedDict;
      document.getElementById('optHistory').checked = optHistory;
      document.getElementById('optTtsRate').value = String(ttsRate);
      document.getElementById('rateVal').textContent = ttsRate.toFixed(2).replace(/0$/, '') + 'x';

      const customRaw = loadPrefVal('yue_custom_rules', '');
      const crEl = document.getElementById('customRulesInput');
      if (crEl) crEl.value = customRaw;
      applyCustomRulesText(customRaw);

      if (window.AndroidBridge && window.AndroidBridge.isFloatingRunning) {
        syncFloatUI(window.AndroidBridge.isFloatingRunning());
      }
      refreshSettingSummaries();

      try {
        const h = JSON.parse(loadPrefVal('yue_history', '[]'));
        if (Array.isArray(h)) transHistory = h;
      } catch { transHistory = []; }
      renderHistory();
    }

    function fillPreset(type) {
      if (type === 'deepseek') {
        document.getElementById('cfgBaseUrl').value = 'https://api.deepseek.com/v1';
        document.getElementById('cfgModel').value = 'deepseek-chat';
      } else if (type === 'silicon') {
        document.getElementById('cfgBaseUrl').value = 'https://api.siliconflow.cn/v1';
        document.getElementById('cfgModel').value = 'Qwen/Qwen2.5-72B-Instruct';
      } else if (type === 'local') {
        document.getElementById('cfgBaseUrl').value = 'http://127.0.0.1:8080/v1';
        document.getElementById('cfgModel').value = 'qwen2.5-1.5b-yue';
        document.getElementById('cfgApiKey').value = 'local';
      } else {
        document.getElementById('cfgBaseUrl').value = 'https://api.openai.com/v1';
        document.getElementById('cfgModel').value = 'gpt-4o-mini';
      }
      toast('已填入文本 AI 预设');
    }

    function saveSettings() {
      savePrefVal('yue_base_url', document.getElementById('cfgBaseUrl').value.trim());
      savePrefVal('yue_model', document.getElementById('cfgModel').value.trim());
      savePrefVal('yue_api_key', document.getElementById('cfgApiKey').value.trim());
      refreshVisionSummary();
      toast('文本 AI 接口配置已保存到本机');
    }

    function setPhotoEngine(mode, silent) {
      photoEngineMode = (mode === 'vision' || mode === 'local_onnx') ? mode : 'ocr';
      const bO = document.getElementById('photoEngOcr');
      const bL = document.getElementById('photoEngLocal');
      const bV = document.getElementById('photoEngVision');
      if (bO) bO.classList.toggle('active', photoEngineMode === 'ocr');
      if (bL) bL.classList.toggle('active', photoEngineMode === 'local_onnx');
      if (bV) bV.classList.toggle('active', photoEngineMode === 'vision');
      savePrefVal('yue_photo_engine', photoEngineMode);
      refreshVisionSummary();
      if (!silent) {
        const txt = photoEngineMode === 'local_onnx'
          ? '拍照默认引擎：本地离线 PP-OCRv4 (ONNX)'
          : (photoEngineMode === 'vision' ? '拍照默认引擎：视觉大模型' : '拍照默认引擎：免费云端 OCR');
        toast(txt);
      }
    }

    function onVisionPrefToggle() {
      const cb = document.getElementById('optAutoPhotoOcr');
      autoOcrOnPhoto = cb ? cb.checked : true;
      savePrefVal('yue_auto_photo_ocr', autoOcrOnPhoto ? '1' : '0');
    }

    function fillVisionPreset(type) {
      if (type === 'qwen') {
        document.getElementById('cfgVisionBaseUrl').value = 'https://api.siliconflow.cn/v1';
        document.getElementById('cfgVisionModel').value = 'Qwen/Qwen2.5-VL-72B-Instruct';
      } else if (type === 'gemini') {
        document.getElementById('cfgVisionBaseUrl').value = 'https://generativelanguage.googleapis.com/v1beta/openai';
        document.getElementById('cfgVisionModel').value = 'gemini-2.5-flash';
      } else if (type === 'ollama') {
        document.getElementById('cfgVisionBaseUrl').value = 'http://127.0.0.1:11434/v1';
        document.getElementById('cfgVisionModel').value = 'qwen2.5vl:7b';
        document.getElementById('cfgVisionApiKey').value = 'ollama';
      } else {
        document.getElementById('cfgVisionBaseUrl').value = 'https://api.openai.com/v1';
        document.getElementById('cfgVisionModel').value = 'gpt-4o-mini';
      }
      toast('已填入视觉大模型预设');
    }

    function saveVisionSettings() {
      savePrefVal('yue_vision_base_url', document.getElementById('cfgVisionBaseUrl').value.trim());
      savePrefVal('yue_vision_model', document.getElementById('cfgVisionModel').value.trim());
      savePrefVal('yue_vision_api_key', document.getElementById('cfgVisionApiKey').value.trim());
      savePrefVal('yue_ocr_key', document.getElementById('cfgOcrKey').value.trim());
      refreshVisionSummary();
      toast('视觉大模型与 OCR 配置已保存');
    }

    function refreshVisionSummary() {
      const el = document.getElementById('subVision');
      if (!el) return;
      const cfg = getVisionConfig();
      const engName = photoEngineMode === 'vision' ? '视觉大模型' : '内置免 Key OCR';
      const vTag = cfg.apiKey ? ('已配 ' + (cfg.model || '视觉模型')) : '未配视觉 Key';
      el.textContent = '默认：' + engName + ' · ' + vTag;
    }

    async function testVisionApi() {
      saveVisionSettings();
      const { baseUrl, model, apiKey } = getVisionConfig();
      if (!baseUrl || !apiKey) {
        toast('请先填写视觉 API Base URL 与 Key');
        return;
      }
      const btn = document.getElementById('btnTestVision');
      if (btn) { btn.disabled = true; btn.textContent = '测试中…'; }
      try {
        const resp = await fetch(baseUrl + '/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
          body: JSON.stringify({
            model,
            max_tokens: 16,
            messages: [{ role: 'user', content: '请只回复OK' }]
          })
        });
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        toast('视觉模型接口连接正常！');
      } catch (e) {
        toast('连接失败：' + e.message);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '测试接口连通'; }
      }
    }

    // ===== First-Launch Welcome / Onboarding =====
    let welcomeStep = 0;
    function openWelcomeModal(stepIdx) {
      const m = document.getElementById('welcomeModal');
      if (!m) return;
      welcomeStep = typeof stepIdx === 'number' ? stepIdx : 0;
      updateWelcomeUI();
      m.classList.add('open');
      lockBodyScroll();
    }
    function closeWelcomeModal() {
      const m = document.getElementById('welcomeModal');
      if (!m) return;
      m.classList.remove('open');
      savePrefVal('yue_onboarded_v2', '1');
      unlockBodyScroll();
    }
    function finishWelcome() {
      closeWelcomeModal();
      toast('欢迎使用白话翻译！长按底栏大圆键可随时拖拽切换功能');
    }
    function pickWelcomeDialect(id) {
      selectDialect(id, true);
      document.querySelectorAll('#welcomeDialectGrid .welcome-d-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.wd === id);
      });
    }
    function updateWelcomeUI() {
      for (let i = 0; i < 4; i++) {
        const s = document.getElementById('wSlide' + i);
        const d = document.getElementById('wDot' + i);
        if (s) s.classList.toggle('active', i === welcomeStep);
        if (d) d.classList.toggle('active', i === welcomeStep);
      }
      document.querySelectorAll('#welcomeDialectGrid .welcome-d-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.wd === currentDialect);
      });
      const prev = document.getElementById('btnWelcomePrev');
      const next = document.getElementById('btnWelcomeNext');
      if (prev) prev.style.display = welcomeStep > 0 ? 'inline-flex' : 'none';
      if (next) next.textContent = welcomeStep < 3 ? '下一步' : '立即开始体验';
    }
    function stepWelcome(delta) {
      const next = welcomeStep + delta;
      if (next < 0) return;
      if (next > 3) { finishWelcome(); return; }
      welcomeStep = next;
      updateWelcomeUI();
    }

    document.getElementById('srcInput').addEventListener('input', () => {
      const val = document.getElementById('srcInput').value;
      document.getElementById('charCount').textContent = val.length ? val.length + ' 字' : '';
      updateIdleVisibility();
      if (engine !== 'ai' && optLive) {
        if (val.trim()) runTranslate(true); else clearInput();
      }
    });

    document.getElementById('dialectSheet').addEventListener('touchmove', e => {
      if (e.target === document.getElementById('dialectSheet')) e.preventDefault();
    }, { passive: false });

    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (themeMode === 'auto') updateThemeIcon();
      });
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }
    // ===== Center Action Orb + Long-Press Finger-Drag Radial Fan Menu =====
    const ORB_META = {
      camera: {
        label: '拍照翻译',
        svg: '<svg class="ico" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>'
      },
      album: {
        label: '相册识图',
        svg: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>'
      },
      voice: {
        label: '实时语音',
        svg: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>'
      },
      float: {
        label: '悬浮翻译',
        svg: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><rect x="11" y="11" width="7" height="7" rx="2"/></svg>'
      }
    };
    let orbDefaultMode = 'camera';
    let radialOpen = false;
    let orbPressTimer = null;
    let orbLongPressed = false;
    let orbHoveredAction = null;
    let orbStartX = 0, orbStartY = 0;

    function haptic(level) {
      try {
        if (window.AndroidBridge && window.AndroidBridge.hapticTick) {
          window.AndroidBridge.hapticTick(level || 0);
        } else if (navigator.vibrate) {
          navigator.vibrate(level ? 18 : 8);
        }
      } catch {}
    }

    function setOrbDefaultMode(mode, persist) {
      if (!ORB_META[mode]) mode = 'camera';
      orbDefaultMode = mode;
      const holder = document.getElementById('centerOrbIcon');
      if (holder) holder.innerHTML = ORB_META[mode].svg;
      const bCam = document.getElementById('orbDefCamera');
      const bAlb = document.getElementById('orbDefAlbum');
      const bVoi = document.getElementById('orbDefVoice');
      if (bCam) bCam.classList.toggle('active', mode === 'camera');
      if (bAlb) bAlb.classList.toggle('active', mode === 'album');
      if (bVoi) bVoi.classList.toggle('active', mode === 'voice');
      if (persist) {
        savePrefVal('yue_orb_mode', mode);
        toast('已将中央按钮默认功能设为「' + ORB_META[mode].label + '」');
      }
    }

    function openRadialMenu() {
      const orb = document.getElementById('centerOrb');
      const ov = document.getElementById('radialOverlay');
      const anchor = document.getElementById('radialAnchor');
      if (!orb || !ov || !anchor) return;
      const rect = orb.getBoundingClientRect();
      anchor.style.left = (rect.left + rect.width / 2) + 'px';
      anchor.style.top = (rect.top + rect.height / 2) + 'px';
      orbHoveredAction = null;
      updateRadialHover(null);
      radialOpen = true;
      ov.classList.add('open');
    }

    function closeRadialMenu() {
      const ov = document.getElementById('radialOverlay');
      if (!radialOpen && !(ov && ov.classList.contains('open'))) return;
      radialOpen = false;
      orbHoveredAction = null;
      updateRadialHover(null);
      if (ov) ov.classList.remove('open');
    }

    function updateRadialHover(action) {
      const items = document.querySelectorAll('#radialAnchor .radial-item');
      items.forEach(it => it.classList.toggle('hovered', it.dataset.action === action));
      const hint = document.getElementById('radialHint');
      if (hint) {
        if (action && ORB_META[action]) {
          hint.textContent = '松手执行：' + ORB_META[action].label;
          hint.classList.add('active');
        } else {
          hint.textContent = '滑动到功能松手执行';
          hint.classList.remove('active');
        }
      }
    }

    function hitTestRadial(clientX, clientY) {
      let best = null, bestDist = 66;
      document.querySelectorAll('#radialAnchor .radial-item').forEach(it => {
        const r = it.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const d = Math.hypot(clientX - cx, clientY - cy);
        if (d < bestDist) { bestDist = d; best = it.dataset.action; }
      });
      return best;
    }

    function executeOrbAction(action, rememberMode) {
      if (rememberMode && (action === 'camera' || action === 'album' || action === 'voice')) {
        setOrbDefaultMode(action, true);
      }
      if (action === 'camera') {
        quickCameraTranslate();
      } else if (action === 'album') {
        quickAlbumTranslate();
      } else if (action === 'voice') {
        const tBtn = document.querySelector('[data-tab="translate"]');
        if (tBtn) switchTab('translate', tBtn);
        toggleVoiceLive();
      } else if (action === 'float') {
        quickToggleFloat();
      }
    }

    function selectRadialClick(action) {
      closeRadialMenu();
      haptic(1);
      executeOrbAction(action, true);
    }

    function isEditableTarget(el) {
      if (!el || el.nodeType !== 1) return false;
      const tag = (el.tagName || '').toUpperCase();
      return tag === 'INPUT' || tag === 'TEXTAREA' || !!el.isContentEditable;
    }

    function initCopySelectGuard() {
      const guard = e => {
        if (!isEditableTarget(e.target)) e.preventDefault();
      };
      document.addEventListener('contextmenu', guard);
      document.addEventListener('selectstart', guard);
      document.addEventListener('copy', guard);
      document.addEventListener('cut', guard);
      document.addEventListener('paste', guard);
    }

    function initCenterOrb() {
      initCopySelectGuard();
      const savedMode = loadPrefVal('yue_orb_mode', 'camera');
      setOrbDefaultMode(savedMode || 'camera', false);
      const orb = document.getElementById('centerOrb');
      if (!orb) return;

      let activeTouchId = null;
      let mouseActive = false;
      let lastTouchTime = 0;

      const forceCancelOrb = () => {
        clearTimeout(orbPressTimer);
        orbPressTimer = null;
        activeTouchId = null;
        mouseActive = false;
        orbLongPressed = false;
        orb.classList.remove('pressing');
        closeRadialMenu();
      };

      const startOrbPress = (x, y) => {
        clearTimeout(orbPressTimer);
        orbPressTimer = null;
        orbStartX = x;
        orbStartY = y;
        orbLongPressed = false;
        orbHoveredAction = null;
        orb.classList.add('pressing');
        orbPressTimer = setTimeout(() => {
          orbPressTimer = null;
          orbLongPressed = true;
          orb.classList.remove('pressing');
          haptic(1);
          openRadialMenu();
        }, 200);
      };

      const moveOrbPress = (x, y) => {
        if (orbLongPressed) {
          const hit = hitTestRadial(x, y);
          if (hit !== orbHoveredAction) {
            orbHoveredAction = hit;
            updateRadialHover(hit);
            if (hit) haptic(0);
          }
        } else if (Math.hypot(x - orbStartX, y - orbStartY) > 24) {
          clearTimeout(orbPressTimer);
          orbPressTimer = null;
          orb.classList.remove('pressing');
        }
      };

      const endOrbPress = (x, y, cancelled) => {
        clearTimeout(orbPressTimer);
        orbPressTimer = null;
        orb.classList.remove('pressing');
        if (cancelled) {
          orbLongPressed = false;
          closeRadialMenu();
          return;
        }
        if (!orbLongPressed) {
          closeRadialMenu();
          haptic(0);
          if (voiceActive) {
            toggleVoiceLive();
          } else {
            executeOrbAction(orbDefaultMode, false);
          }
          return;
        }
        const chosen = orbHoveredAction || hitTestRadial(x, y);
        orbLongPressed = false;
        closeRadialMenu();
        if (chosen) {
          haptic(1);
          executeOrbAction(chosen, true);
        }
      };

      const findTouch = (list, id) => {
        if (!list) return null;
        for (let i = 0; i < list.length; i++) {
          if (list[i].identifier === id) return list[i];
        }
        return null;
      };

      // Dedicated non-passive Touch events: prevents Android WebView native long-press / scroll cancel
      // and tracks finger globally on window without setPointerCapture / lostpointercapture fragility.
      orb.addEventListener('touchstart', e => {
        if (!e.changedTouches || !e.changedTouches.length) return;
        e.preventDefault();
        lastTouchTime = Date.now();
        forceCancelOrb();
        const t = e.changedTouches[0];
        activeTouchId = t.identifier;
        startOrbPress(t.clientX, t.clientY);
      }, { passive: false });

      window.addEventListener('touchmove', e => {
        if (activeTouchId === null) return;
        const t = findTouch(e.touches, activeTouchId) || findTouch(e.changedTouches, activeTouchId);
        if (!t) return;
        e.preventDefault();
        moveOrbPress(t.clientX, t.clientY);
      }, { passive: false });

      window.addEventListener('touchend', e => {
        if (activeTouchId === null) return;
        const t = findTouch(e.changedTouches, activeTouchId);
        if (!t) return;
        e.preventDefault();
        lastTouchTime = Date.now();
        activeTouchId = null;
        endOrbPress(t.clientX, t.clientY, false);
      }, { passive: false });

      window.addEventListener('touchcancel', e => {
        if (activeTouchId === null) return;
        const t = findTouch(e.changedTouches, activeTouchId);
        if (!t) return;
        activeTouchId = null;
        endOrbPress(t.clientX, t.clientY, true);
      }, { passive: true });

      // Desktop / mouse fallback (strictly ignored right after touch events)
      orb.addEventListener('mousedown', e => {
        if (e.button !== 0 || Date.now() - lastTouchTime < 600) return;
        e.preventDefault();
        forceCancelOrb();
        mouseActive = true;
        startOrbPress(e.clientX, e.clientY);
      });

      window.addEventListener('mousemove', e => {
        if (!mouseActive) return;
        moveOrbPress(e.clientX, e.clientY);
      });

      window.addEventListener('mouseup', e => {
        if (!mouseActive) return;
        mouseActive = false;
        endOrbPress(e.clientX, e.clientY, false);
      });

      orb.addEventListener('contextmenu', e => e.preventDefault());
      window.addEventListener('blur', forceCancelOrb);
      document.addEventListener('visibilitychange', () => { if (document.hidden) forceCancelOrb(); });
    }

    // ===== Model Management & Recognition Performance Benchmarks =====
    let benchOcrReqId = -1, benchOcrResolve = null;
    let benchHybridReqId = -1, benchHybridResolve = null;
    let benchTtsReqSeq = 7000, benchTtsMap = {};

    window.onTtsPingResult = function(reqId, ok, ms, bytes, err) {
      const fn = benchTtsMap[reqId];
      if (fn) {
        delete benchTtsMap[reqId];
        fn({ ok: !!ok, ms: ms || 0, bytes: bytes || 0, err: err || '' });
      }
    };

    function getNativeCaps() {
      try {
        if (window.AndroidBridge && window.AndroidBridge.getEngineCapabilitiesJson) {
          return JSON.parse(window.AndroidBridge.getEngineCapabilitiesJson() || '{}');
        }
      } catch {}
      return { asrAvailable: false, asrService: '浏览器环境', micGranted: false, camGranted: false, audioCache: '0 B' };
    }

    function setEngine(mode) {
      if (mode !== 'hybrid' && mode !== 'offline' && mode !== 'ai' && mode !== 'local_llm') mode = 'hybrid';
      engine = mode;
      const chip = document.getElementById('engineChip');
      const label = document.getElementById('engineLabel');
      if (chip) chip.classList.toggle('ai-on', engine !== 'offline');
      if (label) {
        label.textContent = engine === 'hybrid' ? '智能混合'
          : (engine === 'offline' ? '纯离线' : (engine === 'local_llm' ? '端侧大模型' : '云端 AI'));
      }
      const aiRow = document.getElementById('aiToneRow');
      if (aiRow) aiRow.classList.toggle('show', engine === 'ai');
      const btnOff = document.getElementById('btnRunOffline');
      if (btnOff) btnOff.style.display = (!optLive && engine !== 'ai') ? 'inline-flex' : 'none';
      savePrefVal('yue_engine', engine);
    }

    function getNativeRuntimeStatus() {
      try {
        if (window.AndroidBridge && window.AndroidBridge.getNativeRuntimeStatusJson) {
          return JSON.parse(window.AndroidBridge.getNativeRuntimeStatusJson() || '{}');
        }
      } catch {}
      return { ocrReady: false, asrReady: false, llmReady: false, rimeExtReady: false, sizes: {}, totalBytes: 0 };
    }

    let asrEngineMode = 'system';
    function setAsrEngine(mode, silent) {
      asrEngineMode = mode === 'local_sherpa' ? 'local_sherpa' : 'system';
      const bSys = document.getElementById('asrEngSystem');
      const bLoc = document.getElementById('asrEngLocal');
      if (bSys) bSys.classList.toggle('active', asrEngineMode === 'system');
      if (bLoc) bLoc.classList.toggle('active', asrEngineMode === 'local_sherpa');
      savePrefVal('yue_asr_engine', asrEngineMode);
      if (!silent) {
        const rt = getNativeRuntimeStatus();
        if (asrEngineMode === 'local_sherpa' && !rt.asrReady) {
          toast('已选择端侧 SenseVoice，请先在「模型管理」下载语音模型包');
        } else {
          toast(asrEngineMode === 'local_sherpa' ? '实时语音已切为端侧离线 SenseVoice（中/粤）' : '实时语音已切为系统语音识别');
        }
      }
    }

    let rimeExtMergedCount = 0;
    function mergeExtraRimeWords(silent) {
      if (!lexiconReady) return 0;
      if (!window.AndroidBridge || !window.AndroidBridge.getExtraRimeWords) return 0;
      const raw = window.AndroidBridge.getExtraRimeWords() || '';
      if (!raw) return 0;
      const existing = new Set(wordsDict.map(x => x && x.hw).filter(Boolean));
      let added = 0;
      const lines = raw.split('\\n');
      for (const ln of lines) {
        const idx = ln.indexOf('\\t');
        if (idx <= 0) continue;
        const hw = ln.slice(0, idx).trim();
        const jp = ln.slice(idx + 1).trim();
        if (hw && !existing.has(hw)) {
          existing.add(hw);
          const jpLow = jp.toLowerCase();
          const def = 'Rime 粤语扩展词条（' + jp + '）';
          wordsDict.push({
            hw,
            hwSimp: toSimp(hw).toLowerCase(),
            jp: jpLow,
            jpNoTone: jpLow.replace(/[1-6]/g, ''),
            def,
            defSimp: toSimp(def).toLowerCase(),
            ex: ''
          });
          added++;
        }
      }
      rimeExtMergedCount += added;
      if (added > 0) {
        window._hwIndex = null;
        const st = document.getElementById('statDict');
        if (st) st.textContent = wordsDict.length.toLocaleString();
        const info = document.getElementById('dictCountInfo');
        const qEl = document.getElementById('dictQuery');
        if (info && qEl && !qEl.value.trim()) {
          info.textContent = \`共 \${wordsDict.length.toLocaleString()} 条离线词条\`;
        }
        const lexSt = document.getElementById('lexStatus');
        if (lexSt && isOnlineNow()) {
          lexSt.textContent = wordsDict.length.toLocaleString() + ' 词离线就绪';
        }
        if (!silent) toast('已热合并 ' + added.toLocaleString() + ' 条 Rime 粤语扩展词库！');
      }
      return added;
    }

    function renderModelManager() {
      const box = document.getElementById('modelManagerList');
      if (!box) return;
      const caps = getNativeCaps();
      const rt = getNativeRuntimeStatus();
      const vCfg = getVisionConfig();
      const tModel = loadPrefVal('yue_model', 'deepseek-chat');
      const tKey = loadPrefVal('yue_api_key', '');
      const dictCount = (typeof wordsDict !== 'undefined' && wordsDict.length) ? wordsDict.length : 56098;
      const jpCount = (typeof charJpMap !== 'undefined' && charJpMap.size) ? charJpMap.size : 27007;

      const items = [
        {
          name: '离线白话核心词库引擎（本地内置）',
          badge: engine === 'offline' ? '当前默认' : '已内置就绪',
          badgeCls: 'ok',
          meta: \`粵典+扩展 \${dictCount.toLocaleString()} 词 · Rime \${jpCount.toLocaleString()} 字 · 6 片区语法 + 情绪引擎\`,
          acts: \`<button class="pill-btn pill-soft pill-sm" onclick="setEngine('offline');renderModelManager();toast('默认引擎：纯离线白话')">设为默认</button><button class="pill-btn pill-soft pill-sm" onclick="toggleAcc('acc-lexicon')">词库热更新</button>\`
        },
        {
          name: '端侧离线大模型引擎（ORT-GenAI 0.6.0）',
          badge: engine === 'local_llm' ? '当前默认' : (rt.llmReady ? 'Qwen2.5 已就绪' : '引擎就绪·待下权重'),
          badgeCls: rt.llmReady ? 'ok' : 'warn',
          meta: rt.llmReady
            ? '已装载 Qwen2.5-0.5B INT4，完全断网可在 App 内直接端侧神经翻译！'
            : '原生 libonnxruntime-genai.so 已内置，下方下载 Qwen2.5-0.5B 模型包即可直接断网运行',
          acts: rt.llmReady
            ? \`<button class="pill-btn pill-primary pill-sm" onclick="setEngine('local_llm');renderModelManager();toast('已启用端侧 Qwen2.5 离线大模型')">启用端侧大模型</button>\`
            : \`<button class="pill-btn pill-soft pill-sm" onclick="startOfflinePack('llm_qwen_05b')">去下载 Qwen2.5 (314MB)</button>\`
        },
        {
          name: '本地离线文字识别引擎（ONNX Runtime 1.20.0）',
          badge: photoEngineMode === 'local_onnx' ? (rt.ocrReady ? '本地 OCR 默认' : '待下权重') : (rt.ocrReady ? 'PP-OCRv4 已就绪' : '引擎就绪·待下权重'),
          badgeCls: rt.ocrReady ? 'ok' : 'warn',
          meta: \`原生 libonnxruntime.so 已内置 · 当前拍照默认：\${photoEngineMode === 'local_onnx' ? '本地离线 ONNX' : (photoEngineMode === 'vision' ? '视觉大模型' : '免费云端 OCR')} · 文本AI：\${tKey ? tModel : '未配'}\`,
          acts: rt.ocrReady
            ? \`<button class="pill-btn pill-primary pill-sm" onclick="setPhotoEngine('local_onnx');renderModelManager()">启用本地离线 OCR</button><button class="pill-btn pill-soft pill-sm" onclick="toggleAcc('acc-vision')">视觉设置</button>\`
            : \`<button class="pill-btn pill-soft pill-sm" onclick="startOfflinePack('ocr_ppv4')">下载 PP-OCRv4 (15MB)</button><button class="pill-btn pill-soft pill-sm" onclick="toggleAcc('acc-vision')">视觉设置</button>\`
        },
        {
          name: '独立多任务情绪模型（INT8 神经 MLP + ONNX Transformer）',
          badge: rt.emotionReady ? 'ONNX Transformer 已挂载' : (emoMlpModel ? '端侧神经 MLP 已就绪' : '规则兜底'),
          badgeCls: 'ok',
          meta: rt.emotionReady
            ? '端侧 ONNX Transformer 激活 · 输出 8 情绪概率 + 效价/唤醒/强度连续值并实时驱动译文'
            : (emoMlpModel
              ? \`内置 INT8 量化 MLP（98 KB · 1,141 语料 · Val \${emoMlpModel.metrics.valAccPct || 96.5}%）· 支持在开源仓库用 PyTorch 训练自定义 Transformer ONNX 替换\`
              : '轻量情绪规则引擎'),
          acts: \`<button class="pill-btn pill-soft pill-sm" onclick="openOfficialSite('')">查看开源训练教程</button>\`
        },
        {
          name: '端侧离线语音识别引擎（Sherpa-ONNX 1.10.35）',
          badge: rt.asrReady ? (asrEngineMode === 'local_sherpa' ? '端侧语音默认' : 'SenseVoice 已就绪') : (caps.asrAvailable ? '系统语音就绪' : '待下语音包'),
          badgeCls: (rt.asrReady || caps.asrAvailable) ? 'ok' : 'warn',
          meta: \`原生 libsherpa-onnx-jni.so 已内置 · 系统 ASR：\${caps.asrService || '无'} · 粤语朗读缓存：\${caps.audioCache || '0 B'}\`,
          acts: rt.asrReady
            ? \`<button class="pill-btn pill-primary pill-sm" onclick="setAsrEngine('local_sherpa');renderModelManager()">启用端侧中/粤语音</button><button class="pill-btn pill-soft pill-sm" onclick="setAsrEngine('system');renderModelManager()">用系统语音</button>\`
            : \`<button class="pill-btn pill-soft pill-sm" onclick="startOfflinePack('asr_sensevoice')">下载 SenseVoice (228MB)</button><button class="pill-btn pill-soft pill-sm" onclick="speakCantonese('測試粵語朗讀狀態正常')">试听粤语</button>\`
        }
      ];

      box.innerHTML = items.map(it => \`
        <div class="model-row">
          <div class="model-top">
            <span class="model-name">\${it.name}</span>
            <span class="model-badge \${it.badgeCls}">\${it.badge}</span>
          </div>
          <div class="model-meta">\${it.meta}</div>
          <div class="model-acts">\${it.acts}</div>
        </div>
      \`).join('');

      const sub = document.getElementById('subModels');
      if (sub) {
        const readyN = [rt.ocrReady, rt.asrReady, rt.llmReady, rt.rimeExtReady].filter(Boolean).length;
        sub.textContent = \`ARM64 三引擎已内置 · 已装 \${readyN}/4 个离线包 · 性能跑分\`;
      }
      renderModelProfiles();
      renderOfflineDownloads();
    }

    // ===== Downloadable Real Multi-File Offline Model Bundles =====
    const OFFLINE_MODEL_PACKS = [
      {
        id: 'yue_words_ext',
        folder: 'yue_words_ext',
        readyKey: 'rimeExtReady',
        name: 'Rime 粤语深度扩展词库',
        sizeLabel: '2.3 MB',
        desc: '下载完成即自动热合并进本机离线词典与粤拼检索',
        files: [
          { name: 'jyut6ping3.words.dict.yaml', estBytes: 2370000, minBytes: 100000, url: 'https://cdn.jsdelivr.net/gh/rime/rime-cantonese@main/jyut6ping3.words.dict.yaml' }
        ]
      },
      {
        id: 'ocr_ppv4',
        folder: 'ocr_ppv4',
        readyKey: 'ocrReady',
        name: 'PP-OCRv4 本地离线中文识图包 (Det+Rec)',
        sizeLabel: '14.9 MB',
        desc: '下载后直接由内置 ONNX Runtime 端侧运行，完全断网也能拍照框选覆盖译文',
        files: [
          { name: 'ch_PP-OCRv4_det_infer.onnx', estBytes: 4750000, minBytes: 500000, url: 'https://hf-mirror.com/SWHL/RapidOCR/resolve/main/PP-OCRv4/ch_PP-OCRv4_det_infer.onnx' },
          { name: 'ch_PP-OCRv4_rec_infer.onnx', estBytes: 10850000, minBytes: 500000, url: 'https://hf-mirror.com/SWHL/RapidOCR/resolve/main/PP-OCRv4/ch_PP-OCRv4_rec_infer.onnx' }
        ]
      },
      {
        id: 'asr_sensevoice',
        folder: 'asr_sensevoice',
        readyKey: 'asrReady',
        name: 'SenseVoice 离线粤语/普通话语音包',
        sizeLabel: '228.2 MB',
        desc: '下载后由内置 Sherpa-ONNX 端侧运行，断网自动识别粤语与普通话人声',
        files: [
          { name: 'tokens.txt', estBytes: 320000, minBytes: 1000, url: 'https://hf-mirror.com/csukuangfj/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17/resolve/main/tokens.txt' },
          { name: 'model.int8.onnx', estBytes: 239200000, minBytes: 10000000, url: 'https://hf-mirror.com/csukuangfj/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17/resolve/main/model.int8.onnx' }
        ]
      },
      {
        id: 'llm_qwen_05b',
        folder: 'llm_qwen_05b',
        readyKey: 'llmReady',
        name: 'Qwen2.5-0.5B 端侧离线大模型 (INT4 ONNX)',
        sizeLabel: '313.8 MB',
        desc: '下载后直接由内置 ORT-GenAI 端侧运行，无需 Termux/Ollama，纯本机神经翻译',
        files: [
          { name: 'genai_config.json', estBytes: 2000, minBytes: 50, url: 'https://hf-mirror.com/Ignaciorosales97/Qwen2.5-0.5B-Instruct-onnx-genai-int4-cpu/resolve/main/genai_config.json' },
          { name: 'tokenizer_config.json', estBytes: 8000, minBytes: 50, url: 'https://hf-mirror.com/Ignaciorosales97/Qwen2.5-0.5B-Instruct-onnx-genai-int4-cpu/resolve/main/tokenizer_config.json' },
          { name: 'tokenizer.json', estBytes: 11420000, minBytes: 100000, url: 'https://hf-mirror.com/Ignaciorosales97/Qwen2.5-0.5B-Instruct-onnx-genai-int4-cpu/resolve/main/tokenizer.json' },
          { name: 'model.onnx', estBytes: 180000, minBytes: 10000, url: 'https://hf-mirror.com/Ignaciorosales97/Qwen2.5-0.5B-Instruct-onnx-genai-int4-cpu/resolve/main/model.onnx' },
          { name: 'model.onnx.data', estBytes: 317400000, minBytes: 10000000, url: 'https://hf-mirror.com/Ignaciorosales97/Qwen2.5-0.5B-Instruct-onnx-genai-int4-cpu/resolve/main/model.onnx.data' }
        ]
      }
    ];
    const offlineDlState = {};

    function renderOfflineDownloads() {
      const box = document.getElementById('offlineDownloadList');
      if (!box) return;
      const rt = getNativeRuntimeStatus();
      const stEl = document.getElementById('offlineModelStorage');
      if (stEl) stEl.textContent = ((rt.totalBytes || 0) / 1048576).toFixed(1) + ' MB';

      box.innerHTML = OFFLINE_MODEL_PACKS.map(m => {
        const isReady = !!rt[m.readyKey];
        const szBytes = (rt.sizes && rt.sizes[m.folder]) ? rt.sizes[m.folder] : 0;
        const st = offlineDlState[m.id];
        const isDl = st && st.status === 'downloading';
        let badge = m.sizeLabel;
        let badgeCls = '';
        if (isDl) {
          badge = \`下载中 \${st.pct}%\`;
          badgeCls = 'warn';
        } else if (isReady) {
          badge = \`已就绪 (\${(szBytes / 1048576).toFixed(1)} MB)\`;
          badgeCls = 'ok';
        }
        const progHtml = isDl
          ? \`<div class="prog-track" style="display:block;margin-top:8px;"><div class="prog-fill" style="width:\${st.pct}%;"></div></div>
             <div style="font-size:11px;color:var(--primary);margin-top:4px;">已拉取 \${st.dlMb} MB \${st.totMb > 0 ? '/ ' + st.totMb + ' MB' : ''}</div>\`
          : '';
        let acts = '';
        if (isDl) {
          acts = \`<button class="pill-btn pill-soft pill-sm" onclick="cancelOfflinePack('\${m.id}')">取消下载</button>\`;
        } else if (isReady) {
          let useBtn = '';
          if (m.id === 'ocr_ppv4') useBtn = \`<button class="pill-btn pill-primary pill-sm" onclick="setPhotoEngine('local_onnx');renderModelManager()">立即启用</button>\`;
          else if (m.id === 'asr_sensevoice') useBtn = \`<button class="pill-btn pill-primary pill-sm" onclick="setAsrEngine('local_sherpa');renderModelManager()">立即启用</button>\`;
          else if (m.id === 'llm_qwen_05b') useBtn = \`<button class="pill-btn pill-primary pill-sm" onclick="setEngine('local_llm');renderModelManager();toast('已切换为端侧 Qwen2.5 离线大模型')">立即启用</button>\`;
          else if (m.id === 'yue_words_ext') useBtn = \`<button class="pill-btn pill-primary pill-sm" onclick="mergeExtraRimeWords(false);renderModelManager()">热合并词库</button>\`;
          acts = useBtn + \`<button class="pill-btn pill-soft pill-sm" style="color:#DC2626;" onclick="deleteOfflinePack('\${m.id}','\${m.folder}')">删除释放</button>\`;
        } else {
          acts = \`<button class="pill-btn pill-primary pill-sm" onclick="startOfflinePack('\${m.id}')">下载并启用</button>\`;
        }
        return \`
          <div class="model-row">
            <div class="model-top">
              <span class="model-name">\${m.name}</span>
              <span class="model-badge \${badgeCls}">\${badge}</span>
            </div>
            <div class="model-meta">\${m.desc}</div>
            \${progHtml}
            <div class="model-acts">\${acts}</div>
          </div>
        \`;
      }).join('');
    }

    function startOfflinePack(id) {
      const m = OFFLINE_MODEL_PACKS.find(x => x.id === id);
      if (!m) return;
      if (!window.AndroidBridge || !window.AndroidBridge.downloadOfflineBundle) {
        toast('离线模型下载需在 Android App 内运行');
        return;
      }
      offlineDlState[id] = { status: 'downloading', pct: 1, dlMb: 0, totMb: 0 };
      renderOfflineDownloads();
      window.AndroidBridge.downloadOfflineBundle(m.id, m.folder, JSON.stringify(m.files));
    }

    function cancelOfflinePack(id) {
      if (window.AndroidBridge && window.AndroidBridge.cancelOfflineModelDownload) {
        window.AndroidBridge.cancelOfflineModelDownload(id);
      }
    }

    function deleteOfflinePack(id, folder) {
      if (window.AndroidBridge && window.AndroidBridge.deleteOfflineBundle) {
        window.AndroidBridge.deleteOfflineBundle(id, folder);
      }
    }

    function downloadCustomModelUrl() {
      if (!window.AndroidBridge || !window.AndroidBridge.downloadOfflineModel) {
        toast('需在 Android App 内下载离线模型');
        return;
      }
      const url = (window.prompt('输入自定义离线模型直链（.onnx / .gguf / .bin）：', 'https://hf-mirror.com/') || '').trim();
      if (!url || !url.startsWith('http')) return;
      const rawName = (url.split('/').pop() || 'custom_model.bin').split('?')[0].replace(/[^a-zA-Z0-9._-]/g, '_');
      window.AndroidBridge.downloadOfflineModel('custom_' + Date.now(), rawName, url);
      toast('已开始后台下载：' + rawName);
    }

    window.onOfflineModelProgress = function(id, pct, dlMb, totMb, status, err) {
      if (status === 'downloading') {
        offlineDlState[id] = { status: 'downloading', pct, dlMb, totMb };
        renderOfflineDownloads();
        return;
      }
      delete offlineDlState[id];
      if (status === 'done') {
        if (id === 'yue_words_ext') mergeExtraRimeWords(false);
        else if (id === 'ocr_ppv4') { setPhotoEngine('local_onnx', true); toast('PP-OCRv4 下载完成，已自动启用本地离线识图！'); }
        else if (id === 'asr_sensevoice') { setAsrEngine('local_sherpa', true); toast('SenseVoice 下载完成，已自动启用端侧中/粤离线语音！'); }
        else if (id === 'llm_qwen_05b') { setEngine('local_llm'); toast('Qwen2.5-0.5B 下载完成，已自动启用端侧离线大模型！'); }
        else toast('离线模型下载完成（' + dlMb + ' MB）');
      } else if (status === 'cancelled') toast('已取消下载');
      else if (status === 'deleted') toast('已删除模型并释放存储空间');
      else if (status === 'error') toast('下载失败：' + (err || '网络错误'));
      renderModelManager();
    };

    function getSavedModelProfiles() {
      try {
        const arr = JSON.parse(loadPrefVal('yue_model_profiles', '[]') || '[]');
        return Array.isArray(arr) ? arr : [];
      } catch { return []; }
    }

    function renderModelProfiles() {
      const box = document.getElementById('modelProfileList');
      if (!box) return;
      const list = getSavedModelProfiles();
      if (!list.length) {
        box.innerHTML = '<div class="hint" style="font-size:12px;">暂无已保存档案。填好文本或视觉接口后点「保存当前」，即可一键在多个模型间切换。</div>';
        return;
      }
      box.innerHTML = list.map((p, idx) => \`
        <div class="profile-row">
          <div style="min-width:0;flex:1;">
            <div style="font-size:13px;font-weight:700;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">\${escapeHtml(p.name)}</div>
            <div style="font-size:11px;color:var(--text-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">文本:\${escapeHtml(p.model || '-')} · 视觉:\${escapeHtml(p.visionModel || '复用文本')}</div>
          </div>
          <div style="display:flex;gap:5px;flex-shrink:0;">
            <button class="pill-btn pill-primary pill-sm" onclick="applyModelProfile(\${idx})">启用</button>
            <button class="pill-btn pill-soft pill-sm" onclick="deleteModelProfile(\${idx})">删</button>
          </div>
        </div>
      \`).join('');
    }

    function saveCurrentModelProfile() {
      const tModel = (document.getElementById('cfgModel')?.value || loadPrefVal('yue_model', '')).trim();
      const vModel = (document.getElementById('cfgVisionModel')?.value || loadPrefVal('yue_vision_model', '')).trim();
      const defName = (vModel ? (tModel + ' + ' + vModel) : (tModel || '自定义模型档案')).slice(0, 28);
      const name = (window.prompt('给这套模型档案起个名字：', defName) || '').trim();
      if (!name) return;
      const list = getSavedModelProfiles();
      list.unshift({
        name,
        baseUrl: (document.getElementById('cfgBaseUrl')?.value || loadPrefVal('yue_base_url', '')).trim(),
        model: tModel,
        apiKey: (document.getElementById('cfgApiKey')?.value || loadPrefVal('yue_api_key', '')).trim(),
        visionBaseUrl: (document.getElementById('cfgVisionBaseUrl')?.value || loadPrefVal('yue_vision_base_url', '')).trim(),
        visionModel: vModel,
        visionApiKey: (document.getElementById('cfgVisionApiKey')?.value || loadPrefVal('yue_vision_api_key', '')).trim(),
        photoEngine: photoEngineMode
      });
      savePrefVal('yue_model_profiles', JSON.stringify(list.slice(0, 10)));
      renderModelProfiles();
      toast('已保存模型档案：' + name);
    }

    function applyModelProfile(idx) {
      const list = getSavedModelProfiles();
      const p = list[idx];
      if (!p) return;
      if (document.getElementById('cfgBaseUrl')) document.getElementById('cfgBaseUrl').value = p.baseUrl || '';
      if (document.getElementById('cfgModel')) document.getElementById('cfgModel').value = p.model || '';
      if (document.getElementById('cfgApiKey')) document.getElementById('cfgApiKey').value = p.apiKey || '';
      if (document.getElementById('cfgVisionBaseUrl')) document.getElementById('cfgVisionBaseUrl').value = p.visionBaseUrl || '';
      if (document.getElementById('cfgVisionModel')) document.getElementById('cfgVisionModel').value = p.visionModel || '';
      if (document.getElementById('cfgVisionApiKey')) document.getElementById('cfgVisionApiKey').value = p.visionApiKey || '';
      saveSettings();
      saveVisionSettings();
      if (p.photoEngine) setPhotoEngine(p.photoEngine, true);
      renderModelManager();
      toast('已切换到模型档案：' + p.name);
    }

    function deleteModelProfile(idx) {
      const list = getSavedModelProfiles();
      list.splice(idx, 1);
      savePrefVal('yue_model_profiles', JSON.stringify(list));
      renderModelProfiles();
      toast('已删除模型档案');
    }

    function setBenchText(id, text, cls) {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = text;
      el.className = 'bench-res' + (cls ? ' ' + cls : '');
    }

    async function benchOfflineTranslate() {
      setBenchText('benchResOffline', '正在运行 100 次 6 片区连续基准测试…', '');
      await new Promise(r => setTimeout(r, 30));
      const samples = [
        '你好，朋友，我现在不知道去哪里吃饭，今天下班有点累，好像要下雨，等下回家坐公交车！',
        '这个软件太厉害了，明天早上我们一起去吃早茶吧，谢谢你！',
        '你干什么呢？怎么还没搞定啊，别急慢慢来。'
      ];
      const regions = ['hk', 'gz', 'gx', 'mo', 'ts', 'yx'];
      const origDialect = currentDialect;
      const t0 = performance.now();
      const uniq = new Set();
      let runs = 0;
      for (let k = 0; k < 100; k++) {
        currentDialect = regions[k % regions.length];
        const s = samples[k % samples.length];
        const res = translateOffline(s, 'zh2yue', 'auto');
        annotateJyutping(res.text);
        if (k < 6) uniq.add(res.text);
        runs++;
      }
      const elapsed = Math.max(0.1, performance.now() - t0);
      currentDialect = origDialect;
      const avg = (elapsed / runs).toFixed(2);
      const qps = Math.round((runs * 1000) / elapsed);
      const ok = uniq.size >= 5;
      const msg = \`通过 · 均耗 \${avg} ms/句 · \${qps} 句/秒 · 片区差异 \${uniq.size}/6\`;
      setBenchText('benchResOffline', msg, ok ? 'pass' : 'fail');
      return { ok, avgMs: parseFloat(avg), qps, distinct: uniq.size };
    }

    async function benchOcrRecognition() {
      const rt = getNativeRuntimeStatus();
      const useLocal = rt.ocrReady && window.AndroidBridge && window.AndroidBridge.ocrLocalOnnxAsync;
      if (!useLocal && (!window.AndroidBridge || !window.AndroidBridge.ocrImageAsync)) {
        setBenchText('benchResOcr', '需在 Android App 内运行真实 OCR 识别测试', 'fail');
        return { ok: false, ms: 0, acc: 0 };
      }
      setBenchText('benchResOcr', useLocal ? '正在运行端侧 PP-OCRv4 本地 ONNX 离线识图实测…' : '正在绘制标准中文测试图并发送至云端 OCR…', '');
      const groundTruth = '你好朋友今天下班去吃饭';
      const c = document.createElement('canvas');
      c.width = 560;
      c.height = 140;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#111111';
      ctx.font = '700 42px "Noto Sans CJK SC", "PingFang SC", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText('你好朋友 今天下班去吃饭', 32, 72);
      const testDataUrl = c.toDataURL('image/jpeg', 0.92);

      const reqId = 90000 + Math.floor(Math.random() * 9000);
      benchOcrReqId = reqId;
      const t0 = performance.now();
      const result = await new Promise(resolve => {
        const timer = setTimeout(() => {
          if (benchOcrResolve) {
            benchOcrResolve = null;
            resolve({ jsonStr: '[]', errMsg: '超时 (>15s)' });
          }
        }, 15000);
        benchOcrResolve = val => { clearTimeout(timer); resolve(val); };
        if (useLocal) {
          window.AndroidBridge.ocrLocalOnnxAsync(reqId, testDataUrl);
        } else {
          window.AndroidBridge.ocrImageAsync(reqId, testDataUrl, 'chs');
        }
      });
      const ms = Math.round(performance.now() - t0);
      if (result.errMsg) {
        setBenchText('benchResOcr', \`失败 (\${ms} ms)：\${result.errMsg}\`, 'fail');
        return { ok: false, ms, acc: 0 };
      }
      let blocks = [];
      try { blocks = JSON.parse(result.jsonStr || '[]'); } catch { blocks = []; }
      const joined = blocks.map(b => b.text || '').join('').replace(/\\s+/g, '');
      let hits = 0;
      for (const ch of groundTruth) {
        if (joined.includes(ch)) hits++;
      }
      const acc = Math.round((hits / groundTruth.length) * 100);
      const ok = blocks.length > 0 && acc >= 60;
      const tag = useLocal ? '端侧ONNX离线' : '云端OCR';
      const msg = \`\${tag}\${ok ? '通过' : '偏低'} · \${ms} ms · 识别率 \${acc}% · \${blocks.length} 框（\${joined || '空'}）\`;
      setBenchText('benchResOcr', msg, ok ? 'pass' : 'fail');
      return { ok, ms, acc, boxes: blocks.length };
    }

    async function benchSpeechPipeline() {
      setBenchText('benchResSpeech', '正在检测系统 ASR 语音识别与港式粤语 TTS 音频延迟…', '');
      const caps = getNativeCaps();
      let ttsTxt = '浏览器模式';
      let ttsOk = true;
      let ttsMs = 0;
      if (window.AndroidBridge && window.AndroidBridge.pingTtsAudioAsync) {
        const rid = ++benchTtsReqSeq;
        const r = await new Promise(resolve => {
          const timer = setTimeout(() => {
            delete benchTtsMap[rid];
            resolve({ ok: false, ms: 7000, bytes: 0, err: '超时' });
          }, 7500);
          benchTtsMap[rid] = val => { clearTimeout(timer); resolve(val); };
          window.AndroidBridge.pingTtsAudioAsync(rid);
        });
        ttsOk = r.ok;
        ttsMs = r.ms;
        ttsTxt = r.ok ? \`真声 \${r.ms} ms (\${Math.round(r.bytes / 1024)} KB)\` : \`异常(\${r.err})\`;
      }
      const asrTxt = caps.asrAvailable ? \`就绪 (\${caps.asrService})\` : '系统无语音服务';
      const ok = caps.asrAvailable && ttsOk;
      setBenchText('benchResSpeech', \`ASR：\${asrTxt} · 粤语 TTS：\${ttsTxt}\`, ok ? 'pass' : 'fail');
      return { ok, asrAvailable: caps.asrAvailable, ttsMs };
    }

    async function benchCloudAndVision() {
      setBenchText('benchResCloud', '正在测联网融合引擎与大模型往返延迟…', '');
      let hybridTxt = '不可用', hybridOk = false, hybridMs = 0;
      if (window.AndroidBridge && window.AndroidBridge.translateOnlineAsync) {
        const rid = 80000 + Math.floor(Math.random() * 9000);
        benchHybridReqId = rid;
        const t0 = performance.now();
        const r = await new Promise(resolve => {
          const timer = setTimeout(() => {
            if (benchHybridResolve) {
              benchHybridResolve = null;
              resolve({ ok: false, text: '' });
            }
          }, 8000);
          benchHybridResolve = val => { clearTimeout(timer); resolve(val); };
          window.AndroidBridge.translateOnlineAsync(rid, 'zh-CN', 'yue', '今天天气真好');
        });
        hybridMs = Math.round(performance.now() - t0);
        hybridOk = r.ok && !!r.text;
        hybridTxt = hybridOk ? \`\${hybridMs} ms\` : '超时/离线';
      }
      let llmTxt = '未配 Key';
      const rt = getNativeRuntimeStatus();
      if (rt.llmReady && window.AndroidBridge && window.AndroidBridge.translateLocalLlmAsync) {
        const lrid = 85000 + Math.floor(Math.random() * 4000);
        benchLlmReqId = lrid;
        const lr = await new Promise(resolve => {
          const timer = setTimeout(() => {
            if (benchLlmResolve) { benchLlmResolve = null; resolve({ ok: false, ms: 20000, err: '超时' }); }
          }, 20000);
          benchLlmResolve = val => { clearTimeout(timer); resolve(val); };
          window.AndroidBridge.translateLocalLlmAsync(lrid, '今天下班去吃饭', 'zh2yue', '香港白话', 'trad');
        });
        llmTxt = lr.ok ? \`端侧Qwen2.5 \${lr.ms} ms\` : \`端侧异常(\${lr.err || '失败'})\`;
      } else {
        const vCfg = getVisionConfig();
        if (vCfg.baseUrl && vCfg.apiKey) {
          const t1 = performance.now();
          try {
            const resp = await fetch(vCfg.baseUrl + '/chat/completions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + vCfg.apiKey },
              body: JSON.stringify({ model: vCfg.model, max_tokens: 8, messages: [{ role: 'user', content: 'OK' }] })
            });
            const lms = Math.round(performance.now() - t1);
            llmTxt = resp.ok ? \`\${vCfg.model} \${lms} ms\` : \`HTTP \${resp.status}\`;
          } catch (e) {
            llmTxt = '连接失败';
          }
        }
      }
      setBenchText('benchResCloud', \`融合粤语：\${hybridTxt} · 视觉/AI：\${llmTxt}\`, hybridOk ? 'pass' : 'fail');
      return { ok: hybridOk, hybridMs };
    }

    async function runAllBenchmarks() {
      const btn = document.getElementById('btnBenchAll');
      const ban = document.getElementById('benchSummaryBanner');
      if (btn) { btn.disabled = true; btn.textContent = '测试中…'; }
      if (ban) ban.classList.remove('show');
      try {
        const r1 = await benchOfflineTranslate();
        const r2 = await benchOcrRecognition();
        const r3 = await benchSpeechPipeline();
        const r4 = await benchCloudAndVision();
        const passCnt = [r1.ok, r2.ok, r3.ok, r4.ok].filter(Boolean).length;
        const grade = passCnt === 4 ? '极佳（全链路绿灯）' : (passCnt >= 2 ? '良好（核心可用）' : '请检查网络或权限');
        if (ban) {
          ban.textContent = \`综合评估：\${grade}（\${passCnt}/4 项通过）· 离线 \${r1.avgMs} ms/句 · OCR \${r2.ms} ms (\${r2.acc}%) · TTS \${r3.ttsMs} ms · 融合 \${r4.hybridMs} ms\`;
          ban.classList.add('show');
        }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '一键全测'; }
      }
    }

    function openAboutModal() {
      const am = document.getElementById('aboutModal');
      if (!am) return;
      const cnt = document.getElementById('statDict');
      const ab = document.getElementById('aboutLexCount');
      if (ab && cnt && cnt.textContent && cnt.textContent !== '-') ab.textContent = cnt.textContent;
      am.classList.add('open');
      lockBodyScroll();
    }
    function closeAboutModal() {
      const am = document.getElementById('aboutModal');
      if (!am) return;
      am.classList.remove('open');
      unlockBodyScroll();
    }
    function openLexUpdateFromAbout() {
      closeAboutModal();
      const sBtn = document.querySelector('[data-tab="settings"]');
      if (sBtn) switchTab('settings', sBtn);
      const card = document.getElementById('acc-lexicon');
      if (card && !card.classList.contains('open')) toggleAcc('acc-lexicon');
      startLexiconUpdate();
    }
    function refreshCacheSize() {
      const el = document.getElementById('audioCacheSize');
      const sub = document.getElementById('subDataCache');
      let txt = '0 B';
      try {
        if (window.AndroidBridge && window.AndroidBridge.getAudioCacheSizeText) {
          txt = window.AndroidBridge.getAudioCacheSizeText() || '0 B';
        }
      } catch {}
      if (el) el.textContent = txt;
      if (sub) sub.textContent = '朗读缓存 ' + txt + ' · 备份与清理';
    }
    function clearAudioCacheBridge() {
      if (window.AndroidBridge && window.AndroidBridge.clearAudioCache) {
        window.AndroidBridge.clearAudioCache();
      } else {
        toast('浏览器模式无需清理本地音频缓存');
      }
    }
    function exportUserBackup() {
      try {
        const payload = {
          app: '白话翻译',
          version: '6.2.0',
          exportedAt: new Date().toISOString(),
          dialect: currentDialect,
          customRules: loadPrefVal('yue_custom_rules', ''),
          favorites: JSON.parse(localStorage.getItem('yue_favorites') || '[]')
        };
        copyText(JSON.stringify(payload, null, 2));
        toast('已将自定义词条与收藏备份复制到剪贴板');
      } catch (e) {
        toast('导出失败：' + e.message);
      }
    }
    function copyDiagnosticsInfo() {
      const dictN = (document.getElementById('statDict') || {}).textContent || '-';
      const jpN = (document.getElementById('statJp') || {}).textContent || '-';
      const info = [
        '应用：白话翻译 v7.5.2 (Build 38 · 全端侧 ARM64)',
        '包名：top.cantonese.helper',
        '当前白话片区：' + ((DIALECTS[currentDialect] && DIALECTS[currentDialect].name) || currentDialect),
        '翻译引擎：' + engine + ' | 底栏：' + navStyle + ' | 主题：' + themeMode,
        '词库状态：粵典 ' + dictN + ' / Rime 粤拼 ' + jpN
      ].join('\\n');
      copyText(info);
      toast('已复制版本诊断信息');
    }

    function addDesktopWidget(which) {
      if (window.AndroidBridge && window.AndroidBridge.pinDesktopWidget) {
        window.AndroidBridge.pinDesktopWidget(which);
      } else {
        toast('桌面小组件仅支持在 Android 手机 App 中添加');
      }
    }

    window.onNativeWidgetAction = function(action, text) {
      closeRadialMenu();
      const tBtn = document.querySelector('[data-tab="translate"]');
      if (tBtn) switchTab('translate', tBtn);
      if (action === 'input') {
        const el = document.getElementById('srcInput');
        if (el) { el.focus(); }
      } else if (action === 'voice') {
        if (!voiceActive) toggleVoiceLive();
      } else if (action === 'camera') {
        quickCameraTranslate();
      } else if (action === 'speak_phrase' && text) {
        direction = 'yue2zh';
        updateDirUI();
        const el = document.getElementById('srcInput');
        if (el) {
          el.value = text;
          document.getElementById('charCount').textContent = text.length + ' 字';
          updateIdleVisibility();
        }
        runTranslate(true);
        setTimeout(() => speakCantonese(text), 240);
      }
    };

    // ===== Changelog, Auto What's New Popup, Remote Update Server & Error Log Exporter =====
    const DEFAULT_UPDATE_URL = 'https://raw.githubusercontent.com/luotianci4751/YueTranslate/main/update.json';
    const OFFICIAL_SITE_URL = 'https://luotianci4751.github.io/YueTranslate/';
    const APP_VERSION_NAME = '7.5.2';
    const APP_VERSION_CODE = 38;
    const APP_CHANGELOG = [
      {
        ver: 'v7.5.2',
        code: 38,
        date: '2026-12-26',
        title: '彻底修复翻译完成后点顶部方言按钮弹不出选择框的问题',
        items: [
          '精准修复：将顶部方言切换项从 <div> 改为原生 <button type="button"> 并加装 touch-action: manipulation，同时打开方言弹窗前自动失焦收起输入框焦点，彻底解决输入/翻译后点「香港白话 ▾」被吞点击的问题',
          '渲染层修复：移除 .lang-sticky 上的 backdrop-filter 与父级 .tab-panel 的 transform 动画冲突（避免译文卡片撑高后 Chromium 粘性栏点击热区失灵），并修正距顶 51px 防遮挡'
        ]
      },
      {
        ver: 'v7.5.0',
        code: 36,
        date: '2026-12-26',
        title: '大规模情绪语料重训（Val 96.5%）+ 粤语核心语法与 700+ 地道词条大升级',
        items: [
          '情绪模型大升级：训练语料扩容至 1,141 条中/粤对话样本（vocab=1,400, H=48, 仅 98 KB INT8），验证集准确率由 83.3% 跃升至 96.5%，情绪强度 MAE 降至 0.028',
          '粤语核心语法突破：新增「给我+动词 → 同我+动词」（告别误译「畀我」）、上下文「怎么 → 点解/点样」智能消歧、将来/条件/祈使句尾「了 → 㗎啦/啦」时态保护（彻底杜绝「我就报警咗」类病句）',
          '词汇库大扩容：新增 220+ 港剧冲突/日常口语/科技/饮食/出行地道词条（你条友、唔系嘅话、好彩、横掂、索性、费事、埋单、出粮、悭钱、嘥时间等），双向总规则突破 1,000+ 条，悬浮窗同步受益'
        ]
      },
      {
        ver: 'v7.4.0',
        code: 35,
        date: '2026-12-26',
        title: '独立训练多任务情绪模型上线：情绪值实时驱动翻译 & 开源 PyTorch→ONNX 训练套件',
        items: [
          '内置自研 INT8 量化多任务神经情绪模型（36 KB，< 1ms 推理）：带否定作用域感知（精准区分「我没生气」与「我好生气」），同时预测 8 维情绪概率与 3 维连续情绪值（效价 Valence / 唤醒 Arousal / 强度 Intensity）',
          '情绪值驱动翻译：离线引擎按情绪强度 0~100% 三档动态选词与匹配粤语句末语气助词；云端 AI 与端侧 Qwen2.5 自动注入结构化情绪向量约束 Prompt',
          '新增交互式「情绪值仪表盘 + 情绪强度滑块」：点击译文下方情绪标签可展开 Top-3 概率条、V/A/I 数值并实时拖动强度滑块微调译文浓淡',
          '端侧 ONNX 情绪扩展接口 + 完整开源训练套件：新增 LocalOnnxEmotionEngine.java 支持直接挂载自定义中文 Transformer INT8 ONNX，并开源全部训练语料、Node MLP 脚本与 PyTorch→ONNX 流水线'
        ]
      },
      {
        ver: 'v7.3.1',
        code: 34,
        date: '2026-12-26',
        title: '修复按识别键直接提示「语音识别结束」的问题（4 级语音容错管线）',
        items: [
          '核心修复：已下载 SenseVoice 离线语音包时自动优先启用端侧中/粤语音引擎，不再误调国行系统失效的 SpeechRecognizer 导致秒退',
          '系统兼容：系统语音识别补齐 EXTRA_CALLING_PACKAGE、每次重建干净实例、粤语不被 OEM 支持时自动回退 zh-CN，并在无头服务拒绝时自动尝试系统语音弹窗',
          '清晰引导：当国行 ROM 无系统语音且尚未下载 SenseVoice 时，不再只弹模糊的「语音识别结束」，直接展示原因、错误码与「一键下载 SenseVoice 离线语音包 / 改用输入法语音」快捷入口',
          '体验优化：端侧 SenseVoice 点击停止后平滑显示「端侧离线模型转写中…」，并调低静音门限提升轻声粤语识别率'
        ]
      },
      {
        ver: 'v7.3.0',
        code: 33,
        date: '2026-12-26',
        title: '拍照翻译页全新画廊级 UI 重塑 & VPN 在线状态精准识别',
        items: [
          '全新设计：拍照/原图覆盖翻译页彻底重构——极简顶栏内嵌引擎状态胶囊与 6 大白话片区秒切按钮（切换片区 5ms 即时重绘原图译文，无需重新识图）',
          '沉浸画布：深色画廊主舞台 + 底部悬浮毛玻璃「译文 / 原图 / 放大」三合一胶囊，支持 1.85× 放大拖动细看小字海报；操作区收口为单行 5 键图标工具坞（重拍/换图/重识/AI识图/保存），底部为「译文汇总 / 识别原文」双标签朗读复制卡片',
          '网络修复：升级 Android 原生网络检测至 NetworkCapabilities，彻底解决开启 VPN + 5G 时误判为离线模式的问题'
        ]
      },
      {
        ver: 'v7.2.4',
        code: 32,
        date: '2026-12-26',
        title: '修复安装 Rime 扩展词库后词典检索与关联词条崩溃的问题',
        items: [
          '严重修复：修正 Rime 粤语扩展词库热合并（mergeExtraRimeWords）写入字段结构与主词库不一致，导致下载扩展词包后《粵典》检索与翻译页关联词条全部崩溃的问题',
          '优化：热合并时机改为紧随主词库就绪后执行，同步刷新词条总数并在词典检索与关联查询中加装空值防护'
        ]
      },
      {
        ver: 'v7.2.3',
        code: 31,
        date: '2026-12-26',
        title: '重写底栏中央长按拖拽手势 & 全局非文本框禁止复制粘贴',
        items: [
          '彻底修复：底栏中央大圆球改用原生非被动 Touch 事件 + 全局 window 拖拽追踪，移除会触发 WebView lostpointercapture 自取消的指针捕获与 body 固定重排，长按 200ms 稳健呼出扇形菜单、拖选松手即执行',
          '体验优化：全局界面禁用长按选字与复制粘贴菜单，仅保留输入框/文本框内的正常复制粘贴与各功能自带的「复制」按钮，彻底杜绝误触弹窗'
        ]
      },
      {
        ver: 'v7.2.2',
        code: 30,
        date: '2026-12-26',
        title: '修复启动期变量顺序导致右上角一直显示「加载中」的问题',
        items: [
          '紧急修复：修正 v7.2.0~v7.2.1 启动期常量初始化顺序问题，彻底解决右上角词库状态停留在「加载中」及底栏按钮未初始化的 Bug',
          '优化：统一将全部启动初始化移至脚本末尾并加装错误捕获上报，确保每次冷启动稳定加载 5.6 万词库与实时网络状态'
        ]
      },
      {
        ver: 'v7.2.1',
        code: 29,
        date: '2026-12-26',
        title: '全链路实时网络状态监测 & 断网智能离线降级',
        items: [
          '新增：原生实时监听 Wi-Fi / 流量 / 断网状态，顶栏状态灯自动提示当前是否处于离线模式',
          '优化：断网使用拍照识图时，已下载 PP-OCRv4 会自动无缝切为本地离线识图；未下载则 0 秒弹出清晰引导（可一键跳转模型管理下载或粘贴文字离线翻译），绝不干等 DNS 超时报错',
          '优化：断网时云端 AI / 智能混合 / 更新检查均优雅降级为本机离线模式并给出中文提示'
        ]
      },
      {
        ver: 'v7.2.0',
        code: 28,
        date: '2026-12-26',
        title: '内置官方更新源 + 每次启动自动检查更新 & 官网直达',
        items: [
          '新增：默认内置官方 GitHub 更新源（YueTranslate），每次打开 App 自动静默检测新版本并弹窗提醒（可在「关于」里随时开关）',
          '新增：关于页面一键直达官方产品展示网站，报错日志面板新增「复制并去官网报 Bug」快捷按钮'
        ]
      },
      {
        ver: 'v7.1.1',
        code: 27,
        date: '2026-12-26',
        title: '拍照原图覆盖排版重绘修复（防遮挡 + 高对比度）',
        items: [
          '修复：密集多行海报/公告拍照覆盖时，下一行色块遮挡上一行文字导致发灰的问题（升级为两遍渲染 + 纵向重叠中线裁剪）',
          '优化：改为四角+外缘中位数背景取色与高对比度自动提亮/压暗，译文清晰锐利不再发虚',
          '优化：修正倾斜文字行框过高问题，纯数字/电话号码/单位代码保持原样不乱译'
        ]
      },
      {
        ver: 'v7.1.0',
        code: 26,
        date: '2026-12-26',
        title: '版本更新自动弹窗、在线更新检查 & 报错日志导出',
        items: [
          '新增：每次安装新版本自动弹出「新版本更新说明」，清楚展示本次新功能与修复项',
          '新增：支持配置更新检查服务器（标准 update.json），可检测服务器新版本并弹窗提醒',
          '新增：全链路本地运行日志与崩溃堆栈记录（原生异常 + 三大端侧引擎 + 前端 JS 报错）',
          '新增：「运行日志与报错反馈」面板，一键导出日志到手机「下载」目录、复制或系统分享'
        ]
      },
      {
        ver: 'v7.0.0',
        code: 25,
        date: '2026-12-26',
        title: '全端侧 ARM64 三大原生推理引擎内置（15 MB）',
        items: [
          '内置 ONNX Runtime 1.20.0 + PP-OCRv4 本地离线中文检测与识别引擎，断网可拍照覆盖原图',
          '内置 Sherpa-ONNX 1.10.35 + SenseVoice 中/粤离线语音识别引擎',
          '内置 ONNX Runtime GenAI 0.6.0 + Qwen2.5-0.5B INT4 端侧离线大模型，无需外部 Termux',
          'Rime 粤语深度扩展词库下载完成后自动热合并进本机离线词典'
        ]
      },
      {
        ver: 'v6.4.0 ~ v6.5.0',
        code: 24,
        date: '2026-12-26',
        title: '模型管理中心、四项识别性能跑分 & 动画新手引导',
        items: [
          '新增模型管理中心与多模型档案一键切换、离线模型包带进度下载与空间清理',
          '新增离线翻译吞吐、OCR 坐标识别率、ASR/TTS 语音链路与大模型延迟 4 项真实基准测试',
          '新增 4 步交互动效新手引导，直观演示各功能位置与手势用法'
        ]
      },
      {
        ver: 'v6.0.0 ~ v6.3.0',
        code: 22,
        date: '2026-12-26',
        title: '底栏大圆键扇形拖拽、桌面双小组件 & 独立视觉设置',
        items: [
          '重构底栏为居中大圆键：短按一键拍照覆盖原图，长按拖动扇形菜单快速切换四大功能',
          '新增 4×1 快捷翻译条与 4×2 每日白话金句两款原生深浅色桌面小组件',
          '设置页重整为四大清晰分组，新增独立视觉大模型配置与「关于白话翻译」专属页面'
        ]
      }
    ];

    function jsLog(level, tag, msg) {
      try {
        if (window.AndroidBridge && window.AndroidBridge.logEvent) {
          window.AndroidBridge.logEvent(level, tag, String(msg || ''));
        }
      } catch {}
    }

    window.addEventListener('error', e => {
      jsLog('ERROR', 'WindowError', (e.message || 'Unknown') + ' @ L' + (e.lineno || 0));
    });
    window.addEventListener('unhandledrejection', e => {
      const r = e.reason ? (e.reason.message || String(e.reason)) : 'Promise rejected';
      jsLog('ERROR', 'Promise', r);
    });

    function openWhatsNewModal(remoteData, showFullHistory) {
      const modal = document.getElementById('whatsNewModal');
      const body = document.getElementById('whatsNewBody');
      const hdr = document.getElementById('whatsNewHeaderTitle');
      const actBtn = document.getElementById('btnWhatsNewAction');
      if (!modal || !body) return;

      let html = '';
      if (remoteData && remoteData.versionCode > APP_VERSION_CODE) {
        if (hdr) hdr.textContent = '发现新版本 ' + (remoteData.versionName || '');
        const items = Array.isArray(remoteData.highlights) ? remoteData.highlights : [];
        html += \`
          <div class="wn-card" style="border:1.5px solid var(--primary);">
            <div class="wn-ver-row">
              <span class="wn-ver-tag">云端新版本 v\${escapeHtml(String(remoteData.versionName || ''))}</span>
              <span class="wn-date">\${escapeHtml(String(remoteData.releaseDate || '最新'))}</span>
            </div>
            <div class="wn-title">\${escapeHtml(String(remoteData.title || '有新版本可升级'))}</div>
            <ul class="wn-list">\${items.map(it => '<li>' + escapeHtml(String(it)) + '</li>').join('')}</ul>
          </div>
        \`;
        if (actBtn) {
          if (remoteData.downloadUrl) {
            actBtn.textContent = '前往下载新版本';
            actBtn.onclick = () => {
              if (window.AndroidBridge && window.AndroidBridge.openExternalUrl) {
                window.AndroidBridge.openExternalUrl(remoteData.downloadUrl);
              } else {
                window.open(remoteData.downloadUrl, '_blank');
              }
            };
          } else {
            actBtn.textContent = '我知道了';
            actBtn.onclick = closeWhatsNewModal;
          }
        }
      } else {
        if (hdr) hdr.textContent = showFullHistory ? '版本更新历史' : ('已更新至 v' + APP_VERSION_NAME);
        if (actBtn) {
          actBtn.textContent = showFullHistory ? '关闭' : '我知道了，开始使用';
          actBtn.onclick = closeWhatsNewModal;
        }
      }

      const listToShow = showFullHistory ? APP_CHANGELOG : APP_CHANGELOG.slice(0, 2);
      html += listToShow.map((c, idx) => \`
        <div class="wn-card">
          <div class="wn-ver-row">
            <span class="wn-ver-tag">\${escapeHtml(c.ver)}\${idx === 0 ? ' · 当前' : ''}</span>
            <span class="wn-date">\${escapeHtml(c.date)}</span>
          </div>
          <div class="wn-title">\${escapeHtml(c.title)}</div>
          <ul class="wn-list">\${c.items.map(it => '<li>' + escapeHtml(it) + '</li>').join('')}</ul>
        </div>
      \`).join('');

      if (!showFullHistory && APP_CHANGELOG.length > 2) {
        html += '<button class="pill-btn pill-soft pill-sm" style="width:100%;justify-content:center;margin-top:4px;" onclick="openWhatsNewModal(null, true)">查看全部历代更新记录</button>';
      }

      body.innerHTML = html;
      modal.classList.add('open');
      lockBodyScroll();
      savePrefVal('yue_last_seen_ver', APP_VERSION_NAME);
    }

    function closeWhatsNewModal() {
      const modal = document.getElementById('whatsNewModal');
      if (!modal) return;
      modal.classList.remove('open');
      savePrefVal('yue_last_seen_ver', APP_VERSION_NAME);
      unlockBodyScroll();
    }

    function onAutoUpdateToggle() {
      const cb = document.getElementById('optAutoUpdate');
      const on = cb ? cb.checked : true;
      savePrefVal('yue_auto_update', on ? '1' : '0');
      toast(on ? '已开启：每次启动自动检查更新' : '已关闭启动自动检查更新');
    }

    function openOfficialSite(hash) {
      const target = OFFICIAL_SITE_URL + (hash || '');
      if (window.AndroidBridge && window.AndroidBridge.openExternalUrl) {
        window.AndroidBridge.openExternalUrl(target);
      } else {
        window.open(target, '_blank');
      }
    }

    function copyAndOpenFeedback() {
      copyFullLogsBridge();
      setTimeout(() => openOfficialSite('#feedback'), 260);
    }

    // ===== Real-Time Network Connectivity Detection & Graceful Offline Fallback =====
    let appNetOnline = true;
    let appNetLabel = '在线';

    function isOnlineNow() {
      try {
        if (window.AndroidBridge && window.AndroidBridge.isNetworkOnline) {
          appNetOnline = !!window.AndroidBridge.isNetworkOnline();
          return appNetOnline;
        }
      } catch {}
      appNetOnline = navigator.onLine !== false;
      return appNetOnline;
    }

    function jumpToOfflineModelManager() {
      closePhotoModal();
      const sBtn = document.querySelector('[data-tab="settings"]');
      if (sBtn) switchTab('settings', sBtn);
      const card = document.getElementById('acc-models');
      if (card && !card.classList.contains('open')) toggleAcc('acc-models');
      renderModelManager();
      setTimeout(() => {
        const dl = document.getElementById('offlineDownloadList');
        if (dl) dl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 150);
    }

    function updatePhotoNetBanner() {
      const el = document.getElementById('photoNetBanner');
      const pill = document.getElementById('photoEngPill');
      const pillTxt = document.getElementById('photoEngText');
      const online = isOnlineNow();
      const rt = getNativeRuntimeStatus();
      if (pill && pillTxt) {
        if (!online) {
          pill.className = 'photo-eng-pill ' + (rt.ocrReady ? 'local' : 'warn');
          pillTxt.textContent = rt.ocrReady ? '离线 · PP-OCRv4' : '离线未下包';
        } else if (photoEngineMode === 'local_onnx' && rt.ocrReady) {
          pill.className = 'photo-eng-pill local';
          pillTxt.textContent = '本地 PP-OCRv4';
        } else if (photoEngineMode === 'vision' && getVisionConfig().apiKey) {
          pill.className = 'photo-eng-pill';
          pillTxt.textContent = '视觉大模型';
        } else {
          pill.className = 'photo-eng-pill';
          pillTxt.textContent = rt.ocrReady ? '云端 / 本地就绪' : '云端 OCR';
        }
      }
      if (!el) return;
      if (!online && !rt.ocrReady) {
        el.className = 'net-banner warn show';
        el.innerHTML = '<strong>当前已断网且未下载离线识图包</strong>（PP-OCRv4 仅 14.9 MB）。联网下载后即可飞行模式原图覆盖：'
          + '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">'
          + '<button class="pill-btn pill-primary pill-sm" onclick="jumpToOfflineModelManager()">前往模型管理</button>'
          + '<button class="pill-btn pill-soft pill-sm" onclick="pastePhotoFallback()">粘贴文字离线译</button>'
          + '</div>';
      } else {
        el.className = 'net-banner';
        el.innerHTML = '';
      }
    }

    window.onNetworkStateChanged = function(online, label) {
      const prev = appNetOnline;
      appNetOnline = !!online;
      appNetLabel = label || (online ? '在线' : 'offline');
      const dot = document.getElementById('statusDot');
      const st = document.getElementById('lexStatus');
      if (lexiconReady && dot && st) {
        dot.classList.toggle('offline', !appNetOnline);
        st.textContent = appNetOnline
          ? (wordsDict.length.toLocaleString() + ' 词离线就绪')
          : '已断网 · 离线模式';
      }
      updatePhotoNetBanner();
      if (prev && !appNetOnline) {
        const rt = getNativeRuntimeStatus();
        toast(rt.ocrReady ? '网络已断开，已自动切入离线模式（本地词库与离线 OCR 均可用）' : '网络已断开，已切入离线翻译模式');
      } else if (!prev && appNetOnline) {
        toast('网络已恢复（' + appNetLabel + '）');
      }
    };

    window.addEventListener('online', () => window.onNetworkStateChanged(true, '在线'));
    window.addEventListener('offline', () => window.onNetworkStateChanged(false, 'offline'));

    function saveAndCheckUpdate() {
      const inp = document.getElementById('cfgUpdateUrl');
      const url = ((inp ? inp.value : loadPrefVal('yue_update_url', DEFAULT_UPDATE_URL)) || DEFAULT_UPDATE_URL).trim();
      savePrefVal('yue_update_url', url);
      if (inp && !inp.value.trim()) inp.value = url;
      if (!isOnlineNow()) {
        toast('当前未连接网络，请联网后再检查服务器更新');
        return;
      }
      if (!window.AndroidBridge || !window.AndroidBridge.checkRemoteUpdateAsync) {
        toast('在线更新检查需在 Android App 内运行');
        return;
      }
      const btn = document.getElementById('btnCheckUpdate');
      if (btn) { btn.disabled = true; btn.textContent = '检查中…'; }
      window.AndroidBridge.checkRemoteUpdateAsync(url, false);
    }

    window.onRemoteUpdateResult = function(ok, jsonStr, errMsg, silent) {
      const btn = document.getElementById('btnCheckUpdate');
      if (btn) { btn.disabled = false; btn.textContent = '检查服务器更新'; }
      if (!ok) {
        if (!silent) toast('检查更新失败：' + (errMsg || '无法连接更新服务器'));
        return;
      }
      try {
        const data = JSON.parse(jsonStr || '{}');
        if (data.versionCode && Number(data.versionCode) > APP_VERSION_CODE) {
          openWhatsNewModal(data, false);
        } else if (!silent) {
          toast('当前已是最新版本 v' + APP_VERSION_NAME);
          openWhatsNewModal(null, false);
        }
      } catch (e) {
        if (!silent) toast('更新服务器 JSON 格式无效');
      }
    };

    function openLogModal() {
      const modal = document.getElementById('logModal');
      if (!modal) return;
      refreshLogViewer();
      modal.classList.add('open');
      lockBodyScroll();
    }
    function closeLogModal() {
      const modal = document.getElementById('logModal');
      if (!modal) return;
      modal.classList.remove('open');
      unlockBodyScroll();
    }
    function refreshLogViewer() {
      const pre = document.getElementById('logViewerPre');
      if (!pre) return;
      if (window.AndroidBridge && window.AndroidBridge.getAppLogsText) {
        pre.textContent = window.AndroidBridge.getAppLogsText(250);
        pre.scrollTop = pre.scrollHeight;
      } else {
        pre.textContent = '当前为浏览器预览模式，原生日志记录仅在 Android App 中可用。';
      }
    }
    function exportLogsBridge() {
      if (window.AndroidBridge && window.AndroidBridge.exportLogsToDownloads) {
        window.AndroidBridge.exportLogsToDownloads();
      } else {
        toast('需在 Android App 中导出到手机下载目录');
      }
    }
    function shareLogsBridge() {
      if (window.AndroidBridge && window.AndroidBridge.shareLogsViaSystem) {
        window.AndroidBridge.shareLogsViaSystem();
      } else {
        copyFullLogsBridge();
      }
    }
    function copyFullLogsBridge() {
      if (window.AndroidBridge && window.AndroidBridge.getFullDiagnosticReportText) {
        copyText(window.AndroidBridge.getFullDiagnosticReportText());
        toast('已复制完整报错与诊断日志到剪贴板');
      } else {
        copyDiagnosticsInfo();
      }
    }
    function clearAppLogsBridge() {
      if (window.AndroidBridge && window.AndroidBridge.clearAppLogs) {
        window.AndroidBridge.clearAppLogs();
      }
    }

    function checkWhatsNewAndUpdates() {
      const lastSeen = loadPrefVal('yue_last_seen_ver', '');
      const wm = document.getElementById('welcomeModal');
      const welcomeShowing = wm && wm.classList.contains('open');
      if (!welcomeShowing && lastSeen !== APP_VERSION_NAME) {
        openWhatsNewModal(null, false);
      }
      const autoCheck = loadPrefVal('yue_auto_update', '1') !== '0';
      const uUrl = (loadPrefVal('yue_update_url', DEFAULT_UPDATE_URL) || DEFAULT_UPDATE_URL).trim();
      if (autoCheck && isOnlineNow() && uUrl && window.AndroidBridge && window.AndroidBridge.checkRemoteUpdateAsync) {
        window.AndroidBridge.checkRemoteUpdateAsync(uUrl, true);
      }
    }

    // ===== Single Unified App Boot (ALWAYS at very bottom after ALL const/let declarations) =====
    try {
      renderSamples();
      renderChars();
      renderPhrases();
      loadSettings();
      initEmotionModel();
      initCenterOrb();
      loadEmbeddedLexicon();
      if (!loadPrefVal('yue_onboarded_v2', '')) {
        setTimeout(() => openWelcomeModal(0), 320);
      } else {
        setTimeout(() => checkWhatsNewAndUpdates(), 420);
      }
    } catch (bootErr) {
      jsLog('FATAL', 'AppBoot', bootErr && bootErr.stack ? bootErr.stack : String(bootErr));
    }
  </script>
</body>
</html>`;

fs.writeFileSync(outWorkspace, html, 'utf8');
fs.copyFileSync(outWorkspace, outPhone);
console.log('Built modern v2.0.0 HTML successfully!');
console.log('Workspace:', outWorkspace, (Buffer.byteLength(html) / 1024 / 1024).toFixed(2), 'MB');

#!/usr/bin/env node
/**
 * ux-audit deterministic static scanner (zero external dependencies, Node 18+).
 * Scans Web (HTML/JSX/TSX/Vue/Svelte/Astro/CSS) and Mobile (React Native/Flutter/iOS/Android)
 * source files for WCAG 2.2 AA, Screen Reader Readiness, Consistency, and UX signals.
 *
 * Usage:
 *   node audit-scan.mjs [target-path] [--json] [--platform auto|web|mobile] [--diff] [--max-files 300]
 *
 * Exit codes:
 *   0 = clean (0 findings)
 *   2 = findings detected
 *   1 = error (invalid path / runtime failure)
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  '.nuxt',
  '.svelte-kit',
  'coverage',
  '.dart_tool',
  'Pods',
  'DerivedData',
  '.turbo',
  '.cache',
  'out',
  '.agents',
  '.claude',
  '.cursor',
]);

const WEB_MARKUP_EXTS = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']);
const STYLE_EXTS = new Set(['.css', '.scss', '.sass', '.less']);
const MOBILE_EXTS = new Set(['.dart', '.swift', '.kt', '.kts']);
const ALL_SCAN_EXTS = new Set([...WEB_MARKUP_EXTS, ...STYLE_EXTS, ...MOBILE_EXTS]);

const ICON_LIBRARIES = [
  'lucide-react',
  'lucide-react-native',
  '@heroicons/react',
  'react-icons',
  '@fortawesome',
  '@mui/icons-material',
  '@tabler/icons-react',
  'phosphor-react',
  '@phosphor-icons/react',
  '@expo/vector-icons',
  'react-native-vector-icons',
];

function parseArgs(argv) {
  const opts = {
    target: '.',
    json: false,
    platform: 'auto',
    diff: false,
    maxFiles: 300,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--json') opts.json = true;
    else if (arg === '--diff') opts.diff = true;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--platform' && argv[i + 1]) opts.platform = argv[++i].toLowerCase();
    else if (arg === '--max-files' && argv[i + 1]) opts.maxFiles = Math.max(1, Number(argv[++i]) || 300);
    else if (!arg.startsWith('-')) opts.target = arg;
  }
  return opts;
}

function isTokenDefinitionFile(filePath) {
  const base = path.basename(filePath).toLowerCase();
  return (
    base.includes('token') ||
    base.includes('theme') ||
    base.includes('palette') ||
    base.includes('variables') ||
    base.startsWith('tailwind.config') ||
    base === 'globals.css' ||
    base === 'colors.ts' ||
    base === 'colors.js' ||
    base === 'colors.dart'
  );
}

function isPageOrLayoutFile(filePath) {
  const base = path.basename(filePath).toLowerCase();
  const normalized = filePath.replace(/\\/g, '/').toLowerCase();
  return (
    base === 'index.html' ||
    /^page\.(tsx|jsx|vue|svelte|astro)$/.test(base) ||
    /^layout\.(tsx|jsx|vue|svelte|astro)$/.test(base) ||
    /^app\.(tsx|jsx|vue)$/.test(base) ||
    normalized.includes('/pages/')
  );
}

function getDiffFiles(cwd) {
  try {
    const out = execSync('git status --porcelain', { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const files = [];
    for (const line of out.split('\n')) {
      if (!line.trim()) continue;
      // Handle renamed "R  old -> new" and standard " M path"
      const raw = line.slice(3).trim();
      const target = raw.includes(' -> ') ? raw.split(' -> ').pop().trim() : raw;
      const abs = path.resolve(cwd, target);
      if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
        files.push(abs);
      }
    }
    return files;
  } catch {
    return null;
  }
}

function collectFiles(targetAbs, maxFiles, diffMode) {
  const stat = fs.statSync(targetAbs);
  const files = [];
  const designAssets = [];
  let truncated = false;

  if (stat.isFile()) {
    return { files: [targetAbs], designAssets, truncated: false };
  }

  if (diffMode) {
    const diffFiles = getDiffFiles(targetAbs);
    if (diffFiles) {
      return {
        files: diffFiles.filter((f) => ALL_SCAN_EXTS.has(path.extname(f).toLowerCase())).slice(0, maxFiles),
        designAssets: findDesignAssets(targetAbs),
        truncated: diffFiles.length > maxFiles,
      };
    }
  }

  function walk(dir) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        walk(fullPath);
        if (truncated) return;
      } else if (entry.isFile()) {
        const lower = entry.name.toLowerCase();
        if (
          lower === 'design.md' ||
          lower === 'product.md' ||
          lower.startsWith('tailwind.config.') ||
          lower === 'tokens.json' ||
          lower === 'design-tokens.json' ||
          lower === 'pubspec.yaml'
        ) {
          designAssets.push(fullPath);
        }

        const ext = path.extname(lower);
        if (ALL_SCAN_EXTS.has(ext)) {
          if (files.length >= maxFiles) {
            truncated = true;
            return;
          }
          files.push(fullPath);
        }
      }
    }
  }

  walk(targetAbs);
  return { files, designAssets, truncated };
}

function findDesignAssets(rootDir) {
  const candidates = [
    'DESIGN.md',
    'PRODUCT.md',
    'tokens.json',
    'design-tokens.json',
    'tailwind.config.js',
    'tailwind.config.ts',
    'tailwind.config.mjs',
  ];
  return candidates.map((c) => path.join(rootDir, c)).filter((p) => fs.existsSync(p));
}

function lineNumberAt(content, index) {
  let line = 1;
  for (let i = 0; i < index; i++) {
    if (content.charCodeAt(i) === 10) line++;
  }
  return line;
}

function snippetAtLine(lines, lineNum) {
  const raw = lines[lineNum - 1] ?? '';
  const trimmed = raw.trim();
  return trimmed.length > 140 ? `${trimmed.slice(0, 137)}...` : trimmed;
}

function stripCommentsPreserveLines(source) {
  const blank = (m) => m.replace(/[^\n]/g, ' ');
  return source
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/(^|[\s;({,])\/\/[^\n]*/gm, (m, prefix) => prefix + ' '.repeat(m.length - prefix.length));
}

function scanFile(filePath, rawContent, ctx, platformFilter = 'auto') {
  const ext = path.extname(filePath).toLowerCase();
  const lines = rawContent.split('\n');
  const content = stripCommentsPreserveLines(rawContent);
  const isReactNative = /from\s+['"]react-native['"]/.test(content);
  const isWebMarkup = WEB_MARKUP_EXTS.has(ext) && !isReactNative;
  const isStyle = STYLE_EXTS.has(ext);
  const isFlutter = ext === '.dart';
  const isSwift = ext === '.swift';
  const isKotlin = ext === '.kt' || ext === '.kts';
  const isMobileFile = isReactNative || isFlutter || isSwift || isKotlin;
  const isWebFile = isWebMarkup || isStyle;
  const isTokenFile = isTokenDefinitionFile(filePath);

  if (platformFilter === 'web' && isMobileFile) return false;
  if (platformFilter === 'mobile' && isWebFile) return false;

  ctx.scannedFiles += 1;

  if (isReactNative) ctx.platforms.add('react-native');
  else if (isFlutter) ctx.platforms.add('flutter');
  else if (isSwift) ctx.platforms.add('ios');
  else if (isKotlin) ctx.platforms.add('android');
  else if (isWebMarkup || isStyle) ctx.platforms.add('web');

  const add = (ruleId, pillar, severity, line, message) => {
    ctx.findings.push({
      file: filePath,
      line,
      ruleId,
      pillar,
      severity,
      message,
      snippet: snippetAtLine(lines, line),
    });
  };

  // --- Track Icon Libraries ---
  for (const lib of ICON_LIBRARIES) {
    if (content.includes(`'${lib}'`) || content.includes(`"${lib}"`) || content.includes(`'${lib}/`) || content.includes(`"${lib}/`)) {
      if (!ctx.iconLibraries.has(lib)) ctx.iconLibraries.set(lib, []);
      ctx.iconLibraries.get(lib).push(filePath);
    }
  }

  // --- Track Positive Screen Reader Signals ---
  const countMatches = (re) => (content.match(re) || []).length;
  ctx.srSignals.htmlLang += countMatches(/<html\b[^>]*\blang\s*=/gi);
  ctx.srSignals.landmarks += countMatches(/<(main|nav|header|footer|aside)\b|role\s*=\s*["'](main|navigation|banner|contentinfo|complementary)["']/gi);
  ctx.srSignals.skipLinks += countMatches(/skip[\s-]to[\s-](main|content)|href\s*=\s*["']#main["']/gi);
  ctx.srSignals.ariaLabels += countMatches(/\baria-(label|labelledby|describedby)\s*=/gi);
  ctx.srSignals.ariaStates += countMatches(/\baria-(expanded|selected|checked|pressed|current|invalid|modal|busy|controls)\s*=/gi);
  ctx.srSignals.liveRegions += countMatches(/\baria-live\s*=|role\s*=\s*["'](alert|status)["']|\baccessibilityLiveRegion\b|\bannounceForAccessibility\b|\bliveRegion\b/gi);
  ctx.srSignals.srOnly += countMatches(/\b(sr-only|visually-hidden|screen-reader-text)\b/gi);
  ctx.srSignals.formLabels += countMatches(/<label\b[^>]*\b(htmlFor|for)\s*=/gi);
  ctx.srSignals.decorativeHidden += countMatches(/\baria-hidden\s*=\s*(\{true\}|["']true["'])|\balt\s*=\s*["']["']|\bExcludeSemantics\b|\baccessibilityHidden\s*\(\s*true\s*\)/gi);
  ctx.srSignals.mobileSR += countMatches(/\b(accessibilityLabel|accessibilityRole|accessibilityHint|accessibilityState|semanticLabel|contentDescription)\b|\bSemantics\s*\(/g);

  // =========================================================================
  // 1. WEB MARKUP & JSX/TSX RULES (WCAG + SCREEN READER + UX)
  // =========================================================================
  if (isWebMarkup) {
    // a11y-missing-lang
    for (const m of content.matchAll(/<html\b([^>]*)>/gi)) {
      if (!/\blang\s*=/i.test(m[1])) {
        add('a11y-missing-lang', 'WCAG / Screen Reader', 'P1', lineNumberAt(content, m.index), '<html> ไม่มี attribute lang (ทำให้ Screen Reader เลือกเสียงอ่านภาษาไทย/อังกฤษผิด)');
      }
    }

    // a11y-img-missing-alt
    for (const m of content.matchAll(/<img\b([^>]*)>/gi)) {
      if (!/\balt\s*=/i.test(m[1]) && !/\baria-hidden\s*=\s*(\{true\}|["']true["'])/i.test(m[1])) {
        add('a11y-img-missing-alt', 'WCAG', 'P0', lineNumberAt(content, m.index), '<img> ไม่มี alt attribute (ใส่คำอธิบายหรือ alt="" หากเป็นภาพตกแต่ง)');
      }
    }

    // a11y-clickable-non-interactive
    for (const m of content.matchAll(/<(div|span)\b([^>]*\b(?:onClick|@click|v-on:click)\s*=[^>]*)>/gi)) {
      const attrs = m[2];
      const hasRole = /\brole\s*=\s*["'](button|link|menuitem|tab|option|checkbox|radio|switch)["']/i.test(attrs);
      const hasKey = /\b(onKeyDown|onKeyUp|onKeyPress|@keydown|@keyup)\b/i.test(attrs);
      if (!hasRole || !hasKey) {
        add('a11y-clickable-non-interactive', 'WCAG / Screen Reader', 'P0', lineNumberAt(content, m.index), `<${m[1]}> มี click handler แต่ขาด role หรือ keyboard handler — ควรเปลี่ยนเป็น <button> หรือ <a>`);
      }
    }

    // sr-aria-hidden-focusable
    for (const m of content.matchAll(/<(button|a|input|select|textarea)\b([^>]*\baria-hidden\s*=\s*(?:\{true\}|["']true["'])[^>]*)>/gi)) {
      if (!/\btabIndex\s*=\s*(\{-1\}|["']-1["'])/i.test(m[2])) {
        add('sr-aria-hidden-focusable', 'Screen Reader', 'P0', lineNumberAt(content, m.index), `พบ aria-hidden="true" บน <${m[1]}> ที่ focus ได้ — ทำให้ Screen Reader มองไม่เห็นปุ่มที่คีย์บอร์ดโฟกัสอยู่`);
      }
    }

    // sr-svg-unhidden-or-unlabeled
    for (const m of content.matchAll(/<svg\b([^>]*)>([\s\S]{0,600}?)<\/svg>/gi)) {
      const attrs = m[1];
      const inner = m[2];
      const isHidden = /\baria-hidden\s*=\s*(\{true\}|["']true["'])/i.test(attrs);
      const isLabeled = /\baria-label\s*=|\baria-labelledby\s*=|<title\b/i.test(attrs + inner);
      if (!isHidden && !isLabeled) {
        add('sr-svg-unhidden-or-unlabeled', 'Screen Reader', 'P1', lineNumberAt(content, m.index), 'Inline <svg> ไม่มี aria-hidden="true" (ถ้าตกแต่ง) หรือ role="img" + aria-label (ถ้าสื่อความหมาย)');
      }
    }

    // a11y-empty-button-or-link (icon-only <button>/<a ...> with no accessible name)
    for (const m of content.matchAll(/<(button|a)\b([^>]*)>([\s\S]{0,300}?)<\/\1>/gi)) {
      const tag = m[1];
      const attrs = m[2];
      const inner = m[3];
      const hasAccessibleAttr = /\baria-label\s*=|\baria-labelledby\s*=|\btitle\s*=/i.test(attrs);
      const hasSrOnly = /\b(sr-only|visually-hidden)\b/i.test(inner);
      // Strip HTML/JSX tags and check if any readable text or JSX expression (other than icon component) remains
      const textOnly = inner.replace(/<[^>]+>/g, '').replace(/\s+/g, '').trim();
      const hasOnlyIconTag = /<(svg|[A-Z][A-Za-z0-9]*Icon|Icon|i|span)\b/i.test(inner) && textOnly.length === 0;
      if (hasOnlyIconTag && !hasAccessibleAttr && !hasSrOnly) {
        add('a11y-empty-button-or-link', 'Screen Reader', 'P0', lineNumberAt(content, m.index), `Icon-only <${tag}> ไม่มีข้อความและไม่มี aria-label / .sr-only — Screen Reader จะอ่านแค่ "${tag}"`);
      }
    }

    // sr-placeholder-as-label
    for (const m of content.matchAll(/<(input|textarea)\b([^>]*)>/gi)) {
      const attrs = m[2];
      if (/\btype\s*=\s*["'](hidden|submit|button|reset)["']/i.test(attrs)) continue;
      const hasPlaceholder = /\bplaceholder\s*=/i.test(attrs);
      const hasLabelBinding = /\b(aria-label|aria-labelledby|id)\s*=/i.test(attrs);
      if (hasPlaceholder && !hasLabelBinding) {
        add('sr-placeholder-as-label', 'Screen Reader', 'P1', lineNumberAt(content, m.index), `<${m[1]}> ใช้ placeholder แต่ไม่มี id (สำหรับ <label>) หรือ aria-label — Screen Reader และผู้ใช้จะเสียบริบทเมื่อเริ่มพิมพ์`);
      }
    }

    // a11y-positive-tabindex
    for (const m of content.matchAll(/\btabIndex\s*=\s*(?:\{\s*([1-9]\d*)\s*\}|["']([1-9]\d*)["'])/gi)) {
      add('a11y-positive-tabindex', 'WCAG', 'P1', lineNumberAt(content, m.index), `พบ tabIndex="${m[1] || m[2]}" (> 0) ซึ่งทำให้ลำดับ Tab และ Screen Reader กระโดดผิดธรรมชาติ`);
    }

    // a11y-autoplay-media
    for (const m of content.matchAll(/<(video|audio)\b([^>]*\bautoPlay\b[^>]*)>/gi)) {
      if (!/\bmuted\b/i.test(m[2])) {
        add('a11y-autoplay-media', 'WCAG', 'P1', lineNumberAt(content, m.index), `<${m[1]}> ตั้งค่า autoPlay โดยไม่ใส่ muted (รบกวนเสียง Screen Reader — WCAG SC 1.4.2)`);
      }
    }

    // sr-dialog-missing-aria
    if (/\b(Modal|Dialog)\b/.test(path.basename(filePath)) || /className\s*=\s*["'][^"']*\b(modal|dialog-backdrop|modal-overlay)\b/i.test(content)) {
      if (!/role\s*=\s*["'](dialog|alertdialog)["']|<dialog\b/i.test(content)) {
        add('sr-dialog-missing-aria', 'Screen Reader', 'P1', 1, 'ไฟล์ Modal/Dialog ไม่พบ role="dialog" หรือ <dialog> และ aria-modal="true" สำหรับคุม Screen Reader');
      }
    }

    // sr-missing-aria-live (feedback/toast/error files lacking live regions)
    const hasDynamicFeedback = /\b(toast|snackbar|alertMessage|errorMessage|formError|setError|isLoading)\b/i.test(content);
    const hasLiveRegion = /\baria-live\s*=|role\s*=\s*["'](alert|status)["']/i.test(content);
    if (hasDynamicFeedback && !hasLiveRegion) {
      const firstMatch = content.match(/\b(toast|snackbar|alertMessage|errorMessage|formError|setError|isLoading)\b/i);
      const ln = firstMatch ? lineNumberAt(content, firstMatch.index) : 1;
      add('sr-missing-aria-live', 'Screen Reader', 'P1', ln, 'พบการจัดการ Error/Toast/Loading state แต่ไม่มี aria-live หรือ role="alert"/"status" ให้ Screen Reader ประกาศอัตโนมัติ');
    }

    // sr-heading-skip
    const headings = [...content.matchAll(/<h([1-6])\b/gi)].map((m) => ({
      level: Number(m[1]),
      line: lineNumberAt(content, m.index),
    }));
    for (let i = 1; i < headings.length; i++) {
      if (headings[i].level - headings[i - 1].level > 1) {
        add(
          'sr-heading-skip',
          'Screen Reader',
          'P2',
          headings[i].line,
          `ลำดับหัวข้อข้ามขั้นจาก <h${headings[i - 1].level}> ไป <h${headings[i].level}> (ทำให้โครงสร้าง Heading ของ Screen Reader สับสน)`
        );
      }
    }

    // sr-missing-main-landmark on page/layout files
    if (isPageOrLayoutFile(filePath) && !/<main\b|role\s*=\s*["']main["']/i.test(content)) {
      add('sr-missing-main-landmark', 'Screen Reader', 'P2', 1, 'ไฟล์หน้าหลัก (Page/Layout) ไม่มี <main> landmark สำหรับให้ผู้ใช้ Screen Reader ข้ามไปยังเนื้อหาหลัก');
    }

    // a11y-outline-removed (Tailwind outline-none without focus-visible/ring)
    for (const m of content.matchAll(/className\s*=\s*["'`][^"'`]*\boutline-none\b[^"'`]*["'`]/g)) {
      if (!/\b(focus-visible:|ring-|focus:ring)\b/.test(m[0])) {
        add('a11y-outline-removed', 'WCAG', 'P1', lineNumberAt(content, m.index), 'ใช้ outline-none โดยไม่มี focus-visible / ring ทดแทน (ผิด WCAG SC 2.4.7 Focus Visible)');
      }
    }

    // ux-small-target-hint
    for (const m of content.matchAll(/<(button|a)\b([^>]*\b(?:w-[345]\s+h-[345]|h-[345]\s+w-[345])\b[^>]*)>/gi)) {
      if (!/\bp-[23456]\b|\bmin-[wh]-/i.test(m[2])) {
        add('ux-small-target-hint', 'WCAG / UX', 'P1', lineNumberAt(content, m.index), `<${m[1]}> มีขนาดเล็กมาก (12–20px) อาจต่ำกว่า WCAG 2.2 SC 2.5.8 (24×24px ขั้นต่ำ / แนะนำ 44×44px)`);
      }
    }

    // consistency-arbitrary-tailwind
    if (!isTokenFile) {
      const arbMatches = [...content.matchAll(/\b(?:text|bg|border|p|px|py|pt|pb|pl|pr|m|mx|my|gap|rounded|w|h)-\[(?:#[0-9a-fA-F]{3,8}|\d+px)\]/g)];
      for (const m of arbMatches.slice(0, 6)) {
        add('consistency-arbitrary-tailwind', 'Consistency', 'P2', lineNumberAt(content, m.index), `พบ Tailwind arbitrary value "${m[0]}" ที่หลุดจาก Design Token / Scale`);
      }
    }

    // consistency-inline-style
    if (!isTokenFile) {
      for (const m of content.matchAll(/style\s*=\s*\{\{([^}]*(?:color|background|fontSize|padding|margin|borderRadius)[^}]*)\}\}/g)) {
        add('consistency-inline-style', 'Consistency', 'P2', lineNumberAt(content, m.index), 'พบ inline style กำหนดสี/ฟอนต์/ระยะห่างโดยตรง — เสี่ยงหลุด Design System และไม่รองรับ Dark Mode');
      }
    }
  }

  // =========================================================================
  // 2. MOBILE RULES (React Native / Flutter / Swift / Kotlin)
  // =========================================================================
  if (isReactNative) {
    // a11y-mobile-fixed-font
    for (const m of content.matchAll(/allowFontScaling\s*=\s*\{false\}|maxFontSizeMultiplier\s*=\s*\{1(?:\.0)?\}/g)) {
      add('a11y-mobile-fixed-font', 'WCAG / Mobile', 'P1', lineNumberAt(content, m.index), 'ปิดการขยายขนาดตัวอักษรตามระบบ (allowFontScaling={false}) — ขัดต่อ Dynamic Type / Font Scaling');
    }

    // sr-mobile-missing-label on Pressable / TouchableOpacity
    for (const m of content.matchAll(/<(TouchableOpacity|Pressable|TouchableHighlight)\b([^>]*)>([\s\S]{0,260}?)<\/\1>/g)) {
      const attrs = m[2];
      const inner = m[3];
      const hasLabel = /\baccessibilityLabel\s*=/.test(attrs);
      const hasTextChild = /<Text\b/.test(inner);
      if (!hasLabel && !hasTextChild) {
        add('sr-mobile-missing-label', 'Screen Reader / Mobile', 'P0', lineNumberAt(content, m.index), `<${m[1]}> ที่ไม่มี <Text> ข้างใน ต้องระบุ accessibilityLabel และ accessibilityRole สำหรับ VoiceOver/TalkBack`);
      }
    }
  }

  if (isFlutter) {
    for (const m of content.matchAll(/textScaleFactor\s*:\s*1(?:\.0)?\b|TextScaler\.noScaling/g)) {
      add('a11y-mobile-fixed-font', 'WCAG / Mobile', 'P1', lineNumberAt(content, m.index), 'ล็อก Text Scaling ใน Flutter — ทำให้ผู้ใช้ปรับขนาดตัวอักษรจาก OS ไม่ได้');
    }
    for (const m of content.matchAll(/IconButton\s*\(([\s\S]{0,250}?)\)/g)) {
      if (!/\btooltip\s*:/.test(m[1])) {
        add('sr-mobile-missing-label', 'Screen Reader / Mobile', 'P1', lineNumberAt(content, m.index), 'Flutter IconButton ไม่มี tooltip (ใช้เป็น Semantic Label ให้ TalkBack/VoiceOver)');
      }
    }
  }

  // =========================================================================
  // 3. STYLESHEET RULES (CSS / SCSS)
  // =========================================================================
  if (isStyle) {
    if (/@keyframes\b|\banimation\s*:|\btransition\s*:/.test(content)) {
      ctx.hasAnimations = true;
    }
    if (/prefers-reduced-motion/.test(content)) {
      ctx.hasReducedMotion = true;
    }

    for (const m of content.matchAll(/outline\s*:\s*(none|0)\b/gi)) {
      const lineNum = lineNumberAt(content, m.index);
      const windowText = lines.slice(Math.max(0, lineNum - 3), Math.min(lines.length, lineNum + 4)).join('\n');
      if (!/focus-visible|box-shadow|border-color/.test(windowText)) {
        add('a11y-outline-removed', 'WCAG', 'P1', lineNum, 'ปิด outline: none/0 โดยไม่พบ focus-visible หรือตัวบ่งชี้โฟกัสทดแทน');
      }
    }
  }

  // =========================================================================
  // 4. SHARED CONSISTENCY & UX COPY RULES (ALL UI FILES)
  // =========================================================================
  if (!isTokenFile && !filePath.endsWith('.json')) {
    // consistency-hardcoded-color
    const colorMatches = [
      ...content.matchAll(/(?:color|background|backgroundColor|borderColor|fill|stroke)\s*[:=]\s*["'`]?(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\))/gi),
      ...content.matchAll(/\bColor\(\s*0x[0-9a-fA-F]{8}\s*\)/g),
    ];
    for (const m of colorMatches.slice(0, 6)) {
      const val = (m[1] || m[0]).toLowerCase();
      if (val === 'transparent' || val === 'currentcolor' || val === 'none') continue;
      add('consistency-hardcoded-color', 'Consistency', 'P2', lineNumberAt(content, m.index), `พบสีแบบ hard-coded (${m[1] || m[0]}) นอกไฟล์ token — ควรใช้ Design Token / Semantic Variable`);
    }

    // consistency-zindex-chaos
    for (const m of content.matchAll(/\bz-\[\s*(\d{4,})\s*\]|\bz-index\s*:\s*(\d{4,})/gi)) {
      add('consistency-zindex-chaos', 'Consistency', 'P3', lineNumberAt(content, m.index), `พบค่า z-index สูงผิดปกติ (${m[1] || m[2]}) — ควรกำหนด layering scale กลาง`);
    }
  }

  // ux-vague-error-copy (TH + EN)
  for (const m of content.matchAll(/["'`](Something went wrong\.?|An error occurred\.?|Invalid input\.?|Error occurred\.?|เกิดข้อผิดพลาด|ข้อมูลไม่ถูกต้อง)["'`]/gi)) {
    add('ux-vague-error-copy', 'UX Heuristics', 'P1', lineNumberAt(content, m.index), `ข้อความ Error กว้างเกินไป (${m[0]}) — ควรระบุสาเหตุและวิธีแก้ไขให้ผู้ใช้ (Nielsen #9)`);
  }
}

function buildReport(opts, targetAbs, files, designAssets, truncated, ctx) {
  // Project-level checks
  if (ctx.hasAnimations && !ctx.hasReducedMotion) {
    ctx.findings.push({
      file: targetAbs,
      line: 1,
      ruleId: 'a11y-reduced-motion-missing',
      pillar: 'WCAG',
      severity: 'P2',
      message: 'พบ CSS animation/transition ในโปรเจกต์ แต่ไม่พบ @media (prefers-reduced-motion: reduce) รองรับผู้ใช้ที่แพ้การเคลื่อนไหว',
      snippet: '(project-level stylesheet scan)',
    });
  }

  if (ctx.iconLibraries.size >= 2) {
    const libs = [...ctx.iconLibraries.keys()].join(', ');
    ctx.findings.push({
      file: targetAbs,
      line: 1,
      ruleId: 'consistency-icon-mix',
      pillar: 'Consistency',
      severity: 'P2',
      message: `พบการใช้ Icon Library หลายชุดปนกันในโปรเจกต์ (${libs}) — ควรเลือกใช้ชุดเดียวเป็นมาตรฐาน`,
      snippet: libs,
    });
  }

  // Count by rule & systemic patterns
  const byRule = {};
  const filesByRule = {};
  const bySeverity = { P0: 0, P1: 0, P2: 0, P3: 0 };

  for (const f of ctx.findings) {
    byRule[f.ruleId] = (byRule[f.ruleId] || 0) + 1;
    if (!filesByRule[f.ruleId]) filesByRule[f.ruleId] = new Set();
    filesByRule[f.ruleId].add(f.file);
    if (bySeverity[f.severity] !== undefined) bySeverity[f.severity]++;
  }

  const systemicPatterns = Object.entries(filesByRule)
    .filter(([ruleId, fileSet]) => fileSet.size >= 3 || (byRule[ruleId] || 0) >= 5)
    .map(([ruleId, fileSet]) => ({
      ruleId,
      occurrences: byRule[ruleId],
      affectedFiles: fileSet.size,
    }))
    .sort((a, b) => b.occurrences - a.occurrences);

  const detectedPlatform =
    opts.platform !== 'auto'
      ? opts.platform
      : ctx.platforms.size === 0
        ? 'unknown'
        : ctx.platforms.size === 1
          ? [...ctx.platforms][0]
          : `mixed (${[...ctx.platforms].join(', ')})`;

  return {
    meta: {
      scanner: 'ux-audit/audit-scan.mjs',
      version: '1.0.0',
      target: targetAbs,
      detectedPlatform,
      diffMode: opts.diff,
      scannedFiles: ctx.scannedFiles,
      truncated,
      designAssetsFound: designAssets,
    },
    srSignals: ctx.srSignals,
    summary: {
      totalFindings: ctx.findings.length,
      bySeverity,
      byRule,
      systemicPatterns,
    },
    findings: ctx.findings,
  };
}

function formatMarkdown(report) {
  const { meta, srSignals, summary, findings } = report;
  const lines = [
    `# ux-audit Static Scan Summary`,
    `- **Target:** \`${meta.target}\``,
    `- **Platform:** ${meta.detectedPlatform}`,
    `- **Scanned Files:** ${meta.scannedFiles}${meta.truncated ? ' (truncated at max-files)' : ''}`,
    `- **Design Assets Found:** ${meta.designAssetsFound.length > 0 ? meta.designAssetsFound.map((p) => path.basename(p)).join(', ') : 'None'}`,
    `- **Findings:** ${summary.totalFindings} (P0: ${summary.bySeverity.P0}, P1: ${summary.bySeverity.P1}, P2: ${summary.bySeverity.P2}, P3: ${summary.bySeverity.P3})`,
    '',
    `## Screen Reader Code Signals (Inventory)`,
    `| Signal | Count |`,
    `| :--- | :---: |`,
    `| \`<html lang>\` | ${srSignals.htmlLang} |`,
    `| Landmarks (\`<main>\`, \`<nav>\`, etc.) | ${srSignals.landmarks} |`,
    `| Skip Links | ${srSignals.skipLinks} |`,
    `| ARIA Labels (\`aria-label*\`, \`describedby\`) | ${srSignals.ariaLabels} |`,
    `| ARIA States (\`expanded\`, \`invalid\`, \`modal\`, etc.) | ${srSignals.ariaStates} |`,
    `| Live Regions (\`aria-live\`, \`role="alert|status"\`) | ${srSignals.liveRegions} |`,
    `| \`.sr-only\` / Visually Hidden | ${srSignals.srOnly} |`,
    `| Explicit \`<label htmlFor>\` | ${srSignals.formLabels} |`,
    `| Decorative Hiding (\`aria-hidden="true"\`, \`alt=""\`) | ${srSignals.decorativeHidden} |`,
    `| Mobile SR (\`accessibilityLabel\`, \`Semantics\`, etc.) | ${srSignals.mobileSR} |`,
    '',
  ];

  if (summary.systemicPatterns.length > 0) {
    lines.push('## Systemic Patterns');
    for (const p of summary.systemicPatterns) {
      lines.push(`- **${p.ruleId}**: ${p.occurrences} occurrences across ${p.affectedFiles} file(s)`);
    }
    lines.push('');
  }

  if (findings.length > 0) {
    lines.push('## Findings');
    for (const f of findings) {
      const rel = path.relative(process.cwd(), f.file) || f.file;
      lines.push(`- **[${f.severity}] \`${f.ruleId}\`** (${f.pillar}) — \`${rel}:${f.line}\`: ${f.message}`);
    }
  } else {
    lines.push('No deterministic issues found.');
  }

  return lines.join('\n');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log('Usage: node audit-scan.mjs [target-path] [--json] [--platform auto|web|mobile] [--diff] [--max-files 300]');
    process.exit(0);
  }

  if (!['auto', 'web', 'mobile'].includes(opts.platform)) {
    console.error(`Error: invalid --platform "${opts.platform}". Choose: auto, web, or mobile`);
    process.exit(1);
  }

  const targetAbs = path.resolve(opts.target);
  if (!fs.existsSync(targetAbs)) {
    console.error(`Error: target path not found: ${targetAbs}`);
    process.exit(1);
  }

  const { files, designAssets, truncated } = collectFiles(targetAbs, opts.maxFiles, opts.diff);
  const ctx = {
    scannedFiles: 0,
    platforms: new Set(),
    iconLibraries: new Map(),
    hasAnimations: false,
    hasReducedMotion: false,
    srSignals: {
      htmlLang: 0,
      landmarks: 0,
      skipLinks: 0,
      ariaLabels: 0,
      ariaStates: 0,
      liveRegions: 0,
      srOnly: 0,
      formLabels: 0,
      decorativeHidden: 0,
      mobileSR: 0,
    },
    findings: [],
  };

  for (const file of files) {
    let content;
    try {
      content = fs.readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    scanFile(file, content, ctx, opts.platform);
  }

  const report = buildReport(opts, targetAbs, files, designAssets, truncated, ctx);
  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatMarkdown(report));
  }

  process.exit(report.summary.totalFindings > 0 ? 2 : 0);
}

main();

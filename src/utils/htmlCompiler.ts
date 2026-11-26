import type { BuilderBlock, ProjectFile, SiteDraft } from '../types/builder';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHref(url?: string): string {
  if (!url) return '#';
  const trimmed = url.trim();
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('/')
  ) {
    return escapeHtml(trimmed);
  }
  return '#';
}

export function injectSeoIntoHtml(rawHtml: string, site: SiteDraft): string {
  const html = rawHtml?.trim() || '<!DOCTYPE html><html lang="bn"><head><meta charset="UTF-8"></head><body></body></html>';
  const liveDomain = site.subdomain ? `https://${site.subdomain}.rachib.com` : 'https://preview.rachib.com';
  const titleText = escapeHtml(site.title || 'Rachib Site');
  const descText = escapeHtml(site.metaDescription || '');

  const seoTags: string[] = [];
  if (site.title && !/<title[\s>]/i.test(html)) {
    seoTags.push(`<title>${titleText}</title>`);
  }
  if (site.metaDescription) {
    seoTags.push(`<meta name="description" content="${descText}" />`);
    seoTags.push(`<meta property="og:description" content="${descText}" />`);
  }
  if (site.title) {
    seoTags.push(`<meta property="og:title" content="${titleText}" />`);
  }
  seoTags.push(`<meta property="og:url" content="${escapeHtml(liveDomain)}" />`);
  seoTags.push(`<meta property="og:type" content="website" />`);

  if (site.faviconDataUrl) {
    seoTags.push(`<link rel="icon" href="${escapeHtml(site.faviconDataUrl)}" />`);
  }
  if (site.ogImageDataUrl) {
    seoTags.push(`<meta property="og:image" content="${escapeHtml(site.ogImageDataUrl)}" />`);
    seoTags.push(`<meta name="twitter:card" content="summary_large_image" />`);
  }
  if (site.customHeadSnippet?.trim()) {
    seoTags.push(site.customHeadSnippet.trim());
  }

  const injection = seoTags.join('\n  ');
  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `  ${injection}\n</head>`);
  }
  if (/<body[\s>]/i.test(html)) {
    return html.replace(/<body([\s>])/i, `<head>\n  ${injection}\n</head>\n<body$1`);
  }
  return `<!DOCTYPE html><html><head><meta charset="UTF-8">${injection}</head><body>${html}</body></html>`;
}

function renderBlockHtml(block: BuilderBlock): string {
  const alignCenter = block.alignment === 'center';
  switch (block.type) {
    case 'hero':
      return `
      <section class="rb-section rb-hero ${alignCenter ? 'rb-center' : ''}">
        <div class="rb-container ${block.imageUrl && !alignCenter ? 'rb-hero-split' : ''}">
          <div class="rb-hero-copy">
            ${block.subheading ? `<p class="rb-kicker">${escapeHtml(block.subheading)}</p>` : ''}
            <h1>${escapeHtml(block.heading)}</h1>
            ${block.body ? `<p class="rb-lead">${escapeHtml(block.body)}</p>` : ''}
            ${
              block.ctaLabel || block.secondaryCtaLabel
                ? `<div class="rb-actions">
                    ${block.ctaLabel ? `<a class="rb-btn rb-btn-primary" href="${sanitizeHref(block.ctaUrl)}">${escapeHtml(block.ctaLabel)}</a>` : ''}
                    ${block.secondaryCtaLabel ? `<a class="rb-btn rb-btn-ghost" href="${sanitizeHref(block.secondaryCtaUrl)}">${escapeHtml(block.secondaryCtaLabel)}</a>` : ''}
                  </div>`
                : ''
            }
          </div>
          ${
            block.imageUrl
              ? `<div class="rb-hero-media"><img src="${escapeHtml(block.imageUrl)}" alt="${escapeHtml(block.heading)}" /></div>`
              : ''
          }
        </div>
      </section>`;

    case 'about':
      return `
      <section class="rb-section" id="about">
        <div class="rb-container rb-narrow">
          <h2>${escapeHtml(block.heading)}</h2>
          ${block.subheading ? `<p class="rb-sub">${escapeHtml(block.subheading)}</p>` : ''}
          ${block.body ? `<p class="rb-prose">${escapeHtml(block.body)}</p>` : ''}
        </div>
      </section>`;

    case 'features':
    case 'projects':
    case 'testimonials':
    case 'pricing':
      return `
      <section class="rb-section" id="${block.type}">
        <div class="rb-container">
          <div class="rb-section-head">
            <h2>${escapeHtml(block.heading)}</h2>
            ${block.subheading ? `<p class="rb-sub">${escapeHtml(block.subheading)}</p>` : ''}
          </div>
          <div class="rb-grid ${block.type === 'pricing' || block.type === 'testimonials' ? 'rb-grid-2' : 'rb-grid-3'}">
            ${(block.items || [])
              .map(
                (item) => `
              <article class="rb-card">
                ${item.subtitle ? `<p class="rb-card-meta">${escapeHtml(item.subtitle)}</p>` : ''}
                <h3>${escapeHtml(item.title)}</h3>
                ${item.description ? `<p class="rb-card-desc">${escapeHtml(item.description)}</p>` : ''}
                ${
                  item.url
                    ? `<a class="rb-card-link" href="${sanitizeHref(item.url)}">${block.type === 'pricing' ? 'নির্বাচন করুন' : 'বিস্তারিত দেখুন'} &rarr;</a>`
                    : ''
                }
              </article>`
              )
              .join('')}
          </div>
        </div>
      </section>`;

    case 'links':
      return `
      <section class="rb-section" id="links">
        <div class="rb-container rb-narrow">
          <div class="rb-section-head rb-center">
            <h2>${escapeHtml(block.heading)}</h2>
            ${block.subheading ? `<p class="rb-sub">${escapeHtml(block.subheading)}</p>` : ''}
          </div>
          <div class="rb-links-stack">
            ${(block.items || [])
              .map(
                (item) => `
              <a class="rb-link-row" href="${sanitizeHref(item.url)}" target="_blank" rel="noopener noreferrer">
                <div>
                  <strong>${escapeHtml(item.title)}</strong>
                  ${item.subtitle ? `<span>${escapeHtml(item.subtitle)}</span>` : ''}
                </div>
                <span aria-hidden="true">&rarr;</span>
              </a>`
              )
              .join('')}
          </div>
        </div>
      </section>`;

    case 'contact':
      return `
      <section class="rb-section" id="contact">
        <div class="rb-container">
          <div class="rb-contact-box">
            <div>
              <h2>${escapeHtml(block.heading)}</h2>
              ${block.body ? `<p class="rb-prose">${escapeHtml(block.body)}</p>` : ''}
            </div>
            ${block.ctaLabel ? `<a class="rb-btn rb-btn-primary" href="${sanitizeHref(block.ctaUrl)}">${escapeHtml(block.ctaLabel)}</a>` : ''}
          </div>
        </div>
      </section>`;

    case 'footer':
      return `
      <footer class="rb-footer">
        <div class="rb-container rb-footer-inner">
          <strong>${escapeHtml(block.heading)}</strong>
          ${block.body ? `<span>${escapeHtml(block.body)}</span>` : ''}
        </div>
      </footer>`;
  }
}

export function compileVisualBuilderHtml(site: SiteDraft): string {
  const accent = /^#[0-9a-fA-F]{3,8}$/.test(site.accentColor) ? site.accentColor : '#0f766e';
  const fontStack =
    site.fontFamily === 'Hind Siliguri'
      ? '"Hind Siliguri", "Plus Jakarta Sans", system-ui, sans-serif'
      : site.fontFamily === 'Poppins'
      ? '"Poppins", "Hind Siliguri", system-ui, sans-serif'
      : site.fontFamily === 'Inter'
      ? '"Inter", "Hind Siliguri", system-ui, sans-serif'
      : '"Plus Jakarta Sans", "Hind Siliguri", system-ui, sans-serif';

  const lightVars = `
    --bg: #f8fafc;
    --surface: #ffffff;
    --text: #0f172a;
    --muted: #475569;
    --border: #e2e8f0;
  `;
  const darkVars = `
    --bg: #0b1120;
    --surface: #111827;
    --text: #f8fafc;
    --muted: #94a3b8;
    --border: #1e293b;
  `;

  const themeCss =
    site.themeMode === 'dark'
      ? `:root { ${darkVars} --accent: ${accent}; }`
      : site.themeMode === 'system'
      ? `:root { ${lightVars} --accent: ${accent}; }\n@media (prefers-color-scheme: dark) { :root { ${darkVars} } }`
      : `:root { ${lightVars} --accent: ${accent}; }`;

  const siteTitle = escapeHtml(site.title || 'Rachib Website');
  const firstHero = site.builderBlocks.find((b) => b.type === 'hero');

  const bodyHtml = site.builderBlocks.map(renderBlockHtml).join('\n');

  const rawHtml = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${siteTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    ${themeCss}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: ${fontStack};
      background: var(--bg);
      color: var(--text);
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
    }
    .rb-nav {
      border-bottom: 1px solid var(--border);
      background: var(--surface);
    }
    .rb-nav-inner {
      max-width: 1120px;
      margin: 0 auto;
      padding: 16px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .rb-brand { font-weight: 700; font-size: 17px; color: var(--text); text-decoration: none; }
    .rb-nav-links { display: flex; gap: 20px; font-size: 14px; }
    .rb-nav-links a { color: var(--muted); text-decoration: none; }
    .rb-nav-links a:hover { color: var(--text); }
    .rb-container { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
    .rb-narrow { max-width: 720px; }
    .rb-section { padding: 64px 0; border-bottom: 1px solid var(--border); }
    .rb-hero { padding: 72px 0; }
    .rb-hero-split { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 40px; align-items: center; }
    .rb-hero-media img { width: 100%; border-radius: 12px; border: 1px solid var(--border); display: block; object-fit: cover; aspect-ratio: 16/10; }
    .rb-center { text-align: center; }
    .rb-center .rb-actions { justify-content: center; }
    .rb-kicker { color: var(--accent); font-weight: 600; font-size: 14px; margin-bottom: 10px; }
    h1 { font-size: clamp(2rem, 4vw, 3rem); line-height: 1.18; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 16px; text-wrap: balance; }
    h2 { font-size: clamp(1.5rem, 2.8vw, 2rem); line-height: 1.25; font-weight: 700; margin-bottom: 10px; }
    h3 { font-size: 18px; font-weight: 600; margin-bottom: 8px; }
    .rb-lead { font-size: 17px; color: var(--muted); max-width: 58ch; }
    .rb-center .rb-lead { margin: 0 auto; }
    .rb-sub { font-size: 15px; color: var(--muted); margin-bottom: 24px; }
    .rb-prose { font-size: 16px; color: var(--muted); }
    .rb-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
    .rb-btn { display: inline-flex; align-items: center; justify-content: center; padding: 11px 22px; border-radius: 8px; font-size: 14px; font-weight: 600; text-decoration: none; transition: opacity 150ms ease; }
    .rb-btn:hover { opacity: 0.9; }
    .rb-btn-primary { background: var(--accent); color: #ffffff; }
    .rb-btn-ghost { border: 1px solid var(--border); color: var(--text); background: var(--surface); }
    .rb-section-head { margin-bottom: 28px; }
    .rb-grid { display: grid; gap: 20px; }
    .rb-grid-3 { grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
    .rb-grid-2 { grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
    .rb-card { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 24px; display: flex; flex-direction: column; }
    .rb-card-meta { font-size: 12px; color: var(--accent); font-weight: 600; margin-bottom: 6px; }
    .rb-card-desc { font-size: 14px; color: var(--muted); flex: 1; }
    .rb-card-link { margin-top: 16px; font-size: 14px; font-weight: 600; color: var(--accent); text-decoration: none; }
    .rb-links-stack { display: flex; flex-direction: column; gap: 12px; margin-top: 24px; }
    .rb-link-row { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; text-decoration: none; color: var(--text); transition: border-color 150ms ease; }
    .rb-link-row:hover { border-color: var(--accent); }
    .rb-link-row strong { display: block; font-size: 15px; }
    .rb-link-row span { display: block; font-size: 13px; color: var(--muted); }
    .rb-contact-box { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 32px; display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap; }
    .rb-footer { padding: 28px 0; background: var(--surface); }
    .rb-footer-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; font-size: 13px; color: var(--muted); }
    @media (max-width: 768px) {
      .rb-hero-split { grid-template-columns: 1fr; }
      .rb-section { padding: 44px 0; }
      .rb-nav-links { display: none; }
    }
  </style>
</head>
<body>
  <header class="rb-nav">
    <div class="rb-nav-inner">
      <a class="rb-brand" href="#">${siteTitle || escapeHtml(firstHero?.heading || 'Rachib Site')}</a>
      <nav class="rb-nav-links">
        ${site.builderBlocks.some((b) => b.type === 'about') ? '<a href="#about">পরিচিতি</a>' : ''}
        ${site.builderBlocks.some((b) => b.type === 'features') ? '<a href="#features">সেবা</a>' : ''}
        ${site.builderBlocks.some((b) => b.type === 'projects') ? '<a href="#projects">প্রজেক্ট</a>' : ''}
        ${site.builderBlocks.some((b) => b.type === 'contact') ? '<a href="#contact">যোগাযোগ</a>' : ''}
      </nav>
    </div>
  </header>
  <main>
    ${bodyHtml}
  </main>
</body>
</html>`;

  return injectSeoIntoHtml(rawHtml, site);
}

function normalizeRelPath(baseFile: string, relPath: string): string {
  const cleanRel = relPath.split('?')[0].split('#')[0].trim();
  if (cleanRel.startsWith('/')) return cleanRel.replace(/^\/+/, '');
  const baseParts = baseFile.split('/').slice(0, -1);
  const relParts = cleanRel.split('/');
  const stack = [...baseParts];
  for (const part of relParts) {
    if (!part || part === '.') continue;
    if (part === '..') stack.pop();
    else stack.push(part);
  }
  return stack.join('/');
}

export function compileMultiFilePreviewHtml(site: SiteDraft, activeEntry?: string): string {
  const targetEntry = activeEntry || site.entryFile || 'index.html';
  const filesByPath = new Map<string, ProjectFile>();
  for (const f of site.projectFiles) {
    filesByPath.set(f.path.replace(/^\/+/, ''), f);
  }

  const entry =
    filesByPath.get(targetEntry.replace(/^\/+/, '')) ||
    site.projectFiles.find((f) => f.path.toLowerCase().endsWith('.html'));

  if (!entry) {
    return injectSeoIntoHtml(
      `<!DOCTYPE html><html lang="bn"><head><meta charset="UTF-8"><style>body{font-family:system-ui,sans-serif;padding:48px;color:#334155;background:#f8fafc}</style></head><body><h2>কোনো HTML এন্ট্রি ফাইল পাওয়া যায়নি</h2><p>প্রজেক্ট ফাইল বা .zip আপলোড করে সঠিক এন্ট্রি ফাইল (যেমন index.html) নির্বাচন করুন।</p></body></html>`,
      site
    );
  }

  let html = entry.content;

  // Inline local stylesheets
  html = html.replace(/<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi, (match, href) => {
    if (/^(https?:|data:|\/\/)/i.test(href)) return match;
    const resolved = normalizeRelPath(entry.path, href);
    const file = filesByPath.get(resolved);
    if (!file) return match;
    return `<style data-src="${escapeHtml(resolved)}">\n${file.content}\n</style>`;
  });

  // Inline local scripts
  html = html.replace(/<script\b[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (match, src) => {
    if (/^(https?:|data:|\/\/)/i.test(src)) return match;
    const resolved = normalizeRelPath(entry.path, src);
    const file = filesByPath.get(resolved);
    if (!file) return match;
    return `<script data-src="${escapeHtml(resolved)}">\n${file.content}\n</script>`;
  });

  // Inline local image assets as data URLs
  html = html.replace(/(<img\b[^>]*src=["'])([^"']+)(["'][^>]*>)/gi, (match, pre, src, post) => {
    if (/^(https?:|data:|\/\/)/i.test(src)) return match;
    const resolved = normalizeRelPath(entry.path, src);
    const file = filesByPath.get(resolved);
    if (!file) return match;
    const dataUri = file.isBase64
      ? `data:${file.mimeType};base64,${file.content}`
      : `data:${file.mimeType};charset=utf-8,${encodeURIComponent(file.content)}`;
    return `${pre}${dataUri}${post}`;
  });

  return injectSeoIntoHtml(html, site);
}

export function buildPreviewHtml(site: SiteDraft, activeEntry?: string): string {
  if (site.method === 'single-html') {
    if (!site.singleHtml.trim()) {
      return injectSeoIntoHtml(
        `<!DOCTYPE html><html lang="bn"><head><meta charset="UTF-8"><style>body{font-family:system-ui,sans-serif;padding:48px;color:#334155;background:#f8fafc}</style></head><body><h2>এখনো কোনো HTML কোড দেওয়া হয়নি</h2><p>একটি .html ফাইল আপলোড করুন অথবা কোড এডিটরে HTML পেস্ট করে Live Preview দেখুন।</p></body></html>`,
        site
      );
    }
    return injectSeoIntoHtml(site.singleHtml, site);
  }
  if (site.method === 'multi-file') {
    return compileMultiFilePreviewHtml(site, activeEntry);
  }
  return compileVisualBuilderHtml(site);
}

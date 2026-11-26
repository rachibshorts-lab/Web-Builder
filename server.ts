import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { SiteDraft, SiteSummary } from './src/types/builder.ts';
import { compileVisualBuilderHtml, injectSeoIntoHtml } from './src/utils/htmlCompiler.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, '.rachib-data');
const STORE_FILE = path.join(DATA_DIR, 'sites.json');

const RESERVED_SUBDOMAINS = new Set([
  'www',
  'api',
  'admin',
  'mail',
  'smtp',
  'ftp',
  'cdn',
  'app',
  'support',
  'billing',
  'status',
  'docs',
  'blog',
  'help',
  'ns1',
  'ns2',
]);

const SUBDOMAIN_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])?$/;

function ensureStore(): SiteDraft[] {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_FILE)) {
    const seedSites: SiteDraft[] = [
      {
        id: 'seed-demo-site',
        title: 'Rachib Demo Showcase',
        subdomain: 'demo',
        category: 'Portfolio',
        metaDescription: 'Rachib Web Builder-এ হোস্ট করা একটি নমুনা পোর্টফোলিও ওয়েবসাইট।',
        method: 'single-html',
        singleHtml: `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Rachib Demo Showcase</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; padding: 56px 24px; background: #f8fafc; color: #0f172a; }
    main { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 36px; }
    h1 { margin: 0 0 12px; font-size: 28px; }
    p { color: #475569; line-height: 1.7; }
  </style>
</head>
<body>
  <main>
    <h1>demo.rachib.com — স্বাগতম!</h1>
    <p>এটি Rachib Web Builder-এ প্রকাশিত একটি ডেমো ওয়েবসাইট। আপনিও নিজের সাবডোমেইনে কয়েক ক্লিকে ফ্রি ওয়েবসাইট লাইভ করতে পারেন।</p>
  </main>
</body>
</html>`,
        singleHtmlFilename: 'index.html',
        projectFiles: [],
        entryFile: 'index.html',
        builderTemplate: 'portfolio',
        accentColor: '#0f766e',
        themeMode: 'light',
        fontFamily: 'Hind Siliguri',
        builderBlocks: [],
        faviconDataUrl: '',
        faviconFilename: '',
        ogImageDataUrl: '',
        ogImageFilename: '',
        customHeadSnippet: '',
        acceptedTerms: true,
        status: 'published',
        updatedAt: new Date().toISOString(),
        publishedAt: new Date().toISOString(),
      },
      {
        id: 'seed-studio-site',
        title: 'Rachib Studio Agency',
        subdomain: 'rachib-studio',
        category: 'Agency',
        metaDescription: 'ডিজিটাল প্রোডাক্ট ও ওয়েব ডিজাইন স্টুডিও।',
        method: 'single-html',
        singleHtml: `<!DOCTYPE html>
<html lang="bn">
<head><meta charset="UTF-8" /><title>Rachib Studio Agency</title></head>
<body style="font-family:system-ui,sans-serif;padding:48px;background:#0f172a;color:#f8fafc;">
  <div style="max-width:680px;margin:0 auto;">
    <h1>rachib-studio.rachib.com</h1>
    <p style="color:#94a3b8;">ওয়েব ডেভেলপমেন্ট ও ডিজাইন সিস্টেম স্টুডিও।</p>
  </div>
</body>
</html>`,
        singleHtmlFilename: 'index.html',
        projectFiles: [],
        entryFile: 'index.html',
        builderTemplate: 'business',
        accentColor: '#0f766e',
        themeMode: 'dark',
        fontFamily: 'Plus Jakarta Sans',
        builderBlocks: [],
        faviconDataUrl: '',
        faviconFilename: '',
        ogImageDataUrl: '',
        ogImageFilename: '',
        customHeadSnippet: '',
        acceptedTerms: true,
        status: 'published',
        updatedAt: new Date().toISOString(),
        publishedAt: new Date().toISOString(),
      },
    ];
    fs.writeFileSync(STORE_FILE, JSON.stringify(seedSites, null, 2), 'utf-8');
    return seedSites;
  }

  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStore(sites: SiteDraft[]) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_FILE, JSON.stringify(sites, null, 2), 'utf-8');
}

function validateSubdomain(raw: string, sites: SiteDraft[], excludeId?: string) {
  const subdomain = raw.trim().toLowerCase();
  if (!subdomain) {
    return { subdomain, valid: false, available: false, reason: 'সাবডোমেইন খালি রাখা যাবে না' };
  }
  if (subdomain.length < 3) {
    return { subdomain, valid: false, available: false, reason: 'সর্বনিম্ন ৩টি অক্ষর প্রয়োজন' };
  }
  if (subdomain.length > 63) {
    return { subdomain, valid: false, available: false, reason: 'সর্বোচ্চ ৬৩টি অক্ষর অনুমোদিত' };
  }
  if (subdomain.startsWith('-') || subdomain.endsWith('-')) {
    return { subdomain, valid: false, available: false, reason: 'শুরুতে বা শেষে হাইফেন (-) দেওয়া যাবে না' };
  }
  if (!SUBDOMAIN_REGEX.test(subdomain)) {
    return {
      subdomain,
      valid: false,
      available: false,
      reason: 'শুধু ছোট হাতের অক্ষর (a-z), সংখ্যা (0-9) এবং হাইফেন (-) ব্যবহার করুন',
    };
  }
  if (RESERVED_SUBDOMAINS.has(subdomain)) {
    return { subdomain, valid: true, available: false, reason: 'এই সাবডোমেইনটি সংরক্ষিত' };
  }
  const taken = sites.some(
    (s) => s.status === 'published' && s.subdomain === subdomain && s.id !== excludeId
  );
  if (taken) {
    return { subdomain, valid: true, available: false, reason: 'ইতিমধ্যে ব্যবহৃত হচ্ছে' };
  }
  return { subdomain, valid: true, available: true };
}

function toSummary(site: SiteDraft): SiteSummary {
  return {
    id: site.id,
    title: site.title || 'Untitled Site',
    subdomain: site.subdomain,
    category: site.category,
    method: site.method,
    status: site.status,
    updatedAt: site.updatedAt,
    publishedAt: site.publishedAt,
    livePath: site.status === 'published' && site.subdomain ? `/s/${site.subdomain}/` : undefined,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  // Check subdomain availability
  app.get('/api/check-subdomain', (req, res) => {
    const raw = String(req.query.subdomain || '');
    const excludeId = req.query.excludeId ? String(req.query.excludeId) : undefined;
    const sites = ensureStore();
    const result = validateSubdomain(raw, sites, excludeId);
    res.json(result);
  });

  // List all saved drafts & published sites
  app.get('/api/sites', (_req, res) => {
    const sites = ensureStore();
    const sorted = [...sites].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    res.json({ sites: sorted.map(toSummary) });
  });

  // Fetch full site draft by ID
  app.get('/api/sites/:id', (req, res) => {
    const sites = ensureStore();
    const site = sites.find((s) => s.id === req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found' });
      return;
    }
    res.json({ site });
  });

  // Save draft
  app.post('/api/sites/draft', (req, res) => {
    const incoming = req.body as SiteDraft;
    if (!incoming || !incoming.id) {
      res.status(400).json({ error: 'Invalid site payload' });
      return;
    }
    const sites = ensureStore();
    const now = new Date().toISOString();
    const idx = sites.findIndex((s) => s.id === incoming.id);
    const existing = idx >= 0 ? sites[idx] : undefined;

    const saved: SiteDraft = {
      ...incoming,
      subdomain: (incoming.subdomain || '').trim().toLowerCase(),
      status: existing?.status === 'published' ? 'published' : 'draft',
      updatedAt: now,
      publishedAt: existing?.publishedAt,
    };

    if (idx >= 0) {
      sites[idx] = saved;
    } else {
      sites.unshift(saved);
    }
    saveStore(sites);
    res.json({ site: saved, summary: toSummary(saved) });
  });

  // Publish site to .rachib.com
  app.post('/api/sites/publish', (req, res) => {
    const incoming = req.body as SiteDraft;
    if (!incoming || !incoming.id) {
      res.status(400).json({ error: 'Invalid site payload' });
      return;
    }
    if (!incoming.title?.trim()) {
      res.status(400).json({ error: 'ওয়েবসাইটের নাম (Site Title) আবশ্যক।' });
      return;
    }
    if (!incoming.acceptedTerms) {
      res.status(400).json({ error: 'পাবলিশ করার আগে শর্তাবলি (Terms of Service) মেনে নিন।' });
      return;
    }

    const sites = ensureStore();
    const subCheck = validateSubdomain(incoming.subdomain || '', sites, incoming.id);
    if (!subCheck.valid || !subCheck.available) {
      res.status(400).json({ error: subCheck.reason || 'সাবডোমেইনটি গ্রহণযোগ্য নয়।' });
      return;
    }

    if (incoming.method === 'single-html' && !incoming.singleHtml?.trim()) {
      res.status(400).json({ error: 'একটি HTML ফাইল আপলোড করুন অথবা HTML কোড লিখুন।' });
      return;
    }
    if (incoming.method === 'multi-file' && (!incoming.projectFiles || incoming.projectFiles.length === 0)) {
      res.status(400).json({ error: 'প্রজেক্ট ফাইল বা .zip আর্কাইভ আপলোড করুন।' });
      return;
    }
    if (incoming.method === 'visual-builder' && (!incoming.builderBlocks || incoming.builderBlocks.length === 0)) {
      res.status(400).json({ error: 'ভিজ্যুয়াল বিল্ডারে অন্তত একটি সেকশন যোগ করুন।' });
      return;
    }

    const now = new Date().toISOString();
    const published: SiteDraft = {
      ...incoming,
      subdomain: subCheck.subdomain,
      status: 'published',
      updatedAt: now,
      publishedAt: now,
    };

    const idx = sites.findIndex((s) => s.id === published.id);
    if (idx >= 0) {
      sites[idx] = published;
    } else {
      sites.unshift(published);
    }
    saveStore(sites);

    res.json({
      site: published,
      summary: toSummary(published),
      livePath: `/s/${published.subdomain}/`,
      displayUrl: `https://${published.subdomain}.rachib.com`,
    });
  });

  // Delete site
  app.delete('/api/sites/:id', (req, res) => {
    const sites = ensureStore();
    const next = sites.filter((s) => s.id !== req.params.id);
    if (next.length === sites.length) {
      res.status(404).json({ error: 'Site not found' });
      return;
    }
    saveStore(next);
    res.json({ deleted: true });
  });

  // Serve published sites at /s/:subdomain and /s/:subdomain/*
  app.get(['/s/:subdomain', '/s/:subdomain/*'], (req, res) => {
    const subdomain = String(req.params.subdomain || '').toLowerCase();
    const sites = ensureStore();
    const site = sites.find((s) => s.status === 'published' && s.subdomain === subdomain);

    if (!site) {
      res
        .status(404)
        .type('html')
        .send(
          `<!DOCTYPE html><html lang="bn"><head><meta charset="UTF-8"><title>Site Not Found</title></head><body style="font-family:system-ui,sans-serif;padding:56px 24px;text-align:center;color:#0f172a;background:#f8fafc;"><h1>404 — ${subdomain}.rachib.com পাওয়া যায়নি</h1><p style="color:#475569;">এই সাবডোমেইনে এখনো কোনো ওয়েবসাইট পাবলিশ করা হয়নি।</p><p><a href="/" style="color:#0f766e;">Rachib Web Builder-এ ফিরে যান</a></p></body></html>`
        );
      return;
    }

    // Ensure trailing slash on root /s/:subdomain so relative paths resolve properly
    if (req.path === `/s/${subdomain}`) {
      res.redirect(301, `/s/${subdomain}/`);
      return;
    }

    if (site.method === 'single-html') {
      res.type('html').send(injectSeoIntoHtml(site.singleHtml, site));
      return;
    }

    if (site.method === 'visual-builder') {
      res.type('html').send(compileVisualBuilderHtml(site));
      return;
    }

    // Method 2: Multi-file project serving
    const wildcard = req.params[0] || '';
    const requestedPath = wildcard.replace(/^\/+/, '') || site.entryFile || 'index.html';
    const file =
      site.projectFiles.find((f) => f.path.replace(/^\/+/, '') === requestedPath) ||
      (requestedPath === '' ? site.projectFiles.find((f) => f.path.toLowerCase().endsWith('.html')) : undefined);

    if (!file) {
      res.status(404).send(`File not found: ${requestedPath}`);
      return;
    }

    res.type(file.mimeType || 'application/octet-stream');
    if (file.isBase64) {
      res.send(Buffer.from(file.content, 'base64'));
      return;
    }
    if (file.mimeType.includes('text/html') || file.path.toLowerCase().endsWith('.html')) {
      res.send(injectSeoIntoHtml(file.content, site));
      return;
    }
    res.send(file.content);
  });

  // Support direct *.rachib.com Host-header subdomain routing in production
  app.use((req, res, next) => {
    const host = (req.hostname || '').toLowerCase();
    if (
      host.endsWith('.rachib.com') &&
      host !== 'www.rachib.com' &&
      !req.path.startsWith('/api/') &&
      !req.path.startsWith('/src/assets/')
    ) {
      const subdomain = host.slice(0, -'.rachib.com'.length);
      const sites = ensureStore();
      const site = sites.find((s) => s.status === 'published' && s.subdomain === subdomain);
      if (!site) {
        res
          .status(404)
          .type('html')
          .send(
            `<!DOCTYPE html><html lang="bn"><head><meta charset="UTF-8"><title>Site Not Found</title></head><body style="font-family:system-ui,sans-serif;padding:56px 24px;text-align:center;color:#0f172a;background:#f8fafc;"><h1>404 — ${subdomain}.rachib.com পাওয়া যায়নি</h1><p style="color:#475569;">এই সাবডোমেইনে এখনো কোনো ওয়েবসাইট পাবলিশ করা হয়নি।</p></body></html>`
          );
        return;
      }
      if (site.method === 'single-html') {
        res.type('html').send(injectSeoIntoHtml(site.singleHtml, site));
        return;
      }
      if (site.method === 'visual-builder') {
        res.type('html').send(compileVisualBuilderHtml(site));
        return;
      }
      const requestedPath = req.path.replace(/^\/+/, '') || site.entryFile || 'index.html';
      const file =
        site.projectFiles.find((f) => f.path.replace(/^\/+/, '') === requestedPath) ||
        (requestedPath === '' ? site.projectFiles.find((f) => f.path.toLowerCase().endsWith('.html')) : undefined);
      if (!file) {
        res.status(404).send(`File not found: ${requestedPath}`);
        return;
      }
      res.type(file.mimeType || 'application/octet-stream');
      if (file.isBase64) {
        res.send(Buffer.from(file.content, 'base64'));
        return;
      }
      if (file.mimeType.includes('text/html') || file.path.toLowerCase().endsWith('.html')) {
        res.send(injectSeoIntoHtml(file.content, site));
        return;
      }
      res.send(file.content);
      return;
    }
    next();
  });

  const isProd =
    process.env.NODE_ENV === 'production' ||
    Boolean(process.env.RENDER) ||
    Boolean(process.env.RAILWAY_ENVIRONMENT) ||
    Boolean(process.env.RAILWAY_PUBLIC_DOMAIN);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Rachib Web Builder running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

import React, { useRef, useState } from 'react';
import JSZip from 'jszip';
import { FileCode2, FolderUp, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { ProjectFile } from '../types/builder';

interface MethodMultiFileProps {
  files: ProjectFile[];
  entryFile: string;
  onFilesChange: (files: ProjectFile[], suggestedEntry?: string) => void;
  onEntryChange: (entry: string) => void;
}

const TEXT_EXTENSIONS = new Set([
  'html',
  'htm',
  'css',
  'js',
  'mjs',
  'json',
  'svg',
  'txt',
  'xml',
]);

const MIME_MAP: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  htm: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'application/javascript; charset=utf-8',
  mjs: 'application/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  ico: 'image/x-icon',
};

function getExt(path: string): string {
  const parts = path.toLowerCase().split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function stripCommonRootFolder(paths: string[]): string {
  if (paths.length === 0) return '';
  const firstParts = paths[0].split('/');
  if (firstParts.length < 2) return '';
  const candidate = firstParts[0] + '/';
  if (paths.every((p) => p.startsWith(candidate))) {
    return candidate;
  }
  return '';
}

export const MethodMultiFile: React.FC<MethodMultiFileProps> = ({
  files,
  entryFile,
  onFilesChange,
  onEntryChange,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processUpload = async (fileList: FileList) => {
    setError(null);
    setLoading(true);
    try {
      const nextFiles: ProjectFile[] = [...files];
      const byPath = new Map(nextFiles.map((f) => [f.path, f]));

      for (const file of Array.from(fileList)) {
        const ext = getExt(file.name);

        if (ext === 'zip') {
          const zip = await JSZip.loadAsync(file);
          const rawEntries = Object.values(zip.files).filter(
            (entry) => !entry.dir && !entry.name.startsWith('__MACOSX/') && !entry.name.endsWith('.DS_Store')
          );
          const commonPrefix = stripCommonRootFolder(rawEntries.map((e) => e.name));

          for (const entry of rawEntries) {
            const cleanPath = entry.name.slice(commonPrefix.length).replace(/^\/+/, '');
            const entryExt = getExt(cleanPath);
            if (!MIME_MAP[entryExt]) continue;

            const isText = TEXT_EXTENSIONS.has(entryExt);
            const mimeType = MIME_MAP[entryExt] || 'application/octet-stream';
            if (isText) {
              const content = await entry.async('string');
              byPath.set(cleanPath, {
                path: cleanPath,
                content,
                mimeType,
                size: new Blob([content]).size,
                isBase64: false,
              });
            } else {
              const buf = await entry.async('arraybuffer');
              byPath.set(cleanPath, {
                path: cleanPath,
                content: arrayBufferToBase64(buf),
                mimeType,
                size: buf.byteLength,
                isBase64: true,
              });
            }
          }
          continue;
        }

        if (!MIME_MAP[ext]) {
          setError(`অসমর্থিত ফরম্যাট বাদ দেওয়া হয়েছে: ${file.name}`);
          continue;
        }

        const relPath = (file.webkitRelativePath || file.name).replace(/^\/+/, '');
        const isText = TEXT_EXTENSIONS.has(ext);
        const mimeType = MIME_MAP[ext] || 'application/octet-stream';

        if (isText) {
          const content = await file.text();
          byPath.set(relPath, {
            path: relPath,
            content,
            mimeType,
            size: file.size,
            isBase64: false,
          });
        } else {
          const buf = await file.arrayBuffer();
          byPath.set(relPath, {
            path: relPath,
            content: arrayBufferToBase64(buf),
            mimeType,
            size: file.size,
            isBase64: true,
          });
        }
      }

      const merged = Array.from(byPath.values()).sort((a, b) => a.path.localeCompare(b.path));
      const hasIndex = merged.some((f) => f.path === 'index.html');
      const firstHtml = merged.find((f) => f.path.toLowerCase().endsWith('.html'))?.path;
      onFilesChange(merged, hasIndex ? 'index.html' : firstHtml || entryFile);
    } catch {
      setError('ফাইল বা .zip আর্কাইভ প্রসেস করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const loadSampleMultiSite = () => {
    const sampleFiles: ProjectFile[] = [
      {
        path: 'index.html',
        mimeType: 'text/html; charset=utf-8',
        size: 640,
        content: `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Multi-Page Demo</title>
  <link rel="stylesheet" href="./style.css" />
</head>
<body>
  <main class="wrap">
    <nav class="nav">
      <a href="./index.html">হোম</a>
      <a href="./about.html">আমাদের সম্পর্কে</a>
    </nav>
    <h1>মাল্টি-ফাইল প্রজেক্ট ডেমো</h1>
    <p id="greeting">এই পেজটি আলাদা HTML, CSS এবং JS ফাইল দিয়ে তৈরি।</p>
    <button id="actionBtn" type="button">JS টেস্ট করুন</button>
  </main>
  <script src="./app.js"></script>
</body>
</html>`,
      },
      {
        path: 'about.html',
        mimeType: 'text/html; charset=utf-8',
        size: 420,
        content: `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <title>আমাদের সম্পর্কে</title>
  <link rel="stylesheet" href="./style.css" />
</head>
<body>
  <main class="wrap">
    <nav class="nav">
      <a href="./index.html">হোম</a>
      <a href="./about.html">আমাদের সম্পর্কে</a>
    </nav>
    <h1>আমাদের সম্পর্কে</h1>
    <p>সব রিলেটিভ লিংক যেমন ./style.css এবং ./about.html সঠিকভাবে কাজ করছে।</p>
  </main>
</body>
</html>`,
      },
      {
        path: 'style.css',
        mimeType: 'text/css; charset=utf-8',
        size: 380,
        content: `body { font-family: system-ui, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 40px 20px; }
.wrap { max-width: 680px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 32px; }
.nav { display: flex; gap: 16px; margin-bottom: 24px; border-bottom: 1px solid #e2e8f0; padding-bottom: 12px; }
.nav a { color: #0f766e; text-decoration: none; font-weight: 600; }
button { background: #0f766e; color: #fff; border: 0; padding: 10px 18px; border-radius: 8px; cursor: pointer; font-weight: 600; }`,
      },
      {
        path: 'app.js',
        mimeType: 'application/javascript; charset=utf-8',
        size: 180,
        content: `document.getElementById('actionBtn')?.addEventListener('click', () => {
  const el = document.getElementById('greeting');
  if (el) el.textContent = 'app.js সফলভাবে লোড ও রান হয়েছে!';
});`,
      },
    ];
    onFilesChange(sampleFiles, 'index.html');
  };

  const htmlCandidates = files.filter((f) => f.path.toLowerCase().endsWith('.html') || f.path.toLowerCase().endsWith('.htm'));

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <label className="block text-sm font-semibold text-slate-900">
            প্রজেক্ট ফাইল বা .ZIP আপলোড করুন
          </label>
          <button
            type="button"
            onClick={loadSampleMultiSite}
            className="text-xs font-medium text-teal-700 hover:text-teal-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            নমুনা মাল্টি-পেজ প্রজেক্ট লোড করুন
          </button>
        </div>

        <div className="border border-dashed border-slate-300 bg-slate-50/70 rounded-xl p-6 text-center">
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".html,.htm,.css,.js,.png,.jpg,.jpeg,.webp,.svg,.json,.zip"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) void processUpload(e.target.files);
              e.target.value = '';
            }}
          />

          <div className="mx-auto w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 mb-3">
            <FolderUp className="w-5 h-5" />
          </div>

          <p className="text-sm text-slate-700 mb-3">
            একাধিক ফাইল বা সম্পূর্ণ ওয়েবসাইটের <code className="font-mono text-xs bg-slate-200/70 px-1.5 py-0.5 rounded">.zip</code> আর্কাইভ সিলেক্ট করুন
          </p>

          <button
            type="button"
            disabled={loading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            {loading ? 'প্রসেস হচ্ছে...' : 'Select Files or .ZIP Archive'}
          </button>

          <p className="mt-3 text-xs text-slate-500">
            সাপোর্টেড ফরম্যাট: <span className="font-mono">.html, .css, .js, .png, .jpg, .jpeg, .webp, .svg, .json, .zip</span>
          </p>
        </div>

        {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
      </div>

      {files.length > 0 && (
        <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200">
            <span className="text-xs font-semibold text-slate-700 tabular-nums">
              আপলোডকৃত ফাইলসমূহ ({files.length}টি)
            </span>
            <button
              type="button"
              onClick={() => onFilesChange([], 'index.html')}
              className="text-xs font-medium text-rose-700 hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              সব ফাইল মুছুন
            </button>
          </div>
          <ul className="divide-y divide-slate-100 max-h-56 overflow-y-auto">
            {files.map((file) => {
              const isImg = file.mimeType.startsWith('image/');
              return (
                <li
                  key={file.path}
                  className="flex items-center justify-between gap-3 px-4 py-2 text-xs hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isImg ? (
                      <ImageIcon className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <FileCode2 className="w-4 h-4 text-teal-700 shrink-0" />
                    )}
                    <span className="font-mono text-slate-800 truncate">{file.path}</span>
                    {file.path === entryFile && (
                      <span className="text-[11px] font-medium text-teal-700 shrink-0">
                        · Entry
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-slate-500 tabular-nums">
                      {formatSize(file.size)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onFilesChange(files.filter((f) => f.path !== file.path))
                      }
                      aria-label={`Remove ${file.path}`}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div>
        <label htmlFor="entry-file-input" className="block text-sm font-semibold text-slate-900 mb-1.5">
          মেইন এন্ট্রি ফাইল (Entry File)
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            id="entry-file-input"
            type="text"
            value={entryFile}
            onChange={(e) => onEntryChange(e.target.value)}
            placeholder="index.html"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
          />
          {htmlCandidates.length > 0 && (
            <select
              aria-label="HTML ফাইল থেকে বেছে নিন"
              value={htmlCandidates.some((f) => f.path === entryFile) ? entryFile : ''}
              onChange={(e) => e.target.value && onEntryChange(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="">আপলোড করা HTML বাছাই করুন...</option>
              {htmlCandidates.map((f) => (
                <option key={f.path} value={f.path}>
                  {f.path}
                </option>
              ))}
            </select>
          )}
        </div>
        <p className="mt-2.5 text-xs text-slate-500 leading-relaxed">
          নির্দেশনা: <code className="font-mono">.zip</code> ফাইল আপলোড করলে রুট ফোল্ডারে{' '}
          <code className="font-mono">index.html</code> রাখুন এবং সব লিংক/ইমেজের জন্য রিলেটিভ পাথ (যেমন{' '}
          <code className="font-mono">./style.css</code>, <code className="font-mono">images/logo.png</code>) ব্যবহার করুন।
        </p>
      </div>
    </div>
  );
};

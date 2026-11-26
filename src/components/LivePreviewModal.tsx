import React, { useMemo, useState } from 'react';
import { Code2, Download, Lock, Monitor, Smartphone, Tablet, X } from 'lucide-react';
import { SiteDraft } from '../types/builder';
import { buildPreviewHtml } from '../utils/htmlCompiler';

interface LivePreviewModalProps {
  site: SiteDraft;
  onClose: () => void;
}

export const LivePreviewModal: React.FC<LivePreviewModalProps> = ({ site, onClose }) => {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showCode, setShowCode] = useState(false);

  const htmlPages = useMemo(() => {
    if (site.method !== 'multi-file') return [];
    return site.projectFiles.filter(
      (f) => f.path.toLowerCase().endsWith('.html') || f.path.toLowerCase().endsWith('.htm')
    );
  }, [site.method, site.projectFiles]);

  const [activeEntry, setActiveEntry] = useState<string>(site.entryFile || 'index.html');

  const compiledHtml = useMemo(
    () => buildPreviewHtml(site, activeEntry),
    [site, activeEntry]
  );

  const handleDownloadHtml = () => {
    const blob = new Blob([compiledHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${site.subdomain || 'rachib-site'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const displayDomain = `https://${site.subdomain || 'your-site'}.rachib.com`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden shadow-xl">
        {/* Browser Chrome Header */}
        <div className="border-b border-slate-200 px-4 py-3 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-700 min-w-0 max-w-md w-full">
              <Lock className="w-3.5 h-3.5 text-teal-700 shrink-0" />
              <span className="truncate">{displayDomain}</span>
            </div>

            {site.method === 'multi-file' && htmlPages.length > 1 && (
              <select
                aria-label="Preview HTML page"
                value={activeEntry}
                onChange={(e) => setActiveEntry(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-700"
              >
                {htmlPages.map((p) => (
                  <option key={p.path} value={p.path}>
                    /{p.path}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center p-0.5 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                aria-label="Desktop view"
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewport === 'desktop' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('tablet')}
                aria-label="Tablet view"
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewport === 'tablet' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                aria-label="Mobile view"
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewport === 'mobile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowCode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                showCode
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              {showCode ? 'প্রিভিউ দেখুন' : 'HTML কোড'}
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              ডাউনলোড
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Viewport Body */}
        <div className="flex-1 bg-slate-100 p-4 overflow-auto flex justify-center">
          {showCode ? (
            <pre className="w-full h-full bg-slate-950 text-slate-100 rounded-xl p-5 text-xs font-mono overflow-auto leading-relaxed">
              <code>{compiledHtml}</code>
            </pre>
          ) : (
            <div
              className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm transition-all duration-200 h-full"
              style={{
                width:
                  viewport === 'desktop'
                    ? '100%'
                    : viewport === 'tablet'
                    ? '768px'
                    : '390px',
                maxWidth: '100%',
              }}
            >
              <iframe
                title="Live Website Preview"
                srcDoc={compiledHtml}
                className="w-full h-full border-0 bg-white"
                sandbox="allow-scripts allow-same-origin"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

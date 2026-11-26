import React, { useRef, useState } from 'react';
import { Code2, FileUp, Sparkles, Trash2, Upload } from 'lucide-react';
import { SAMPLE_SINGLE_HTML } from '../data/templates';

interface MethodSingleHtmlProps {
  html: string;
  filename: string;
  subdomain: string;
  onChange: (html: string, filename: string) => void;
}

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const MethodSingleHtml: React.FC<MethodSingleHtmlProps> = ({
  html,
  filename,
  subdomain,
  onChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setError(null);
    if (!file.name.toLowerCase().endsWith('.html') && !file.name.toLowerCase().endsWith('.htm')) {
      setError('শুধুমাত্র .html অথবা .htm ফাইল আপলোড করুন।');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('ফাইলের সাইজ সর্বোচ্চ ১০ MB-এর মধ্যে হতে হবে।');
      return;
    }
    const text = await file.text();
    onChange(text, file.name);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const displayUrl = `https://${subdomain || 'your-site'}.rachib.com`;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <label className="block text-sm font-semibold text-slate-900">
            Single .html ফাইল আপলোড করুন <span className="text-slate-500 font-normal">(সর্বোচ্চ সাইজ: ১০ MB)</span>
          </label>
          <button
            type="button"
            onClick={() => onChange(SAMPLE_SINGLE_HTML, 'portfolio-demo.html')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            নমুনা HTML লোড করুন
          </button>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`border border-dashed rounded-xl p-6 text-center transition-colors ${
            dragActive
              ? 'border-teal-600 bg-teal-50/60'
              : 'border-slate-300 bg-slate-50/70 hover:border-slate-400'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".html,.htm,text/html"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
              e.target.value = '';
            }}
          />

          <div className="mx-auto w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 mb-3">
            <FileUp className="w-5 h-5" />
          </div>

          {filename ? (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-900">
                নির্বাচিত ফাইল: <span className="font-mono text-teal-700">{filename}</span>
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                কোড সাইজ: {formatBytes(new Blob([html]).size)}
              </p>
              <div className="flex items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" />
                  অন্য .html ফাইল বেছে নিন
                </button>
                <button
                  type="button"
                  onClick={() => onChange('', '')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-rose-700 hover:bg-rose-50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  মুছুন
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="text-sm text-slate-700">
                আপনার <code className="font-mono text-xs bg-slate-200/70 px-1.5 py-0.5 rounded">.html</code> ফাইল এখানে ড্র্যাগ করে ছাড়ুন অথবা ব্রাউজ করুন
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                Choose .html File
              </button>
            </div>
          )}
        </div>

        {error && (
          <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>
        )}

        <p className="mt-2.5 text-xs text-slate-500 leading-relaxed">
          ফাইলটির নাম যাই হোক না কেন (যেমন <code className="font-mono">index.html</code> বা{' '}
          <code className="font-mono">resume.html</code>), Rachib Web Builder এটিকে আপনার সাইটের প্রধান পেজ হিসেবে{' '}
          <span className="font-mono text-slate-700">{displayUrl}</span> ঠিকানায় লাইভ করবে।
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="single-html-editor" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
            <Code2 className="w-4 h-4 text-slate-500" />
            অথবা সরাসরি HTML কোড লিখুন / পেস্ট করুন <span className="text-slate-500 font-normal">(Optional)</span>
          </label>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {html.length.toLocaleString()} chars
          </span>
        </div>
        <textarea
          id="single-html-editor"
          value={html}
          onChange={(e) => onChange(e.target.value, filename || 'index.html')}
          rows={11}
          spellCheck={false}
          placeholder="<!DOCTYPE html>&#10;<html lang=&quot;bn&quot;>&#10;<head>&#10;  <meta charset=&quot;UTF-8&quot;>&#10;  <title>My Website</title>&#10;</head>&#10;<body>&#10;  <h1>স্বাগতম!</h1>&#10;</body>&#10;</html>"
          className="w-full rounded-xl border border-slate-300 bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed p-4 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
        />
      </div>
    </div>
  );
};

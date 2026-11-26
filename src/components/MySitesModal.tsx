import React, { useMemo, useState } from 'react';
import { Edit3, ExternalLink, Globe, Search, Trash2, X } from 'lucide-react';
import { SiteSummary } from '../types/builder';

interface MySitesModalProps {
  sites: SiteSummary[];
  loading: boolean;
  onLoadSite: (id: string) => void;
  onDeleteSite: (id: string) => void;
  onClose: () => void;
}

const METHOD_LABELS: Record<SiteSummary['method'], string> = {
  'single-html': 'Single HTML',
  'multi-file': 'Multi-File / ZIP',
  'visual-builder': 'Visual Builder',
};

export const MySitesModal: React.FC<MySitesModalProps> = ({
  sites,
  loading,
  onLoadSite,
  onDeleteSite,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sites.filter((s) => {
      if (filter !== 'all' && s.status !== filter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.subdomain.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
    });
  }, [sites, query, filter]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">আমার ওয়েবসাইটসমূহ (My Sites)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              সংরক্ষিত ড্রাফট এবং .rachib.com-এ প্রকাশিত লাইভ ওয়েবসাইট পরিচালনা করুন
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close my sites"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="px-6 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="সাইটের নাম বা সাবডোমেইন খুঁজুন..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {([
              { id: 'all', label: 'সবগুলো' },
              { id: 'published', label: 'Published' },
              { id: 'draft', label: 'Drafts' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-8 space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Globe className="w-8 h-8 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-900">কোনো ওয়েবসাইট পাওয়া যায়নি</p>
              <p className="text-xs text-slate-500 mt-1">
                ফর্ম পূরণ করে Save Draft অথবা Publish বাটনে ক্লিক করলে এখানে দেখা যাবে।
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500 bg-slate-50/70">
                  <th className="py-2.5 px-6">ওয়েবসাইট ও সাবডোমেইন</th>
                  <th className="py-2.5 px-4">পদ্ধতি</th>
                  <th className="py-2.5 px-4">স্ট্যাটাস</th>
                  <th className="py-2.5 px-4">আপডেট</th>
                  <th className="py-2.5 px-6 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-6">
                      <div className="font-semibold text-slate-900">{item.title}</div>
                      <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                        {item.subdomain ? `${item.subdomain}.rachib.com` : 'সাবডোমেইন সেট করা হয়নি'} · {item.category}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{METHOD_LABELS[item.method]}</td>
                    <td className="py-3 px-4">
                      {item.status === 'published' ? (
                        <span className="font-medium text-teal-700">Live</span>
                      ) : (
                        <span className="font-medium text-amber-700">Draft</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-500 tabular-nums">
                      {new Date(item.updatedAt).toLocaleDateString('bn-BD')}
                    </td>
                    <td className="py-3 px-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onLoadSite(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          এডিট
                        </button>
                        {item.status === 'published' && item.livePath && (
                          <a
                            href={item.livePath}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-700 text-white hover:bg-teal-800 font-medium"
                          >
                            <ExternalLink className="w-3 h-3" />
                            ভিজিট
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteSite(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

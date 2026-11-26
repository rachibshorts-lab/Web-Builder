import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  ExternalLink,
  FileCode,
  FolderArchive,
  Globe,
  Image as ImageIcon,
  LayoutGrid,
  Lock,
  Rocket,
  Save,
  Trash2,
} from 'lucide-react';
import { LivePreviewModal } from './components/LivePreviewModal';
import { MethodMultiFile } from './components/MethodMultiFile';
import { MethodSingleHtml } from './components/MethodSingleHtml';
import { MethodVisualBuilder } from './components/MethodVisualBuilder';
import { MySitesModal } from './components/MySitesModal';
import { VisualBuilderModal } from './components/VisualBuilderModal';
import { SITE_CATEGORIES, createInitialDraft } from './data/templates';
import {
  BuildMethod,
  SiteCategory,
  SiteDraft,
  SiteSummary,
  SubdomainCheckResult,
} from './types/builder';

const LOCAL_DRAFT_KEY = 'rachib_builder_active_draft_v1';

export default function App() {
  const [site, setSite] = useState<SiteDraft>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_DRAFT_KEY);
      if (saved) {
        return { ...createInitialDraft(), ...JSON.parse(saved) };
      }
    } catch {
      // ignore invalid local cache
    }
    return createInitialDraft();
  });

  const [subdomainStatus, setSubdomainStatus] = useState<SubdomainCheckResult | null>(null);
  const [checkingSubdomain, setCheckingSubdomain] = useState(false);

  const [savedSites, setSavedSites] = useState<SiteSummary[]>([]);
  const [loadingSites, setLoadingSites] = useState(false);

  const [showPreview, setShowPreview] = useState(false);
  const [showVisualBuilder, setShowVisualBuilder] = useState(false);
  const [showMySites, setShowMySites] = useState(false);

  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    livePath?: string;
    displayUrl?: string;
  } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Persist active draft locally so work is never lost on refresh
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(site));
    } catch {
      // ignore storage quota errors on large zips
    }
  }, [site]);

  const fetchSites = useCallback(async () => {
    setLoadingSites(true);
    try {
      const res = await fetch('/api/sites');
      if (res.ok) {
        const data = await res.json();
        setSavedSites(data.sites || []);
      }
    } catch {
      // keep existing list
    } finally {
      setLoadingSites(false);
    }
  }, []);

  useEffect(() => {
    void fetchSites();
  }, [fetchSites]);

  // Debounced Subdomain Availability Check
  useEffect(() => {
    const clean = site.subdomain.trim().toLowerCase();
    if (!clean) {
      setSubdomainStatus(null);
      setCheckingSubdomain(false);
      return;
    }

    setCheckingSubdomain(true);
    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          subdomain: clean,
          excludeId: site.id,
        });
        const res = await fetch(`/api/check-subdomain?${params.toString()}`);
        if (res.ok) {
          const data: SubdomainCheckResult = await res.json();
          setSubdomainStatus(data);
        }
      } catch {
        setSubdomainStatus(null);
      } finally {
        setCheckingSubdomain(false);
      }
    }, 250);

    return () => window.clearTimeout(timer);
  }, [site.subdomain, site.id]);

  const updateSite = useCallback((patch: Partial<SiteDraft>) => {
    setSite((prev) => ({
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const handleSubdomainInput = (val: string) => {
    const normalized = val.toLowerCase().replace(/[^a-z0-9-]/g, '');
    updateSite({ subdomain: normalized });
  };

  const handleImageFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'favicon' | 'ogImage'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      if (field === 'favicon') {
        updateSite({ faviconDataUrl: reader.result, faviconFilename: file.name });
      } else {
        updateSite({ ogImageDataUrl: reader.result, ogImageFilename: file.name });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const hasContentReady = useMemo(() => {
    if (site.method === 'single-html') return site.singleHtml.trim().length > 0;
    if (site.method === 'multi-file') return site.projectFiles.length > 0;
    return site.builderBlocks.length > 0;
  }, [site.method, site.singleHtml, site.projectFiles.length, site.builderBlocks.length]);

  const readiness = useMemo(() => {
    const titleOk = site.title.trim().length > 0;
    const subdomainOk = Boolean(
      site.subdomain.trim() && subdomainStatus?.valid && subdomainStatus?.available
    );
    const contentOk = hasContentReady;
    const termsOk = site.acceptedTerms;
    return {
      titleOk,
      subdomainOk,
      contentOk,
      termsOk,
      allReady: titleOk && subdomainOk && contentOk && termsOk,
    };
  }, [site.title, site.subdomain, subdomainStatus, hasContentReady, site.acceptedTerms]);

  const handleSaveDraft = async () => {
    setFeedback(null);
    setSavingDraft(true);
    try {
      const res = await fetch('/api/sites/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(site),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', message: data.error || 'ড্রাফট সেভ করা যায়নি।' });
        return;
      }
      setSite(data.site);
      await fetchSites();
      setFeedback({
        type: 'success',
        message: 'আপনার ওয়েবসাইট ড্রাফট সফলভাবে সংরক্ষিত হয়েছে।',
      });
    } catch {
      setFeedback({ type: 'error', message: 'সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।' });
    } finally {
      setSavingDraft(false);
    }
  };

  const handlePublish = async () => {
    setFeedback(null);
    if (!site.title.trim()) {
      setFeedback({ type: 'error', message: 'অনুগ্রহ করে ওয়েবসাইটের নাম (Site Title) দিন।' });
      return;
    }
    if (!site.subdomain.trim() || !subdomainStatus?.valid || !subdomainStatus?.available) {
      setFeedback({
        type: 'error',
        message:
          subdomainStatus?.reason ||
          'অনুগ্রহ করে একটি বৈধ ও Available .rachib.com সাবডোমেইন বেছে নিন।',
      });
      return;
    }
    if (!hasContentReady) {
      setFeedback({
        type: 'error',
        message: 'পাবলিশ করার আগে HTML ফাইল, প্রজেক্ট ফাইল বা ভিজ্যুয়াল বিল্ডারে কনটেন্ট যোগ করুন।',
      });
      return;
    }
    if (!site.acceptedTerms) {
      setFeedback({
        type: 'error',
        message: 'পাবলিশ করার আগে শর্তাবলি (Terms of Service) চেকবক্সে টিক দিন।',
      });
      return;
    }

    setPublishing(true);
    try {
      const res = await fetch('/api/sites/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(site),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', message: data.error || 'পাবলিশ ব্যর্থ হয়েছে।' });
        return;
      }
      setSite(data.site);
      await fetchSites();
      setFeedback({
        type: 'success',
        message: `অভিনন্দন! আপনার ওয়েবসাইট এখন ${data.displayUrl}-এ লাইভ রয়েছে।`,
        livePath: data.livePath,
        displayUrl: data.displayUrl,
      });
    } catch {
      setFeedback({ type: 'error', message: 'পাবলিশ করার সময় নেটওয়ার্ক ত্রুটি হয়েছে।' });
    } finally {
      setPublishing(false);
    }
  };

  const handleLoadSite = async (id: string) => {
    try {
      const res = await fetch(`/api/sites/${id}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.site) {
        setSite({ ...createInitialDraft(), ...data.site });
        setShowMySites(false);
        setFeedback({
          type: 'success',
          message: `"${data.site.title}" এডিট করার জন্য লোড করা হয়েছে।`,
        });
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteSite = async (id: string) => {
    try {
      const res = await fetch(`/api/sites/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchSites();
        if (site.id === id) {
          setSite(createInitialDraft());
        }
      }
    } catch {
      // ignore
    }
  };

  const handleStartNewSite = () => {
    setSite(createInitialDraft());
    setFeedback(null);
  };

  const copyLiveDomain = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // ignore
    }
  };

  const displayDomain = `https://${site.subdomain || 'your-site'}.rachib.com`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark (single text element) */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Rachib Web Builder
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={handleStartNewSite}
              className="hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Create Site
            </button>
            <button
              type="button"
              onClick={() => {
                updateSite({ method: 'visual-builder' });
                setShowVisualBuilder(true);
              }}
              className="hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Visual Builder
            </button>
            <button
              type="button"
              onClick={() => {
                void fetchSites();
                setShowMySites(true);
              }}
              className="hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              My Sites ({savedSites.length})
            </button>
            <a
              href="#seo-settings"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              SEO &amp; SSL
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
              Live Preview
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main id="top" className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Intro Header */}
        <div className="max-w-3xl mb-8">
          <h1
            className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-tight"
            style={{ textWrap: 'balance' }}
          >
            কয়েক ক্লিকেই আপনার ফ্রি ওয়েবসাইট তৈরি ও লাইভ করুন
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
            আপনার HTML ফাইল, Single-file HTML অথবা আমাদের ওয়েবসাইট বিল্ডার ব্যবহার করে কয়েক ক্লিকেই ফ্রি ওয়েবসাইট লাইভ করুন{' '}
            <span className="font-mono text-slate-900 font-medium">.rachib.com</span> সাবডোমেইনে।
          </p>
        </div>

        {/* Feedback Alert Banner */}
        {feedback && (
          <div
            role="status"
            className={`mb-6 rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              feedback.type === 'success'
                ? 'bg-teal-50/70 border-teal-200 text-teal-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}
          >
            <div className="flex items-start gap-3">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-sm font-semibold">{feedback.message}</p>
                {feedback.displayUrl && (
                  <p className="text-xs font-mono text-teal-800 mt-1">
                    Live Domain: {feedback.displayUrl} · Free SSL Active
                  </p>
                )}
              </div>
            </div>

            {feedback.livePath && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void copyLiveDomain(feedback.displayUrl || displayDomain)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-teal-300 bg-white text-xs font-medium text-teal-900 hover:bg-teal-50 cursor-pointer whitespace-nowrap"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedUrl ? 'কপি হয়েছে' : 'লিংক কপি'}
                </button>
                <a
                  href={feedback.livePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  লাইভ সাইট খুলুন
                </a>
              </div>
            )}
          </div>
        )}

        {/* 2-Column Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Section 1: Basic Site Details */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
              <div className="pb-4 mb-5 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-900">
                  ১. মৌলিক তথ্য (Basic Site Details)
                </h2>
              </div>

              <div className="space-y-5">
                {/* Site Title */}
                <div>
                  <label htmlFor="site-title" className="block text-sm font-semibold text-slate-900 mb-1.5">
                    ওয়েবসাইটের নাম (Site Title) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="site-title"
                    type="text"
                    required
                    value={site.title}
                    onChange={(e) => updateSite({ title: e.target.value })}
                    placeholder="যেমন: Rachib Portfolio / My Tech Hub"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
                  />
                </div>

                {/* Subdomain */}
                <div>
                  <label htmlFor="site-subdomain" className="block text-sm font-semibold text-slate-900 mb-1.5">
                    আপনার .rachib.com সাবডোমেইন বেছে নিন <span className="text-rose-600">*</span>
                  </label>
                  <div className="flex rounded-lg border border-slate-300 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-teal-600 focus-within:border-teal-600">
                    <input
                      id="site-subdomain"
                      type="text"
                      required
                      value={site.subdomain}
                      onChange={(e) => handleSubdomainInput(e.target.value)}
                      placeholder="your-site"
                      className="flex-1 min-w-0 px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                    <span className="px-3.5 py-2.5 bg-slate-50 border-l border-slate-200 text-sm font-mono text-slate-600 select-none shrink-0">
                      .rachib.com
                    </span>
                  </div>

                  {/* Live URL preview + Availability Status */}
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600">
                      লাইভ ইউআরএল প্রিভিউ:{' '}
                      <span className="font-mono font-medium text-slate-900">{displayDomain}</span>
                    </span>

                    {checkingSubdomain ? (
                      <span className="text-slate-500 font-medium">চেক করা হচ্ছে...</span>
                    ) : subdomainStatus ? (
                      subdomainStatus.valid && subdomainStatus.available ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-teal-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Available
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-rose-600">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Already Taken / Invalid {subdomainStatus.reason ? `· ${subdomainStatus.reason}` : ''}
                        </span>
                      )
                    ) : null}
                  </div>

                  <p className="mt-1.5 text-xs text-slate-500">
                    শুধু ছোট হাতের ইংরেজি অক্ষর (a-z), সংখ্যা (0-9) এবং হাইফেন (-) ব্যবহার করুন। শুরুর বা শেষে হাইফেন দেওয়া যাবে না।
                  </p>
                </div>

                {/* Category + Meta Description */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="site-category" className="block text-sm font-semibold text-slate-900 mb-1.5">
                      ক্যাটাগরি (Category)
                    </label>
                    <select
                      id="site-category"
                      value={site.category}
                      onChange={(e) => updateSite({ category: e.target.value as SiteCategory })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    >
                      {SITE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="site-meta" className="block text-sm font-semibold text-slate-900">
                        সংক্ষিপ্ত বিবরণ / Meta Description <span className="text-slate-500 font-normal">(Optional)</span>
                      </label>
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        {site.metaDescription.length}/160
                      </span>
                    </div>
                    <input
                      id="site-meta"
                      type="text"
                      maxLength={160}
                      value={site.metaDescription}
                      onChange={(e) => updateSite({ metaDescription: e.target.value })}
                      placeholder="আপনার ওয়েবসাইট সম্পর্কে সংক্ষেপে লিখুন (সর্বোচ্চ ১৬০ অক্ষর)"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Build / Upload Method */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
              <div className="pb-4 mb-5 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-900">
                  ২. ওয়েবসাইট তৈরির পদ্ধতি নির্বাচন করুন (Build / Upload Method)
                </h2>
                <p className="text-xs text-slate-500 mt-1">নিচের যেকোনো একটি অপশন সিলেক্ট করুন</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5" role="radiogroup" aria-label="Build method">
                {(
                  [
                    {
                      id: 'single-html',
                      title: 'Method 1: Single HTML File',
                      desc: 'একটিমাত্র .html ফাইল (যার ভেতরেই HTML, CSS ও JS থাকতে পারে) আপলোড বা পেস্ট করে লাইভ করুন।',
                      icon: FileCode,
                    },
                    {
                      id: 'multi-file',
                      title: 'Method 2: Multiple HTML / Project Files',
                      desc: 'একাধিক .html, .css, .js, ইমেজ বা .zip ফাইল আপলোড করে মাল্টি-পেজ সাইট তৈরি করুন।',
                      icon: FolderArchive,
                    },
                    {
                      id: 'visual-builder',
                      title: 'Method 3: Rachib Website Builder',
                      desc: 'কোডিং ছাড়াই রেডি টেমপ্লেট ও সেকশন/ব্লক বিল্ডার দিয়ে ওয়েবসাইট ডিজাইন ও পাবলিশ করুন।',
                      icon: LayoutGrid,
                    },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = site.method === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => updateSite({ method: opt.id as BuildMethod })}
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between ${
                        active
                          ? 'border-teal-700 bg-teal-50/50 ring-1 ring-teal-700'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <Icon className={`w-5 h-5 ${active ? 'text-teal-700' : 'text-slate-500'}`} />
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              active ? 'border-teal-700 bg-teal-700' : 'border-slate-300'
                            }`}
                          >
                            {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900">{opt.title}</h3>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Section 3: Method-Specific Form Fields */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
              <div className="pb-4 mb-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  ৩. নির্বাচিত পদ্ধতি অনুযায়ী ফর্ম ফিল্ডসমূহ
                </h2>
                <span className="text-xs font-medium text-teal-700">
                  {site.method === 'single-html'
                    ? 'Single HTML File'
                    : site.method === 'multi-file'
                    ? 'Multiple HTML / Project Files'
                    : 'Rachib Website Builder'}
                </span>
              </div>

              {site.method === 'single-html' && (
                <MethodSingleHtml
                  html={site.singleHtml}
                  filename={site.singleHtmlFilename}
                  subdomain={site.subdomain}
                  onChange={(html, filename) =>
                    updateSite({ singleHtml: html, singleHtmlFilename: filename })
                  }
                />
              )}

              {site.method === 'multi-file' && (
                <MethodMultiFile
                  files={site.projectFiles}
                  entryFile={site.entryFile}
                  onFilesChange={(files, suggestedEntry) =>
                    updateSite({
                      projectFiles: files,
                      ...(suggestedEntry ? { entryFile: suggestedEntry } : {}),
                    })
                  }
                  onEntryChange={(entryFile) => updateSite({ entryFile })}
                />
              )}

              {site.method === 'visual-builder' && (
                <MethodVisualBuilder
                  template={site.builderTemplate}
                  accentColor={site.accentColor}
                  themeMode={site.themeMode}
                  fontFamily={site.fontFamily}
                  blocks={site.builderBlocks}
                  onTemplateSelect={(
                    builderTemplate,
                    builderBlocks,
                    accentColor,
                    themeMode,
                    fontFamily
                  ) =>
                    updateSite({
                      builderTemplate,
                      builderBlocks,
                      accentColor,
                      themeMode,
                      fontFamily,
                    })
                  }
                  onAccentChange={(accentColor) => updateSite({ accentColor })}
                  onThemeModeChange={(themeMode) => updateSite({ themeMode })}
                  onFontChange={(fontFamily) => updateSite({ fontFamily })}
                  onLaunchBuilder={() => setShowVisualBuilder(true)}
                />
              )}
            </section>

            {/* Section 4: SEO & Advanced Settings */}
            <section id="seo-settings" className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
              <div className="pb-4 mb-5 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-900">
                  ৪. SEO ও অ্যাডভান্সড সেটিংস <span className="text-slate-500 font-normal text-sm">(Optional)</span>
                </h2>
              </div>

              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Favicon */}
                  <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
                    <label className="block text-sm font-semibold text-slate-900 mb-1">
                      Favicon (Browser Tab Icon)
                    </label>
                    <p className="text-xs text-slate-500 mb-3">.png / .ico / .svg</p>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0">
                        {site.faviconDataUrl ? (
                          <img
                            src={site.faviconDataUrl}
                            alt="Favicon preview"
                            referrerPolicy="no-referrer"
                            className="w-6 h-6 object-contain"
                          />
                        ) : (
                          <Globe className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <input
                          type="file"
                          accept=".png,.ico,.svg,image/png,image/x-icon,image/svg+xml"
                          onChange={(e) => handleImageFile(e, 'favicon')}
                          className="block w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-medium file:bg-white file:text-slate-700 hover:file:bg-slate-50 cursor-pointer"
                        />
                        {site.faviconFilename && (
                          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                            <span className="truncate font-mono">{site.faviconFilename}</span>
                            <button
                              type="button"
                              onClick={() => updateSite({ faviconDataUrl: '', faviconFilename: '' })}
                              className="text-rose-600 hover:underline ml-2 cursor-pointer"
                            >
                              মুছুন
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* OG Image */}
                  <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
                    <label className="block text-sm font-semibold text-slate-900 mb-1">
                      Social Share Image (OG Image)
                    </label>
                    <p className="text-xs text-slate-500 mb-3">1200x630px recommended</p>

                    <div className="flex items-center gap-3">
                      <div className="w-16 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0">
                        {site.ogImageDataUrl ? (
                          <img
                            src={site.ogImageDataUrl}
                            alt="Social share preview"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => handleImageFile(e, 'ogImage')}
                          className="block w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-medium file:bg-white file:text-slate-700 hover:file:bg-slate-50 cursor-pointer"
                        />
                        {site.ogImageFilename && (
                          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                            <span className="truncate font-mono">{site.ogImageFilename}</span>
                            <button
                              type="button"
                              onClick={() => updateSite({ ogImageDataUrl: '', ogImageFilename: '' })}
                              className="text-rose-600 hover:underline ml-2 cursor-pointer"
                            >
                              মুছুন
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Custom <head> Snippet */}
                <div>
                  <label htmlFor="custom-head-snippet" className="block text-sm font-semibold text-slate-900 mb-1.5">
                    Custom &lt;head&gt; Snippet
                  </label>
                  <textarea
                    id="custom-head-snippet"
                    rows={3}
                    spellCheck={false}
                    value={site.customHeadSnippet}
                    onChange={(e) => updateSite({ customHeadSnippet: e.target.value })}
                    placeholder="<!-- Analytics, Search Console বা কাস্টম মেটা ট্যাগ -->"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                {/* SSL Status Row */}
                <div className="flex items-center gap-2.5 pt-2 text-xs font-medium text-slate-700">
                  <Lock className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>
                    SSL / HTTPS: <strong className="text-slate-900">Free SSL enabled automatically on *.rachib.com</strong>
                  </span>
                </div>
              </div>
            </section>

            {/* Section 5: Terms & Publish Actions */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
              <div className="pb-4 mb-5 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-900">
                  ৫. শর্তাবলি ও পাবলিশ অ্যাকশন
                </h2>
              </div>

              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={site.acceptedTerms}
                  onChange={(e) => updateSite({ acceptedTerms: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600 cursor-pointer"
                />
                <span className="text-sm text-slate-700 leading-relaxed">
                  আমি Rachib Web Builder-এর Terms of Service এবং Privacy &amp; Abuse Policy মেনে নিচ্ছি। আমি কোনো ফিশিং, ম্যালওয়্যার, স্প্যাম বা কপিরাইট লঙ্ঘনকারী কনটেন্ট পাবলিশ করব না।
                </span>
              </label>

              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={savingDraft}
                  onClick={() => void handleSaveDraft()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Save className="w-4 h-4 text-slate-600" />
                  {savingDraft ? 'সেভ হচ্ছে...' : 'Save Draft'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowPreview(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Eye className="w-4 h-4 text-slate-600" />
                  Live Preview
                </button>

                <button
                  type="button"
                  disabled={publishing}
                  onClick={() => void handlePublish()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0 sm:ml-auto"
                >
                  <Rocket className="w-4 h-4" />
                  {publishing ? 'পাবলিশ হচ্ছে...' : 'Publish to .rachib.com'}
                </button>
              </div>
            </section>
          </div>

          {/* Right Sticky Summary & Preview Column */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            {/* Subdomain & Readiness Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-500">লাইভ ডেস্টিনেশন</span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700">
                  <Lock className="w-3 h-3" />
                  Free SSL
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                <span className="text-xs font-mono text-slate-800 truncate">{displayDomain}</span>
                <button
                  type="button"
                  onClick={() => void copyLiveDomain(displayDomain)}
                  aria-label="Copy domain URL"
                  className="text-slate-500 hover:text-slate-900 cursor-pointer shrink-0"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5 text-teal-700" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="mt-5">
                <h3 className="text-xs font-semibold text-slate-700 mb-2.5">পাবলিশ চেকলিস্ট</h3>
                <ul className="space-y-2 text-xs">
                  {[
                    { ok: readiness.titleOk, label: 'ওয়েবসাইটের নাম দেওয়া হয়েছে' },
                    { ok: readiness.subdomainOk, label: 'সাবডোমেইন বৈধ ও Available' },
                    { ok: readiness.contentOk, label: 'HTML / প্রজেক্ট কনটেন্ট প্রস্তুত' },
                    { ok: readiness.termsOk, label: 'শর্তাবলি মেনে নেওয়া হয়েছে' },
                  ].map((item) => (
                    <li key={item.label} className="flex items-center gap-2">
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                          item.ok ? 'bg-teal-700 text-white' : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        <Check className="w-2.5 h-2.5" />
                      </span>
                      <span className={item.ok ? 'text-slate-900 font-medium' : 'text-slate-500'}>
                        {item.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    void fetchSites();
                    setShowMySites(true);
                  }}
                  className="font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
                >
                  My Sites ({savedSites.length}) দেখুন &rarr;
                </button>
                <button
                  type="button"
                  onClick={handleStartNewSite}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  রিসেট
                </button>
              </div>
            </div>

            {/* Browser Tab & OG Social Share Preview */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h3 className="text-xs font-semibold text-slate-700 mb-3">
                Browser Tab &amp; Social Share Preview
              </h3>

              {/* Mini Browser Tab */}
              <div className="bg-slate-100 rounded-t-lg px-2.5 pt-2 border border-b-0 border-slate-200">
                <div className="bg-white rounded-t-md px-3 py-1.5 max-w-[220px] flex items-center gap-2 border border-b-0 border-slate-200">
                  {site.faviconDataUrl ? (
                    <img
                      src={site.faviconDataUrl}
                      alt="Tab icon"
                      referrerPolicy="no-referrer"
                      className="w-3.5 h-3.5 object-contain shrink-0"
                    />
                  ) : (
                    <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                  <span className="text-[11px] font-medium text-slate-800 truncate">
                    {site.title || 'Your Website Title'}
                  </span>
                </div>
              </div>

              {/* OG Card */}
              <div className="border border-slate-200 rounded-b-lg overflow-hidden bg-white">
                <div className="aspect-[1200/630] bg-slate-100 border-b border-slate-200 flex items-center justify-center overflow-hidden">
                  {site.ogImageDataUrl ? (
                    <img
                      src={site.ogImageDataUrl}
                      alt="Social OG Preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center px-4">
                      <p className="text-xs font-mono text-slate-500">
                        {site.subdomain || 'your-site'}.rachib.com
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        OG Image (1200x630px)
                      </p>
                    </div>
                  )}
                </div>
                <div className="p-3.5">
                  <p className="text-[11px] font-mono text-slate-500 truncate">
                    {site.subdomain || 'your-site'}.rachib.com · {site.category}
                  </p>
                  <p className="text-sm font-bold text-slate-900 truncate mt-0.5">
                    {site.title || 'Rachib Portfolio / My Tech Hub'}
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                    {site.metaDescription || 'আপনার ওয়েবসাইটের সংক্ষিপ্ত বিবরণ এখানে প্রদর্শিত হবে।'}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>© 2026 Rachib Web Builder · Free Hosting on *.rachib.com</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                void fetchSites();
                setShowMySites(true);
              }}
              className="hover:text-slate-900 cursor-pointer"
            >
              My Sites
            </button>
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="hover:text-slate-900 cursor-pointer"
            >
              Live Preview
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {showVisualBuilder && (
        <VisualBuilderModal
          site={site}
          onUpdate={updateSite}
          onClose={() => setShowVisualBuilder(false)}
        />
      )}

      {showPreview && (
        <LivePreviewModal site={site} onClose={() => setShowPreview(false)} />
      )}

      {showMySites && (
        <MySitesModal
          sites={savedSites}
          loading={loadingSites}
          onLoadSite={(id) => void handleLoadSite(id)}
          onDeleteSite={(id) => void handleDeleteSite(id)}
          onClose={() => setShowMySites(false)}
        />
      )}
    </div>
  );
}

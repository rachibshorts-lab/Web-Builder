import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Monitor,
  Plus,
  Smartphone,
  Tablet,
  Trash2,
  X,
} from 'lucide-react';
import { BUILDER_FONTS } from '../data/templates';
import {
  BuilderBlock,
  BuilderBlockItem,
  BuilderBlockType,
  BuilderFont,
  SiteDraft,
  ThemeMode,
} from '../types/builder';
import { compileVisualBuilderHtml } from '../utils/htmlCompiler';

interface VisualBuilderModalProps {
  site: SiteDraft;
  onUpdate: (patch: Partial<SiteDraft>) => void;
  onClose: () => void;
}

const SECTION_CATALOG: { type: BuilderBlockType; label: string }[] = [
  { type: 'hero', label: 'Hero Banner' },
  { type: 'about', label: 'About / Bio' },
  { type: 'features', label: 'Features Grid' },
  { type: 'projects', label: 'Projects Showcase' },
  { type: 'links', label: 'Link-in-Bio Stack' },
  { type: 'testimonials', label: 'Testimonials' },
  { type: 'pricing', label: 'Pricing / Packages' },
  { type: 'contact', label: 'Contact CTA' },
  { type: 'footer', label: 'Footer' },
];

const BUILTIN_IMAGES = [
  { label: 'Studio Desk (Portfolio)', url: '/src/assets/images/template_portfolio_hero_1795706857261.jpg' },
  { label: 'Modern Office (Business)', url: '/src/assets/images/template_business_hero_1795706857855.jpg' },
  { label: 'Product Audio (Showcase)', url: '/src/assets/images/template_product_showcase_1795706858457.jpg' },
];

function createDefaultBlock(type: BuilderBlockType): BuilderBlock {
  const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  switch (type) {
    case 'hero':
      return {
        id,
        type,
        heading: 'নতুন হিরো শিরোনাম',
        subheading: 'সংক্ষিপ্ত পরিচিতি',
        body: 'আপনার ওয়েবসাইটের মূল বার্তা এখানে লিখুন।',
        ctaLabel: 'শুরু করুন',
        ctaUrl: '#contact',
        alignment: 'left',
      };
    case 'about':
      return {
        id,
        type,
        heading: 'আমাদের সম্পর্কে',
        body: 'আপনার কাজ, অভিজ্ঞতা এবং লক্ষ্য সম্পর্কে সংক্ষিপ্ত বিবরণ লিখুন।',
      };
    case 'features':
    case 'projects':
    case 'testimonials':
    case 'pricing':
    case 'links':
      return {
        id,
        type,
        heading:
          type === 'features'
            ? 'মূল বৈশিষ্ট্য'
            : type === 'projects'
            ? 'প্রজেক্টসমূহ'
            : type === 'testimonials'
            ? 'গ্রাহক মতামত'
            : type === 'pricing'
            ? 'মূল্য তালিকা'
            : 'গুরুত্বপূর্ণ লিংক',
        subheading: 'বিস্তারিত তথ্য',
        items: [
          {
            id: `item-${Date.now()}-1`,
            title: 'প্রথম আইটেম',
            subtitle: 'উপশিরোনাম',
            description: 'সংক্ষিপ্ত বর্ণনা এখানে যুক্ত করুন।',
            url: '#',
          },
          {
            id: `item-${Date.now()}-2`,
            title: 'দ্বিতীয় আইটেম',
            subtitle: 'উপশিরোনাম',
            description: 'সংক্ষিপ্ত বর্ণনা এখানে যুক্ত করুন।',
            url: '#',
          },
        ],
      };
    case 'contact':
      return {
        id,
        type,
        heading: 'যোগাযোগ করুন',
        body: 'যেকোনো প্রয়োজনে সরাসরি ইমেইল পাঠান।',
        ctaLabel: 'hello@rachib.com',
        ctaUrl: 'mailto:hello@rachib.com',
      };
    case 'footer':
      return {
        id,
        type,
        heading: 'My Website',
        body: '© 2026 All rights reserved.',
      };
  }
}

export const VisualBuilderModal: React.FC<VisualBuilderModalProps> = ({
  site,
  onUpdate,
  onClose,
}) => {
  const [selectedBlockId, setSelectedBlockId] = useState<string>(
    site.builderBlocks[0]?.id || ''
  );
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showAddMenu, setShowAddMenu] = useState(false);

  const selectedBlock =
    site.builderBlocks.find((b) => b.id === selectedBlockId) || site.builderBlocks[0];

  const compiledHtml = useMemo(() => compileVisualBuilderHtml(site), [site]);

  const updateBlocks = (nextBlocks: BuilderBlock[]) => {
    onUpdate({ builderBlocks: nextBlocks });
  };

  const updateSelectedBlock = (patch: Partial<BuilderBlock>) => {
    if (!selectedBlock) return;
    updateBlocks(
      site.builderBlocks.map((b) => (b.id === selectedBlock.id ? { ...b, ...patch } : b))
    );
  };

  const moveBlock = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= site.builderBlocks.length) return;
    const copy = [...site.builderBlocks];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    updateBlocks(copy);
  };

  const duplicateBlock = (index: number) => {
    const src = site.builderBlocks[index];
    const clone: BuilderBlock = {
      ...src,
      id: `blk-${Date.now()}`,
      items: src.items?.map((it, idx) => ({ ...it, id: `item-${Date.now()}-${idx}` })),
    };
    const copy = [...site.builderBlocks];
    copy.splice(index + 1, 0, clone);
    updateBlocks(copy);
    setSelectedBlockId(clone.id);
  };

  const deleteBlock = (id: string) => {
    const next = site.builderBlocks.filter((b) => b.id !== id);
    updateBlocks(next);
    if (selectedBlockId === id) {
      setSelectedBlockId(next[0]?.id || '');
    }
  };

  const addBlock = (type: BuilderBlockType) => {
    const nb = createDefaultBlock(type);
    updateBlocks([...site.builderBlocks, nb]);
    setSelectedBlockId(nb.id);
    setShowAddMenu(false);
  };

  const updateItem = (itemId: string, patch: Partial<BuilderBlockItem>) => {
    if (!selectedBlock?.items) return;
    updateSelectedBlock({
      items: selectedBlock.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
    });
  };

  const addItem = () => {
    if (!selectedBlock) return;
    const nextItems: BuilderBlockItem[] = [
      ...(selectedBlock.items || []),
      {
        id: `item-${Date.now()}`,
        title: 'নতুন আইটেম',
        subtitle: 'বিস্তারিত',
        description: 'বর্ণনা লিখুন।',
        url: '#',
      },
    ];
    updateSelectedBlock({ items: nextItems });
  };

  const removeItem = (itemId: string) => {
    if (!selectedBlock?.items) return;
    updateSelectedBlock({
      items: selectedBlock.items.filter((it) => it.id !== itemId),
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateSelectedBlock({ imageUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex flex-col">
      <div className="bg-white flex-1 flex flex-col overflow-hidden">
        {/* Studio Top Toolbar */}
        <header className="h-14 border-b border-slate-200 px-4 flex items-center justify-between gap-4 bg-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-sm font-bold text-slate-900 whitespace-nowrap">
              Rachib Visual Builder
            </span>
            <span className="hidden sm:inline text-xs text-slate-400">·</span>
            <span className="hidden sm:inline text-xs font-mono text-slate-500 truncate">
              {site.subdomain || 'your-site'}.rachib.com
            </span>
          </div>

          {/* Quick Theme Controls */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500">Accent</span>
              <input
                type="color"
                value={site.accentColor}
                onChange={(e) => onUpdate({ accentColor: e.target.value })}
                aria-label="Builder accent color"
                className="w-7 h-7 rounded border border-slate-300 cursor-pointer p-0.5"
              />
            </div>
            <div className="flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200">
              {(['light', 'dark', 'system'] as ThemeMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onUpdate({ themeMode: m })}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize cursor-pointer ${
                    site.themeMode === m ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <select
              aria-label="Builder font family"
              value={site.fontFamily}
              onChange={(e) => onUpdate({ fontFamily: e.target.value as BuilderFont })}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800"
            >
              {BUILDER_FONTS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          {/* Viewport Switch & Save */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                aria-label="Desktop preview"
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewport === 'desktop' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('tablet')}
                aria-label="Tablet preview"
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewport === 'tablet' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                aria-label="Mobile preview"
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewport === 'mobile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
              সেভ করে ফিরে যান
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close builder"
              className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* 3-Pane Studio Workspace */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Left: Section Outline */}
          <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50 flex flex-col overflow-hidden max-h-64 lg:max-h-none">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-white">
              <span className="text-xs font-semibold text-slate-700">
                পেজ সেকশনসমূহ ({site.builderBlocks.length})
              </span>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowAddMenu((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  সেকশন যোগ
                </button>
                {showAddMenu && (
                  <div className="absolute right-0 mt-1.5 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-20">
                    {SECTION_CATALOG.map((item) => (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => addBlock(item.type)}
                        className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <ul className="flex-1 overflow-y-auto p-2 space-y-1.5">
              {site.builderBlocks.map((block, index) => {
                const isSelected = selectedBlock?.id === block.id;
                return (
                  <li
                    key={block.id}
                    className={`rounded-lg border p-2.5 transition-colors ${
                      isSelected
                        ? 'bg-white border-teal-700 ring-1 ring-teal-700'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedBlockId(block.id)}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <span className="block text-[11px] font-mono uppercase text-teal-700">
                          {block.type}
                        </span>
                        <span className="block text-xs font-semibold text-slate-900 truncate">
                          {block.heading || '(শিরোনামহীন)'}
                        </span>
                      </button>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveBlock(index, -1)}
                          disabled={index === 0}
                          aria-label="Move up"
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(index, 1)}
                          disabled={index === site.builderBlocks.length - 1}
                          aria-label="Move down"
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateBlock(index)}
                          aria-label="Duplicate block"
                          className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteBlock(block.id)}
                          aria-label="Delete block"
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Center: Selected Block Inspector */}
          <section className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 bg-white overflow-y-auto p-4 space-y-4">
            {selectedBlock ? (
              <>
                <div className="pb-2 border-b border-slate-100">
                  <span className="text-[11px] font-mono uppercase text-teal-700">
                    Editing · {selectedBlock.type}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 mt-0.5">সেকশন প্রপার্টি</h3>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    শিরোনাম (Heading)
                  </label>
                  <input
                    type="text"
                    value={selectedBlock.heading}
                    onChange={(e) => updateSelectedBlock({ heading: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                {selectedBlock.type !== 'footer' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      উপ-শিরোনাম / কিকার (Subheading)
                    </label>
                    <input
                      type="text"
                      value={selectedBlock.subheading || ''}
                      onChange={(e) => updateSelectedBlock({ subheading: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                )}

                {(['hero', 'about', 'contact', 'footer'].includes(selectedBlock.type)) && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      বিবরণ (Body Text)
                    </label>
                    <textarea
                      rows={3}
                      value={selectedBlock.body || ''}
                      onChange={(e) => updateSelectedBlock({ body: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                )}

                {selectedBlock.type === 'hero' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        অ্যালাইনমেন্ট
                      </label>
                      <div className="inline-flex p-0.5 bg-slate-100 rounded-lg border border-slate-200">
                        {(['left', 'center'] as const).map((al) => (
                          <button
                            key={al}
                            type="button"
                            onClick={() => updateSelectedBlock({ alignment: al })}
                            className={`px-3 py-1 text-xs font-medium rounded-md capitalize cursor-pointer ${
                              (selectedBlock.alignment || 'left') === al
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600'
                            }`}
                          >
                            {al}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        হিরো ইমেজ (ঐচ্ছিক)
                      </label>
                      <select
                        value={
                          BUILTIN_IMAGES.some((i) => i.url === selectedBlock.imageUrl)
                            ? selectedBlock.imageUrl
                            : ''
                        }
                        onChange={(e) => updateSelectedBlock({ imageUrl: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 mb-2"
                      >
                        <option value="">ছবি ছাড়া / কাস্টম</option>
                        {BUILTIN_IMAGES.map((img) => (
                          <option key={img.url} value={img.url}>
                            {img.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="block w-full text-xs text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border file:border-slate-300 file:text-xs file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100"
                      />
                    </div>
                  </>
                )}

                {(['hero', 'contact'].includes(selectedBlock.type)) && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        বাটন টেক্সট
                      </label>
                      <input
                        type="text"
                        value={selectedBlock.ctaLabel || ''}
                        onChange={(e) => updateSelectedBlock({ ctaLabel: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        বাটন লিংক
                      </label>
                      <input
                        type="text"
                        value={selectedBlock.ctaUrl || ''}
                        onChange={(e) => updateSelectedBlock({ ctaUrl: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono text-slate-900"
                      />
                    </div>
                  </div>
                )}

                {(['features', 'projects', 'links', 'testimonials', 'pricing'].includes(
                  selectedBlock.type
                )) && (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800">
                        কার্ড / লিংক আইটেম ({selectedBlock.items?.length || 0})
                      </span>
                      <button
                        type="button"
                        onClick={addItem}
                        className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        আইটেম যোগ
                      </button>
                    </div>

                    <div className="space-y-3">
                      {(selectedBlock.items || []).map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-mono text-slate-500">
                              #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <input
                            type="text"
                            placeholder="Title"
                            value={item.title}
                            onChange={(e) => updateItem(item.id, { title: e.target.value })}
                            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                          />
                          <input
                            type="text"
                            placeholder="Subtitle / Price"
                            value={item.subtitle || ''}
                            onChange={(e) => updateItem(item.id, { subtitle: e.target.value })}
                            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                          />
                          {selectedBlock.type !== 'links' && (
                            <textarea
                              rows={2}
                              placeholder="Description"
                              value={item.description || ''}
                              onChange={(e) =>
                                updateItem(item.id, { description: e.target.value })
                              }
                              className="w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                            />
                          )}
                          {(selectedBlock.type === 'links' ||
                            selectedBlock.type === 'projects' ||
                            selectedBlock.type === 'pricing') && (
                            <input
                              type="text"
                              placeholder="Link URL"
                              value={item.url || ''}
                              onChange={(e) => updateItem(item.id, { url: e.target.value })}
                              className="w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-mono text-slate-900"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-slate-500">বাম পাশ থেকে একটি সেকশন নির্বাচন করুন বা নতুন সেকশন যোগ করুন।</p>
            )}
          </section>

          {/* Right: Live Interactive Canvas */}
          <div className="lg:col-span-6 bg-slate-100 p-4 flex items-start justify-center overflow-auto">
            <div
              className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden transition-all duration-200 h-full min-h-[520px] flex flex-col"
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
              <div className="h-8 bg-slate-50 border-b border-slate-200 px-3 flex items-center justify-between text-[11px] font-mono text-slate-500 shrink-0">
                <span>https://{site.subdomain || 'your-site'}.rachib.com</span>
                <span>{viewport}</span>
              </div>
              <iframe
                title="Rachib Visual Builder Live Canvas"
                srcDoc={compiledHtml}
                className="w-full flex-1 border-0 bg-white"
                sandbox="allow-scripts allow-same-origin"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Hammer, LayoutTemplate, Palette, Check } from 'lucide-react';
import {
  ACCENT_SWATCHES,
  BUILDER_FONTS,
  TEMPLATE_META,
  getTemplateBlocks,
} from '../data/templates';
import {
  BuilderBlock,
  BuilderFont,
  BuilderTemplateId,
  ThemeMode,
} from '../types/builder';

interface MethodVisualBuilderProps {
  template: BuilderTemplateId;
  accentColor: string;
  themeMode: ThemeMode;
  fontFamily: BuilderFont;
  blocks: BuilderBlock[];
  onTemplateSelect: (
    template: BuilderTemplateId,
    blocks: BuilderBlock[],
    accent: string,
    theme: ThemeMode,
    font: BuilderFont
  ) => void;
  onAccentChange: (color: string) => void;
  onThemeModeChange: (mode: ThemeMode) => void;
  onFontChange: (font: BuilderFont) => void;
  onLaunchBuilder: () => void;
}

const TEMPLATE_LIST: BuilderTemplateId[] = [
  'blank',
  'portfolio',
  'business',
  'link-in-bio',
  'event-product',
];

export const MethodVisualBuilder: React.FC<MethodVisualBuilderProps> = ({
  template,
  accentColor,
  themeMode,
  fontFamily,
  blocks,
  onTemplateSelect,
  onAccentChange,
  onThemeModeChange,
  onFontChange,
  onLaunchBuilder,
}) => {
  return (
    <div className="space-y-7">
      {/* Template Picker */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
            <LayoutTemplate className="w-4 h-4 text-slate-500" />
            একটি টেমপ্লেট নির্বাচন করুন
          </label>
          <span className="text-xs text-slate-500 tabular-nums">
            বর্তমানে {blocks.length}টি সেকশন সক্রিয়
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TEMPLATE_LIST.map((id) => {
            const meta = TEMPLATE_META[id];
            const active = template === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() =>
                  onTemplateSelect(
                    id,
                    getTemplateBlocks(id),
                    meta.recommendedAccent,
                    meta.recommendedTheme,
                    meta.recommendedFont
                  )
                }
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between ${
                  active
                    ? 'border-teal-700 bg-teal-50/50 ring-1 ring-teal-700'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-slate-900">{meta.name}</h4>
                    {active && <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />}
                  </div>
                  <p className="text-xs text-teal-700 font-medium mt-0.5">{meta.nameBn}</p>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">{meta.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Theme & Style Settings */}
      <div className="border-t border-slate-200 pt-6">
        <label className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 mb-4">
          <Palette className="w-4 h-4 text-slate-500" />
          থিম ও স্টাইল সেটিংস
        </label>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Accent Color */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Accent / Primary Color
            </span>
            <div className="flex items-center gap-2">
              <label className="relative flex items-center cursor-pointer">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => onAccentChange(e.target.value)}
                  aria-label="Accent color picker"
                  className="w-9 h-9 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white"
                />
              </label>
              <input
                type="text"
                value={accentColor}
                onChange={(e) => onAccentChange(e.target.value)}
                aria-label="Hex color code"
                className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div className="flex items-center gap-1.5 mt-2.5">
              {ACCENT_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => onAccentChange(swatch)}
                  aria-label={`Select color ${swatch}`}
                  className={`w-5 h-5 rounded-md border transition-transform cursor-pointer ${
                    accentColor.toLowerCase() === swatch.toLowerCase()
                      ? 'ring-2 ring-offset-1 ring-slate-900 scale-105'
                      : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>
          </div>

          {/* Theme Mode */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Theme Mode
            </span>
            <div className="inline-flex p-1 bg-slate-100 rounded-lg border border-slate-200 w-full">
              {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onThemeModeChange(mode)}
                  className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    themeMode === mode
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Font Family */}
          <div>
            <label htmlFor="builder-font-select" className="block text-xs font-medium text-slate-700 mb-2">
              Font Family
            </label>
            <select
              id="builder-font-select"
              value={fontFamily}
              onChange={(e) => onFontChange(e.target.value as BuilderFont)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              {BUILDER_FONTS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label} ({f.note})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Launch Visual Builder CTA */}
      <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">ভিজ্যুয়াল এডিটর খুলুন</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            সেকশন যোগ/সাজানো, লেখা ও ছবি এডিট এবং রিয়েল-টাইম প্রিভিউ দেখতে স্টুডিও চালু করুন।
          </p>
        </div>
        <button
          type="button"
          onClick={onLaunchBuilder}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Hammer className="w-4 h-4" />
          Launch Rachib Visual Builder
        </button>
      </div>
    </div>
  );
};

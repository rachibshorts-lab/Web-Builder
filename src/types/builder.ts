export type SiteCategory =
  | 'Portfolio'
  | 'Business'
  | 'Blog'
  | 'Landing Page'
  | 'Personal Profile'
  | 'Agency'
  | 'Product Showcase'
  | 'Other';

export type BuildMethod = 'single-html' | 'multi-file' | 'visual-builder';

export type BuilderTemplateId =
  | 'blank'
  | 'portfolio'
  | 'business'
  | 'link-in-bio'
  | 'event-product';

export type ThemeMode = 'light' | 'dark' | 'system';

export type BuilderFont =
  | 'Hind Siliguri'
  | 'Poppins'
  | 'Inter'
  | 'Plus Jakarta Sans';

export interface ProjectFile {
  path: string;
  content: string;
  mimeType: string;
  size: number;
  isBase64?: boolean;
}

export type BuilderBlockType =
  | 'hero'
  | 'about'
  | 'features'
  | 'projects'
  | 'links'
  | 'testimonials'
  | 'pricing'
  | 'contact'
  | 'footer';

export interface BuilderBlockItem {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  url?: string;
  badge?: string;
}

export interface BuilderBlock {
  id: string;
  type: BuilderBlockType;
  heading: string;
  subheading?: string;
  body?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  secondaryCtaLabel?: string;
  secondaryCtaUrl?: string;
  imageUrl?: string;
  items?: BuilderBlockItem[];
  alignment?: 'left' | 'center';
}

export interface SiteDraft {
  id: string;
  title: string;
  subdomain: string;
  category: SiteCategory;
  metaDescription: string;
  method: BuildMethod;
  // Method 1
  singleHtml: string;
  singleHtmlFilename: string;
  // Method 2
  projectFiles: ProjectFile[];
  entryFile: string;
  // Method 3
  builderTemplate: BuilderTemplateId;
  accentColor: string;
  themeMode: ThemeMode;
  fontFamily: BuilderFont;
  builderBlocks: BuilderBlock[];
  // Section 4: SEO & Advanced
  faviconDataUrl: string;
  faviconFilename: string;
  ogImageDataUrl: string;
  ogImageFilename: string;
  customHeadSnippet: string;
  // Section 5: Terms & Status
  acceptedTerms: boolean;
  status: 'draft' | 'published';
  updatedAt: string;
  publishedAt?: string;
}

export interface SiteSummary {
  id: string;
  title: string;
  subdomain: string;
  category: SiteCategory;
  method: BuildMethod;
  status: 'draft' | 'published';
  updatedAt: string;
  publishedAt?: string;
  livePath?: string;
}

export interface SubdomainCheckResult {
  subdomain: string;
  valid: boolean;
  available: boolean;
  reason?: string;
}

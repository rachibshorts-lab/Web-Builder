import { BuilderBlock, BuilderTemplateId, SiteCategory, SiteDraft } from '../types/builder';

export const SITE_CATEGORIES: SiteCategory[] = [
  'Portfolio',
  'Business',
  'Blog',
  'Landing Page',
  'Personal Profile',
  'Agency',
  'Product Showcase',
  'Other',
];

export const BUILDER_FONTS: { value: SiteDraft['fontFamily']; label: string; note: string }[] = [
  { value: 'Hind Siliguri', label: 'Hind Siliguri', note: 'বাংলা ও ইংরেজির জন্য আদর্শ' },
  { value: 'Poppins', label: 'Poppins', note: 'Modern geometric display' },
  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', note: 'Crisp SaaS & editorial sans' },
  { value: 'Inter', label: 'Inter', note: 'Clean neutral UI sans' },
];

export const ACCENT_SWATCHES = [
  '#0f766e',
  '#2563eb',
  '#dc2626',
  '#d97706',
  '#0f172a',
  '#059669',
];

export const TEMPLATE_META: Record<
  BuilderTemplateId,
  {
    id: BuilderTemplateId;
    name: string;
    nameBn: string;
    description: string;
    recommendedTheme: SiteDraft['themeMode'];
    recommendedAccent: string;
    recommendedFont: SiteDraft['fontFamily'];
  }
> = {
  blank: {
    id: 'blank',
    name: 'Blank Page',
    nameBn: 'শূন্য থেকে নিজের মতো',
    description: 'একটি পরিষ্কার হিরো ও ফুটার দিয়ে একদম শুরু থেকে ডিজাইন করুন।',
    recommendedTheme: 'light',
    recommendedAccent: '#0f766e',
    recommendedFont: 'Hind Siliguri',
  },
  portfolio: {
    id: 'portfolio',
    name: 'Personal Portfolio',
    nameBn: 'পোর্টফোলিও',
    description: 'ডেভেলপার, ডিজাইনার বা ক্রিয়েটিভদের প্রজেক্ট ও অভিজ্ঞতা প্রদর্শনের জন্য।',
    recommendedTheme: 'light',
    recommendedAccent: '#0f172a',
    recommendedFont: 'Plus Jakarta Sans',
  },
  business: {
    id: 'business',
    name: 'Business Landing Page',
    nameBn: 'বিজনেস ল্যান্ডিং পেজ',
    description: 'এজেন্সি, স্টার্টআপ বা সার্ভিস বিজনেসের জন্য সম্পূর্ণ ল্যান্ডিং পেজ।',
    recommendedTheme: 'light',
    recommendedAccent: '#0f766e',
    recommendedFont: 'Hind Siliguri',
  },
  'link-in-bio': {
    id: 'link-in-bio',
    name: 'Link-in-Bio Page',
    nameBn: 'সোশ্যাল ও লিংক প্রোফাইল',
    description: 'সব সোশ্যাল লিংক, ইউটিউব চ্যানেল ও কন্ট্যাক্ট এক পেজে সাজিয়ে নিন।',
    recommendedTheme: 'dark',
    recommendedAccent: '#0d9488',
    recommendedFont: 'Poppins',
  },
  'event-product': {
    id: 'event-product',
    name: 'Event / Product Page',
    nameBn: 'ইভেন্ট বা প্রোডাক্ট শোকেস',
    description: 'নতুন প্রোডাক্ট লঞ্চ, ওয়ার্কশপ বা টেক ইভেন্টের হাই-কনভার্টিং পেজ।',
    recommendedTheme: 'light',
    recommendedAccent: '#2563eb',
    recommendedFont: 'Plus Jakarta Sans',
  },
};

export function getTemplateBlocks(templateId: BuilderTemplateId): BuilderBlock[] {
  switch (templateId) {
    case 'blank':
      return [
        {
          id: 'blk-hero-1',
          type: 'hero',
          heading: 'আপনার নতুন ওয়েবসাইটে স্বাগতম',
          subheading: 'Rachib Web Builder দিয়ে তৈরি',
          body: 'এখানে আপনার সাইটের মূল পরিচিতি, লক্ষ্য এবং ভিজিটরদের জন্য গুরুত্বপূর্ণ বার্তা যোগ করুন।',
          ctaLabel: 'যোগাযোগ করুন',
          ctaUrl: '#contact',
          alignment: 'left',
        },
        {
          id: 'blk-contact-1',
          type: 'contact',
          heading: 'সরাসরি যোগাযোগ',
          body: 'যেকোনো প্রশ্ন বা প্রজেক্টের জন্য ইমেইল করুন।',
          ctaLabel: 'ইমেইল পাঠান',
          ctaUrl: 'mailto:hello@example.com',
        },
        {
          id: 'blk-footer-1',
          type: 'footer',
          heading: 'My Website',
          body: '© 2026 All rights reserved. Hosted on rachib.com',
        },
      ];

    case 'portfolio':
      return [
        {
          id: 'blk-hero-p1',
          type: 'hero',
          heading: 'রাকিব হাসান — প্রোডাক্ট ডিজাইনার ও ফ্রন্টএন্ড ইঞ্জিনিয়ার',
          subheading: 'ঢাকা থেকে বিশ্বমানের ডিজিটাল অভিজ্ঞতা তৈরি করছি',
          body: 'গত ৫ বছর ধরে ওয়েব অ্যাপ্লিকেশন, ডিজাইন সিস্টেম এবং দ্রুতগতির ফ্রন্টএন্ড আর্কিটেকচার নিয়ে কাজ করছি।',
          ctaLabel: 'প্রজেক্ট দেখুন',
          ctaUrl: '#projects',
          secondaryCtaLabel: 'যোগাযোগ',
          secondaryCtaUrl: '#contact',
          imageUrl: '/src/assets/images/template_portfolio_hero_1795706857261.jpg',
          alignment: 'left',
        },
        {
          id: 'blk-about-p2',
          type: 'about',
          heading: 'আমার কাজের ধরন',
          body: 'জটিল ব্যবসায়িক সমস্যাকে সহজ, দ্রুত এবং ব্যবহারবান্ধব ইন্টারফেসে রূপান্তর করাই আমার মূল লক্ষ্য। প্রতিটি প্রজেক্টে ক্লিন টাইপোগ্রাফি, অ্যাক্সেসিবিলিটি এবং পারফরম্যান্সকে সর্বোচ্চ গুরুত্ব দিই।',
        },
        {
          id: 'blk-proj-p3',
          type: 'projects',
          heading: 'নির্বাচিত প্রজেক্টসমূহ',
          subheading: 'সাম্প্রতিক ওয়েব ও ডিজাইন সিস্টেম কাজ',
          items: [
            {
              id: 'p-1',
              title: 'BengalPay Merchant Portal',
              subtitle: 'Fintech Dashboard · 2026',
              description: 'রিয়েল-টাইম পেমেন্ট অ্যানালিটিক্স এবং ইনভয়েস ম্যানেজমেন্ট ড্যাশবোর্ড।',
              url: '#contact',
            },
            {
              id: 'p-2',
              title: 'Padma Editorial Archive',
              subtitle: 'Digital Publishing · 2025',
              description: 'বাংলা সাহিত্য ও গবেষণাপত্রের জন্য হাই-রিডেবিলিটি আর্কাইভ প্ল্যাটফর্ম।',
              url: '#contact',
            },
            {
              id: 'p-3',
              title: 'Dhaka Transit Live',
              subtitle: 'Web App · 2025',
              description: 'রুট প্ল্যানার এবং রিয়েল-টাইম বাস ট্র্যাকিং ইন্টারফেস।',
              url: '#contact',
            },
          ],
        },
        {
          id: 'blk-contact-p4',
          type: 'contact',
          heading: 'নতুন প্রজেক্ট নিয়ে কথা বলতে চান?',
          body: 'ফ্রিল্যান্স বা ফুল-টাইম কাজের জন্য সরাসরি মেসেজ পাঠাতে পারেন।',
          ctaLabel: 'hello@rachib.com',
          ctaUrl: 'mailto:hello@rachib.com',
        },
        {
          id: 'blk-footer-p5',
          type: 'footer',
          heading: 'রাকিব হাসান',
          body: '© 2026 · Built with Rachib Web Builder',
        },
      ];

    case 'business':
      return [
        {
          id: 'blk-hero-b1',
          type: 'hero',
          heading: 'আপনার ব্যবসার ডিজিটাল উপস্থিতি হোক আরও শক্তিশালী',
          subheading: 'স্টুডিও রাচিব — ওয়েব ও ব্র্যান্ড কনসাল্টিং',
          body: 'আমরা আধুনিক প্রযুক্তি ও ডেটা-নির্ভর ডিজাইনের মাধ্যমে আপনার ব্র্যান্ডকে নতুন গ্রাহকদের কাছে পৌঁছে দিই।',
          ctaLabel: 'ফ্রি কনসালটেশন নিন',
          ctaUrl: '#contact',
          secondaryCtaLabel: 'সার্ভিসসমূহ',
          secondaryCtaUrl: '#features',
          imageUrl: '/src/assets/images/template_business_hero_1795706857855.jpg',
          alignment: 'left',
        },
        {
          id: 'blk-feat-b2',
          type: 'features',
          heading: 'আমাদের সেবাসমূহ',
          subheading: 'প্রতিটি প্রজেক্টের জন্য নির্ধারিত মান ও ডেলিভারি',
          items: [
            {
              id: 'f-1',
              title: 'কাস্টম ওয়েব ডেভেলপমেন্ট',
              subtitle: 'দ্রুতগতির ও রেসপনসিভ',
              description: 'মোবাইল ও ডেস্কটপের জন্য সম্পূর্ণ অপ্টিমাইজড আধুনিক ওয়েবসাইট।',
            },
            {
              id: 'f-2',
              title: 'এসইও ও স্পিড অপ্টিমাইজেশন',
              subtitle: 'সার্চ ইঞ্জিন ফ্রেন্ডলি',
              description: 'গুগল সার্চে শীর্ষে থাকার জন্য টেকনিক্যাল এসইও এবং মেটা স্ট্রাকচার।',
            },
            {
              id: 'f-3',
              title: 'ডিজাইন সিস্টেম ও ব্র্যান্ডিং',
              subtitle: 'ভিজ্যুয়াল কনসিস্টেন্সি',
              description: 'আপনার প্রতিষ্ঠানের জন্য স্বতন্ত্র কালার, টাইপোগ্রাফি এবং ইউআই গাইড।',
            },
          ],
        },
        {
          id: 'blk-test-b3',
          type: 'testimonials',
          heading: 'গ্রাহকদের অভিজ্ঞতা',
          items: [
            {
              id: 't-1',
              title: 'তানভীর আহমেদ',
              subtitle: 'প্রতিষ্ঠাতা, নীলগিরি কফি রোস্টার্স',
              description: 'আমাদের নতুন ই-কমার্স ওয়েবসাইট লাইভ হওয়ার প্রথম ৩ মাসে অনলাইন অর্ডার ১৪০% বেড়েছে।',
            },
            {
              id: 't-2',
              title: 'সাদিয়া করিম',
              subtitle: 'ম্যানেজিং ডিরেক্টর, অরুণা টেক',
              description: 'নির্ধারিত সময়ের আগেই সম্পূর্ণ সাইট ও ডকুমেন্টেশন হস্তান্তর করেছেন।',
            },
          ],
        },
        {
          id: 'blk-contact-b4',
          type: 'contact',
          heading: 'আজই শুরু করুন',
          body: 'আপনার প্রজেক্টের বিস্তারিত শেয়ার করুন, ২৪ ঘণ্টার মধ্যে আমরা যোগাযোগ করব।',
          ctaLabel: 'মিটিং বুক করুন',
          ctaUrl: 'mailto:contact@rachib.com',
        },
        {
          id: 'blk-footer-b5',
          type: 'footer',
          heading: 'স্টুডিও রাচিব',
          body: '© 2026 Studio Rachib · Dhaka, Bangladesh',
        },
      ];

    case 'link-in-bio':
      return [
        {
          id: 'blk-hero-l1',
          type: 'hero',
          heading: '@rachib.creator',
          subheading: 'টেক ভিডিও নির্মাতা ও ওয়েব ডেভেলপার',
          body: 'বাংলায় সহজ ভাষায় প্রোগ্রামিং, ওয়েব ডেভেলপমেন্ট ও প্রোডাক্টিভিটি টিউটোরিয়াল।',
          alignment: 'center',
        },
        {
          id: 'blk-links-l2',
          type: 'links',
          heading: 'গুরুত্বপূর্ণ লিংকসমূহ',
          items: [
            {
              id: 'lk-1',
              title: 'YouTube চ্যানেল সাবস্ক্রাইব করুন',
              subtitle: 'প্রতি সপ্তাহে নতুন বাংলা টিউটোরিয়াল',
              url: 'https://youtube.com',
            },
            {
              id: 'lk-2',
              title: 'ফ্রি HTML ও CSS গাইড ডাউনলোড',
              subtitle: 'নতুনদের জন্য সম্পূর্ণ হ্যান্ডবুক (PDF)',
              url: '#contact',
            },
            {
              id: 'lk-3',
              title: 'GitHub প্রজেক্ট রিপোজিটরি',
              subtitle: 'ওপেন-সোর্স টেমপ্লেট ও সোর্স কোড',
              url: 'https://github.com',
            },
            {
              id: 'lk-4',
              title: 'স্পন্সরশিপ বা কোলাবরেশন',
              subtitle: 'সরাসরি ইমেইলে যোগাযোগ করুন',
              url: 'mailto:hello@rachib.com',
            },
          ],
        },
        {
          id: 'blk-footer-l3',
          type: 'footer',
          heading: 'Rachib Creator',
          body: '© 2026 · Published on rachib.com',
        },
      ];

    case 'event-product':
      return [
        {
          id: 'blk-hero-e1',
          type: 'hero',
          heading: 'AeroNote Studio One — ক্রিয়েটরদের জন্য প্রফেশনাল অডিও',
          subheading: 'সীমিত সংস্করণ প্রি-অর্ডার চলছে · ৪০ ঘণ্টা ব্যাটারি লাইফ',
          body: 'অ্যানোডাইজড অ্যালুমিনিয়াম ফ্রেম, অ্যাক্টিভ নয়েজ ক্যান্সেলেশন এবং স্টুডিও-গ্রেড টিউনিং একসাথে।',
          ctaLabel: 'এখনই প্রি-অর্ডার করুন',
          ctaUrl: '#pricing',
          secondaryCtaLabel: 'বৈশিষ্ট্য দেখুন',
          secondaryCtaUrl: '#features',
          imageUrl: '/src/assets/images/template_product_showcase_1795706858457.jpg',
          alignment: 'left',
        },
        {
          id: 'blk-feat-e2',
          type: 'features',
          heading: 'প্রযুক্তিগত বৈশিষ্ট্য',
          items: [
            {
              id: 'ef-1',
              title: '৪০ মিমি কাস্টম ড্রাইভার',
              subtitle: 'হাই-রেজোলিউশন অডিও',
              description: 'প্রতিটি ফ্রিকোয়েন্সিতে স্পষ্ট ও ভারসাম্যপূর্ণ সাউন্ড কোয়ালিটি।',
            },
            {
              id: 'ef-2',
              title: 'মাল্টিপয়েন্ট ব্লুটুথ ৫.৪',
              subtitle: 'জিরো-ল্যাগ সুইচিং',
              description: 'একসাথে ল্যাপটপ ও ফোনে যুক্ত থাকুন কোনো ঝামেলা ছাড়াই।',
            },
            {
              id: 'ef-3',
              title: '৫ মিনিট চার্জে ৪ ঘণ্টা প্লেব্যাক',
              subtitle: 'USB-C ফাস্ট চার্জিং',
              description: 'দীর্ঘ ভ্রমণ বা কাজের মাঝে চার্জ শেষ হওয়ার চিন্তা নেই।',
            },
          ],
        },
        {
          id: 'blk-price-e3',
          type: 'pricing',
          heading: 'প্যাকেজ ও মূল্য তালিকা',
          items: [
            {
              id: 'pr-1',
              title: 'Standard Edition',
              subtitle: '৳১২,৫০০',
              description: 'হেডফোন, ইউএসবি-সি কেবল ও সফট ট্রাভেল পাউচ।',
              url: '#contact',
            },
            {
              id: 'pr-2',
              title: 'Studio Bundle',
              subtitle: '৳১৫,৯০০',
              description: 'হার্ড-শেল কেস, অডিও অ্যাডাপ্টার ও ২ বছরের ওয়ারেন্টিসহ।',
              url: '#contact',
            },
          ],
        },
        {
          id: 'blk-footer-e4',
          type: 'footer',
          heading: 'AeroNote Audio',
          body: '© 2026 AeroNote · Hosted on rachib.com',
        },
      ];
  }
}

export const SAMPLE_SINGLE_HTML = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>আমার পোর্টফোলিও — Rachib Web Builder</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: "Hind Siliguri", system-ui, -apple-system, sans-serif;
      background: #f8fafc;
      color: #0f172a;
      line-height: 1.65;
      padding: 48px 24px;
    }
    .container { max-width: 780px; margin: 0 auto; }
    header { padding-bottom: 32px; border-bottom: 1px solid #e2e8f0; margin-bottom: 36px; }
    .kicker { font-size: 13px; font-weight: 600; color: #0f766e; letter-spacing: 0.02em; }
    h1 { font-size: clamp(2rem, 4vw, 2.75rem); line-height: 1.2; margin: 8px 0 12px; }
    .lead { font-size: 17px; color: #475569; max-width: 60ch; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-top: 24px; }
    .card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 20px;
    }
    .card h3 { font-size: 17px; margin-bottom: 6px; }
    .card p { font-size: 14px; color: #475569; }
    .btn {
      display: inline-block;
      margin-top: 24px;
      background: #0f766e;
      color: #ffffff;
      text-decoration: none;
      padding: 10px 20px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 14px;
    }
    footer { margin-top: 48px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 13px; color: #64748b; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="kicker">Web Developer &amp; Designer</div>
      <h1>হ্যালো, আমি রাচিব — ক্লিন ওয়েব এক্সপেরিয়েন্স তৈরি করি</h1>
      <p class="lead">একটি সিঙ্গেল HTML ফাইল দিয়েই দ্রুতগতির ওয়েবসাইট প্রকাশ করা সম্ভব। এটি Rachib Web Builder-এর একটি নমুনা পেজ।</p>
      <a class="btn" href="mailto:hello@rachib.com">যোগাযোগ করুন</a>
    </header>
    <section>
      <h2>সাম্প্রতিক কাজসমূহ</h2>
      <div class="grid">
        <article class="card">
          <h3>বাংলা টাইপোগ্রাফি কিট</h3>
          <p>ওয়েবসাইটে পরিচ্ছন্ন বাংলা ফন্ট ও রিডেবিলিটি নিশ্চিত করার ওপেন-সোর্স স্টাইল গাইড।</p>
        </article>
        <article class="card">
          <h3>স্ট্যাটিক সাইট হোস্ট</h3>
          <p>কয়েক সেকেন্ডেই কাস্টম সাবডোমেইনে ফ্রি SSL সহ HTML ওয়েবসাইট লাইভ করার টুল।</p>
        </article>
      </div>
    </section>
    <footer>© 2026 Rachib Web Builder Demo</footer>
  </div>
</body>
</html>`;

export function createInitialDraft(): SiteDraft {
  return {
    id: `site-${Date.now()}`,
    title: '',
    subdomain: '',
    category: 'Portfolio',
    metaDescription: '',
    method: 'single-html',
    singleHtml: '',
    singleHtmlFilename: '',
    projectFiles: [],
    entryFile: 'index.html',
    builderTemplate: 'portfolio',
    accentColor: '#0f766e',
    themeMode: 'light',
    fontFamily: 'Hind Siliguri',
    builderBlocks: getTemplateBlocks('portfolio'),
    faviconDataUrl: '',
    faviconFilename: '',
    ogImageDataUrl: '',
    ogImageFilename: '',
    customHeadSnippet: '',
    acceptedTerms: false,
    status: 'draft',
    updatedAt: new Date().toISOString(),
  };
}

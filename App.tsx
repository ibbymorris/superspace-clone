
import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Bell, Search, Plus, Sparkles, LayoutGrid, Calendar, Users, PieChart, CreditCard, User, Settings, Palette, Video,
  MonitorSmartphone, FileText, PenTool, Megaphone, Globe, Box, Mail, Film, Youtube, Facebook, Instagram, Music2, Link,
  Rocket, CheckCircle2, Menu, X, Filter, Bot, Loader2, Image as ImageIcon, Play, ArrowLeft, Heart, Share2, Eye,
  TrendingUp, Zap, Lightbulb, ExternalLink, ChevronLeft, ChevronRight,
  ShoppingCart, SquareStack, Clapperboard, MessageSquare, Paperclip, Download, ChevronsUpDown, Clock, ChevronDown, Info, List, Folder, Upload, FolderPlus, ArrowUp, Copy
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { generateBrief } from './services/geminiService';

// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
type View = 'dashboard' | 'create-brief' | 'explore' | 'inspiration-detail' | 'calendar' | 'project-detail' | 'usage' | 'subscription' | 'team-members' | 'invoices' | 'settings' | 'brand-assets';

interface ServiceSubItem {
  id: string;
  title: string;
  description: string;
}

interface ServiceSubCategory {
  id: string;
  title: string;
  items: ServiceSubItem[];
}

interface ServiceOption {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  subCategories: (ServiceSubItem | ServiceSubCategory)[];
}

interface Comment {
  id: string;
  user: string;
  avatar: string;
  text: string;
  timestamp: string;
}

interface ProjectFile {
  id: string;
  name: string;
  type: 'image' | 'video' | 'pdf' | 'zip';
  size: string;
  uploadDate: string;
  url: string;
  previewUrl?: string;
  thumbnailUrl?: string;
  version?: string;
  reviewStatus?: string;
  approvalStatus?: 'approved' | 'pending' | 'rejected';
  hasNewComments?: boolean;
  isSourceFile?: boolean;
}

interface ProjectUsage {
  month: string;
  points: number;
}

interface TimelineEvent {
  id: string;
  time: string;
  date: string;
  day: string;
  title: string;
  status: 'completed' | 'upcoming' | 'current';
  icon?: React.ReactNode;
}

interface Project {
  id: string;
  title: string;
  type: string;
  status: 'preparing' | 'in-progress' | 'review';
  dueDate: string;
  startDate: Date;
  icon: React.ReactNode;
  complexity: number;
  brief: string;
  comments: Comment[];
  files: ProjectFile[];
  usage: ProjectUsage[];
  timeline: TimelineEvent[];
}

interface InspirationItem {
  id: string;
  title: string;
  category: string;
  trendType: 'Viral' | 'Emerging' | 'Seasonal' | 'Classic';
  description: string;
  trendContext: string;
  seenFrom: string;
  type: 'image' | 'video';
  likes: number;
  views: string;
  services: string[];
  channels: string[];
}

interface Notification {
  id: string;
  user: string;
  avatar: string;
  action: string;
  project: string;
  timestamp: string;
  read: boolean;
}

interface ProjectTemplate {
    id: string;
    title: string;
    brief: string;
}

interface ActiveFilters {
  status: Set<Project['status']>;
  type: Set<string>;
}

interface BrandAssetFile {
  id: string;
  name: string;
  type: 'file';
  fileType: 'image' | 'pdf' | 'video' | 'font';
  size: string;
  uploadedBy: string;
  modified: Date;
}

interface BrandAssetFolder {
  id: string;
  name: string;
  type: 'folder';
  contents: (BrandAssetFolder | BrandAssetFile)[];
  uploadedBy: string;
  modified: Date;
}

type BrandAsset = BrandAssetFolder | BrandAssetFile;

interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar: string;
  status: 'pending' | 'active';
  role: 'admin' | 'commenter';
}


// --- Data ---
const DETAILED_SERVICES: ServiceOption[] = [
  {
    id: 'brand-identity',
    icon: <Palette className="w-8 h-8" />,
    title: 'Brand identity & visual systems',
    description: 'Logos, icons, color systems, and brand guidelines to build a memorable brand.',
    subCategories: [
      { id: 'bi-logo-marks', title: 'Logo & marks', description: 'Primary logos, sub‑marks, wordmarks, logotypes, alternate & monochrome versions.' },
      { id: 'bi-icon-illustration', title: 'Icon & illustration sets', description: 'Cohesive icon libraries, mascots, custom illustration styles, animated logos.' },
      { id: 'bi-color-typography', title: 'Color & typography systems', description: 'Digital color palette, web‑safe type system, design tokens.' },
      { id: 'bi-brand-guidelines', title: 'Digital brand guidelines', description: 'Style guides covering spacing, imagery, voice & tone, accessibility & dark‑mode considerations.' }
    ]
  },
  {
    id: 'web-ui-ux',
    icon: <Globe className="w-8 h-8" />,
    title: 'Web & UI/UX design',
    description: 'Beautiful and easy-to-use websites, apps, and interfaces for modern businesses.',
    subCategories: [
      {
        id: 'w-website-design', title: 'Website design (marketing & content)',
        items: [
          { id: 'w-landing-pages', title: 'Landing pages', description: 'Campaign pages, opt‑in pages, one‑page or scrolling pages.' },
          { id: 'w-multipage-cms', title: 'Multi‑page & CMS websites', description: 'Service sites, portfolios & personal brands.' },
          { id: 'w-specialised-sites', title: 'Specialised sites', description: 'E‑commerce, SaaS/enterprise, membership, non‑profit sites.' },
          { id: 'w-redesigns-refreshes', title: 'Redesigns & refreshes', description: 'Conversion optimisation, accessibility & dark‑mode states.' }
        ]
      },
      {
        id: 'w-app-software-interfaces', title: 'App & software interfaces',
        items: [
          { id: 'w-mobile-apps', title: 'Mobile apps', description: 'iOS & Android native UI design, including tablets and smart‑watch interfaces.' },
          { id: 'w-saas-dashboards', title: 'SaaS dashboards & admin panels', description: 'Product dashboards, analytics screens, internal tools, POS systems.' },
          { id: 'w-web-apps-pwas', title: 'Web apps & PWAs', description: 'Progressive web apps, browser extensions, portals & multi‑tenant platforms.' },
          { id: 'w-desktop-tv-software', title: 'Desktop & TV software', description: 'Desktop applications, Chrome/Firefox add‑ons, TV apps.' }
        ]
      },
      {
        id: 'w-ux-deliverables', title: 'UX deliverables & page patterns',
        items: [
          { id: 'w-info-architecture', title: 'Information architecture & user flows', description: 'User journeys, sitemaps, flow diagrams.' },
          { id: 'w-wireframes-prototypes', title: 'Wireframes & prototypes', description: 'Low/high‑fidelity wireframes, interactive prototypes, clickable demos.' },
          { id: 'w-design-systems', title: 'Design systems & components', description: 'Token documentation, components, style guides and pattern libraries.' },
          { id: 'w-individual-screens', title: 'Individual screens & modules', description: 'Hero/feature sections, pricing, checkout flows, login/signup pages.' }
        ]
      }
    ]
  },
  {
    id: 'digital-social',
    icon: <Megaphone className="w-8 h-8" />,
    title: 'Digital & social marketing creative',
    description: 'Engaging content for social media, advertising, email campaigns, and more.',
    subCategories: [
      { id: 'dsm-social-kits', title: 'Social‑platform kits', description: 'Ready‑made kits for Instagram, TikTok, LinkedIn, YouTube, etc.' },
      { id: 'dsm-ad-creative', title: 'Advertising creative', description: 'Display ad sets for Google, Meta, LinkedIn, and other platforms.' },
      { id: 'dsm-email-design', title: 'Email design', description: 'Promotional, newsletter, welcome & onboarding, and transactional email templates.' },
      { id: 'dsm-web-graphics', title: 'Web graphics & content assets', description: 'Hero images, icons, infographics, charts, illustrations and interactive elements.' },
    ]
  },
  {
    id: 'motion-video',
    icon: <Video className="w-8 h-8" />,
    title: 'Motion graphics, video & animation',
    description: 'Bring your brand to life with logo animations, social videos, and 3D graphics.',
    subCategories: [
      { id: 'mv-logo-brand-animations', title: 'Logo & brand animations', description: 'Simple/complex 2D or 3D logo reveals, outros and watermark loops.' },
      { id: 'mv-typography-lower-thirds', title: 'Typography & lower‑thirds', description: 'Kinetic typography, title cards, subtitle animation & animated quotes.' },
      { id: 'mv-social-video-templates', title: 'Social video templates', description: 'Templates for Reels/TikTok/YouTube Shorts with intros/outros and text overlays.' },
      { id: 'mv-animated-graphics', title: 'Animated graphics', description: 'Animated infographics, icon sets, product demos, explainer graphics, GIFs & Lottie files.' },
      { id: 'mv-video-packages', title: 'Video packages & templates', description: 'Intros/outros, ad templates, lyric/podcast/webinar/course video templates.' },
      { id: 'mv-streaming-overlays', title: 'Streaming & gaming overlays', description: 'Full Twitch/YouTube streaming kits, start/BRB/offline screens, alerts & transitions.' },
      { id: 'mv-3d-graphics', title: '3D graphics', description: '3D logos, product renders, animations, typography and mockup scenes.' }
    ]
  },
  {
    id: 'presentations-docs',
    icon: <PieChart className="w-8 h-8" />,
    title: 'Presentations & digital documents',
    description: 'Polished decks, interactive PDFs, and templates for any professional need.',
    subCategories: [
      { id: 'pd-presentation-decks', title: 'Presentation decks', description: 'PowerPoint, Google Slides and Keynote templates; pitch decks, sales/investor decks.' },
      { id: 'pd-interactive-pdfs', title: 'Interactive PDFs', description: 'Interactive ebooks, reports, white papers, digital magazines, checklists and lead magnets.' },
      { id: 'pd-templates-planners', title: 'Templates & planners', description: 'One‑pagers, workbooks, planners, Notion/Airtable/Google Docs templates.' }
    ]
  },
  {
    id: 'ecommerce',
    icon: <ShoppingCart className="w-8 h-8" />,
    title: 'E‑commerce & marketplace design',
    description: 'Optimize your online store with high-converting product listings and storefronts.',
    subCategories: [
      { id: 'ecom-product-listings', title: 'Product listing graphics', description: 'Amazon A+ & Enhanced Brand Content, Shopify/Etsy/eBay listing images.' },
      { id: 'ecom-marketplace-storefronts', title: 'Marketplace storefronts', description: 'Amazon storefronts, Etsy shop banners, eBay store pages, Facebook/Instagram shop graphics.' }
    ]
  },
  {
    id: 'mockups-viz',
    icon: <SquareStack className="w-8 h-8" />,
    title: 'Mockups & visualizations',
    description: 'Showcase your work in realistic contexts with device and presentation mockups.',
    subCategories: [
      { id: 'mock-device', title: 'Device mockups', description: 'Website/app screens in desktop, laptop, tablet, mobile & smartwatch frames.' },
      { id: 'mock-presentation', title: 'Presentation mockups', description: 'Social‑post grid previews, browser windows, app‑store listings, hero mockups.' }
    ]
  },
  {
    id: 'interactive-advanced',
    icon: <Sparkles className="w-8 h-8" />,
    title: 'Interactive & advanced experiences',
    description: 'Push the boundaries with interactive UI, AR/VR, and emerging tech visuals.',
    subCategories: [
      { id: 'ia-interactive-ui', title: 'Interactive/animated UI', description: 'Parallax elements, scroll-triggered & hover animations, page transitions.' },
      { id: 'ia-ar-vr-convo', title: 'AR/VR & conversational UI', description: 'AR filters (Instagram, Snapchat), VR/Metaverse avatars, chatbot interfaces.' },
      { id: 'ia-emerging-tech', title: 'Emerging tech', description: 'NFT artwork, digital twin visualizations, virtual event graphics & metaverse worlds.' }
    ]
  },
  {
    id: 'creator-influencer',
    icon: <Clapperboard className="w-8 h-8" />,
    title: 'Content creator & influencer graphics',
    description: 'Custom graphics for YouTubers, podcasters, and course creators.',
    subCategories: [
      { id: 'ci-youtube-packages', title: 'YouTube creator packages', description: 'Channel branding kits, thumbnail templates, end screens, intro/outro animations.' },
      { id: 'ci-podcast-graphics', title: 'Podcast graphics', description: 'Cover art, episode art, audiograms, social templates, Spotify Canvas animations.' },
      { id: 'ci-course-templates', title: 'Course & community templates', description: 'Course thumbnails, module covers, digital certificates and badge designs.' }
    ]
  },
];


const CHANNELS = [
  { id: 'youtube', icon: <Youtube className="w-6 h-6" />, label: 'YouTube' },
  { id: 'facebook', icon: <Facebook className="w-6 h-6" />, label: 'Facebook' },
  { id: 'instagram', icon: <Instagram className="w-6 h-6" />, label: 'Instagram' },
  { id: 'tiktok', icon: <Music2 className="w-6 h-6" />, label: 'TikTok' },
  { id: 'website', icon: <Link className="w-6 h-6" />, label: 'Website' },
  { id: 'other', icon: <Rocket className="w-6 h-6" />, label: 'Other' },
];

function getInitialProjects(): Project[] {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const getDate = (day: number) => new Date(currentYear, currentMonth, day);

    return [
        {
            id: 'PROJ-001', title: 'Q3 Earnings Report Infographics', type: 'PRESENTATION DESIGN', status: 'review', dueDate: 'Due in 2 days', startDate: getDate(2), icon: <PieChart className="w-6 h-6 text-emerald-500" />, complexity: 95,
            brief: `**Objective:** To visualize the key financial results of Q3 in a clear, concise, and visually engaging way for an upcoming board meeting.\n**Target Audience:** Board members and key stakeholders.\n**Key Message:** "Strong growth in new markets and increased profitability."\n**Deliverables:**\n- 5-7 individual infographic slides (for PowerPoint).\n- A one-page summary infographic (PDF).\n**Tone of Voice:** Professional, data-driven, and confident.`,
            comments: [
                { id: 'c1-1', user: 'Samantha R.', avatar: 'https://i.pravatar.cc/40?u=samanthar', text: 'First draft of the revenue chart is up for review in the files tab. Let me know what you think!', timestamp: '2h ago' },
                { id: 'c1-2', user: 'David L.', avatar: 'https://i.pravatar.cc/40?u=davidl', text: '@Samantha Looks great! Can we try a version with the new brand blue for the bars?', timestamp: '1h ago' }
            ],
            files: [
                {
                    id: 'f1-design-1', name: '76578 - Landscape Social Ad1_New Logo.png', type: 'image', size: '450 KB', uploadDate: 'Jul 11 2022, 10:39', url: '#',
                    previewUrl: 'https://images.unsplash.com/photo-1521185494183-60588b0183aa?q=80&w=1470&auto=format&fit=crop',
                    thumbnailUrl: 'https://images.unsplash.com/photo-1521185494183-60588b0183aa?q=80&w=200&h=200&auto=format&fit=crop',
                    version: 'Version 2', reviewStatus: 'Customer review', approvalStatus: 'pending', hasNewComments: true
                },
                {
                    id: 'f1-design-2', name: '76578 - Mockup 3 Assets Illustration_New Logo.png', type: 'image', size: '320 KB', uploadDate: 'Jul 11 2022, 10:39', url: '#',
                    previewUrl: 'https://images.unsplash.com/photo-1629196248338-79574635ad5e?q=80&w=1470&auto=format&fit=crop',
                    thumbnailUrl: 'https://images.unsplash.com/photo-1629196248338-79574635ad5e?q=80&w=200&h=200&auto=format&fit=crop',
                    version: 'Version 2', reviewStatus: 'Customer review', approvalStatus: 'pending', hasNewComments: false
                },
                {
                    id: 'f1-design-3', name: '76578 - Landscape Social Ad_Element Var2_New Logo.png', type: 'image', size: '510 KB', uploadDate: 'Jul 11 2022, 10:39', url: '#',
                    previewUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=1345&auto=format&fit=crop',
                    thumbnailUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=200&h=200&auto=format&fit=crop',
                    version: 'Version 2', reviewStatus: 'Customer review', approvalStatus: 'pending', hasNewComments: true
                },
                {
                    id: 'f1-all-1', name: 'Nudge-Display Ad 3 - Ultimate Guide - (...)Logo.png', type: 'image', size: '2.5MB', uploadDate: 'Jul 11 2022, 10:39', url: '#',
                    thumbnailUrl: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?q=80&w=200&h=200&auto=format&fit=crop',
                    approvalStatus: 'approved', version: 'V1', hasNewComments: true
                },
                {
                    id: 'f1-all-2', name: 'Brand_Guidelines_Update_2023.pdf', type: 'pdf', size: '12.5 MB', uploadDate: 'Jul 10 2022, 14:00', url: '#',
                    approvalStatus: 'approved', version: 'V2'
                },
                {
                    id: 'f1-all-3', name: 'Icon_Set_Final.svg', type: 'image', size: '850KB', uploadDate: 'Jul 09 2022, 09:30', url: '#',
                    thumbnailUrl: 'https://images.unsplash.com/photo-1611117775522-30113654f59c?q=80&w=200&h=200&auto=format&fit=crop',
                    approvalStatus: 'pending', version: 'V1'
                },
                { id: 'f1-src-1', name: 'All source files.zip', type: 'zip', size: '22.1 MB', uploadDate: 'Jul 11 2022, 11:00', url: '#', isSourceFile: true },
                { id: 'f1-src-2', name: 'All typography files.zip', type: 'zip', size: '15.4 MB', uploadDate: 'Jul 10 2022, 16:00', url: '#', isSourceFile: true }
            ],
            usage: [
                { month: 'Jul 2023', points: 25.00 },
                { month: 'Jun 2023', points: 40.00 },
                { month: 'May 2023', points: 30.00 }
            ],
            timeline: [
                { id: 'te1-1', time: '9:00 AM', date: '09', day: 'Mon', title: 'Brief submitted', status: 'completed', icon: <FileText className="w-4 h-4 text-white"/> },
                { id: 'te1-2', time: '2:00 PM', date: '09', day: 'Mon', title: 'Project started', status: 'completed' },
                { id: 'te1-3', time: '5:00 PM', date: '09', day: 'Mon', title: 'Logo first version', status: 'completed' },
                { id: 'te1-4', time: '10:00 PM', date: '09', day: 'Mon', title: 'Image brochure first version', status: 'upcoming' },
                { id: 'te1-5', time: '2:00 AM', date: '10', day: 'Tue', title: 'Image brochure second version', status: 'upcoming' },
                { id: 'te1-6', time: '10:00 AM', date: '10', day: 'Tue', title: 'Copywrite brochure first version', status: 'upcoming' },
                { id: 'te1-7', time: '9:00 PM', date: '10', day: 'Tue', title: 'Final delivery', status: 'upcoming', icon: <Rocket className="w-4 h-4 text-white"/> }
            ]
        },
        {
            id: 'PROJ-002', title: "'Momentum' Product Launch Video", type: 'MOTION DESIGN', status: 'in-progress', dueDate: 'Due in 9 days', startDate: getDate(9), icon: <Video className="w-6 h-6 text-red-500" />, complexity: 140,
            brief: `**Objective:** Create a high-energy, 60-second video to announce the launch of our new product, "Momentum".\n**Target Audience:** Tech enthusiasts and early adopters, ages 25-40.\n**Key Message:** "The future of productivity is here."\n**Deliverables:**\n- 1x 60s launch video (16:9).\n- 1x 15s teaser video for social media (9:16).\n**Tone of Voice:** Exciting, innovative, and sleek.`,
            comments: [
                { id: 'c2-1', user: 'Alex G.', avatar: 'https://i.pravatar.cc/40?u=alexg', text: 'Storyboard is approved! I\'ve uploaded the voiceover track.', timestamp: 'yesterday' }
            ],
            files: [
                { id: 'f2-1', name: 'storyboard_final.pdf', type: 'pdf', size: '8.2 MB', uploadDate: '2 days ago', url: '#' },
                { id: 'f2-2', name: 'vo_track_final.mp3', type: 'video', size: '2.8 MB', uploadDate: 'yesterday', url: '#' }
            ],
            usage: [
                { month: 'Jul 2023', points: 35.00 },
                { month: 'Jun 2023', points: 80.00 },
                { month: 'Apr 2023', points: 25.00 }
            ],
            timeline: [
                { id: 'te2-1', time: '11:00 AM', date: '11', day: 'Wed', title: 'Kick-off meeting', status: 'completed' },
                { id: 'te2-2', time: '4:00 PM', date: '12', day: 'Thu', title: 'Storyboard submitted', status: 'completed' },
                { id: 'te2-3', time: '3:00 PM', date: '13', day: 'Fri', title: 'Voiceover recorded', status: 'current' },
                { id: 'te2-4', time: '5:00 PM', date: '16', day: 'Mon', title: 'First animation draft', status: 'upcoming' }
            ]
         },
        {
            id: 'PROJ-003', title: 'Complete Rebranding for "Innovate Inc."', type: 'BRANDING', status: 'preparing', dueDate: 'Due in 25 days', startDate: getDate(25), icon: <Palette className="w-6 h-6 text-rose-500" />, complexity: 200,
            brief: `**Objective:** To modernize the brand identity of "Innovate Inc." to reflect its new focus on AI and machine learning.\n**Target Audience:** Enterprise-level clients, tech investors.\n**Key Message:** "Intelligent solutions for a changing world."\n**Deliverables:**\n- New logo and wordmark.\n- Color palette and typography system.\n- Digital brand guidelines.\n**Tone of Voice:** Authoritative, sophisticated, and forward-thinking.`,
            comments: [
                { id: 'c3-1', user: 'Marketing Team', avatar: 'https://i.pravatar.cc/40?u=marketing', text: 'Project kickoff is scheduled for tomorrow at 10 AM.', timestamp: '1 day ago' }
            ],
            files: [],
            usage: [
                { month: 'Jun 2023', points: 15.00 },
                { month: 'May 2023', points: 50.00 }
            ],
            timeline: [
                 { id: 'te3-1', time: '10:00 AM', date: '18', day: 'Wed', title: 'Project Kickoff', status: 'upcoming' }
            ]
         },
        {
            id: 'PROJ-004', title: 'E-commerce Checkout Flow Redesign', type: 'UI/UX DESIGN', status: 'in-progress', dueDate: 'Due in 15 days', startDate: getDate(15), icon: <MonitorSmartphone className="w-6 h-6 text-indigo-600" />, complexity: 160,
            brief: `**Objective:** To redesign the checkout process to reduce cart abandonment and improve user experience.\n**Target Audience:** Existing online shoppers.\n**Key Message:** "A faster, simpler way to shop."\n**Deliverables:**\n- High-fidelity wireframes for the 3-step checkout process.\n- Interactive prototype in Figma.\n**Tone of Voice:** Effortless, secure, and user-friendly.`,
            comments: [
                { id: 'c4-1', user: 'Chloe B.', avatar: 'https://i.pravatar.cc/40?u=chloeb', text: 'Initial wireframes are ready for review. Link is in the files tab.', timestamp: '3 hours ago' },
                { id: 'c4-2', user: 'David L.', avatar: 'https://i.pravatar.cc/40?u=davidl', text: 'Just left some comments on the Figma file. Overall looking very promising!', timestamp: '1 hour ago' }
            ],
            files: [
                { id: 'f4-1', name: 'user_flow_diagram.png', type: 'image', size: '1.2 MB', uploadDate: '3 days ago', url: '#' },
                { id: 'f4-2', name: 'wireframes_v1.fig', type: 'zip', size: '15.7 MB', uploadDate: '3 hours ago', url: '#' },
                 { id: 'f4-3', name: 'Checkout-Step1-Desktop.png', type: 'image', size: '1.8MB', uploadDate: '1 day ago', url: '#',
                  previewUrl: 'https://images.unsplash.com/photo-1522199755839-a2bacb67c546?q=80&w=1472&auto=format&fit=crop',
                  version: 'Version 1', reviewStatus: 'Internal review', hasNewComments: false
                },
                { id: 'f4-4', name: 'Checkout-Step2-Mobile.png', type: 'image', size: '950KB', uploadDate: '1 day ago', url: '#',
                  previewUrl: 'https://images.unsplash.com/photo-1607252650355-f7fd0460ccdb?q=80&w=1287&auto=format&fit=crop',
                  version: 'Version 1', reviewStatus: 'Internal review', hasNewComments: false
                },
                { id: 'f4-5', name: 'Order-Confirmation-UI.png', type: 'image', size: '1.2MB', uploadDate: '3 hours ago', url: '#',
                  previewUrl: 'https://images.unsplash.com/photo-1559028006-44a1f38af152?q=80&w=1374&auto=format&fit=crop',
                  version: 'Version 2', reviewStatus: 'Customer review', hasNewComments: true
                },
                 { id: 'f4-6', name: 'Empty-Cart-State.png', type: 'image', size: '780KB', uploadDate: '4 hours ago', url: '#',
                  previewUrl: 'https://images.unsplash.com/photo-1512428209919-8c92a953e2a2?q=80&w=1470&auto=format&fit=crop',
                  version: 'Version 2', reviewStatus: 'Customer review', hasNewComments: false
                },
            ],
            usage: [
                { month: 'Jul 2023', points: 30.00 },
                { month: 'Jun 2023', points: 60.00 }
            ],
            timeline: [
                { id: 'te4-1', time: '2:00 PM', date: '04', day: 'Tue', title: 'User flow diagrams', status: 'completed' },
                { id: 'te4-2', time: '11:00 AM', date: '06', day: 'Thu', title: 'Wireframes v1', status: 'completed' },
                { id: 'te4-3', time: '4:00 PM', date: '07', day: 'Fri', title: 'Prototype v1', status: 'current' },
                { id: 'te4-4', time: '5:00 PM', date: '10', day: 'Mon', title: 'User testing session', status: 'upcoming' }
            ]
        },
        {
            id: 'PROJ-005', title: 'Thanksgiving Instagram posts', type: 'SOCIAL MEDIA', status: 'in-progress', dueDate: 'Due in 20 days', startDate: getDate(20), icon: <Instagram className="w-6 h-6 text-pink-500" />, complexity: 25,
            brief: `**Objective:** Create engaging Instagram posts for Thanksgiving.\n**Target Audience:** Followers.\n**Key Message:** "Happy Thanksgiving!".\n**Deliverables:**\n- 3 Instagram posts.\n**Tone of Voice:** Festive and warm.`,
            comments: [],
            files: [],
            usage: [],
            timeline: []
        },
        {
            id: 'PROJ-006', title: 'Illustration (x5) - Summit event', type: 'ILLUSTRATION', status: 'in-progress', dueDate: 'Due in 20 days', startDate: getDate(20), icon: <PenTool className="w-6 h-6 text-blue-500" />, complexity: 75,
            brief: `**Objective:** Create 5 illustrations for the upcoming summit event.\n**Target Audience:** Attendees.\n**Key Message:** "Innovation Summit 2023".\n**Deliverables:**\n- 5 illustrations.\n**Tone of Voice:** Modern and professional.`,
            comments: [],
            files: [],
            usage: [],
            timeline: []
        },
         {
            id: 'PROJ-007', title: 'Homepage_Logo salad', type: 'BRANDING', status: 'in-progress', dueDate: 'Due in 20 days', startDate: getDate(20), icon: <Palette className="w-6 h-6 text-rose-500" />, complexity: 50,
            brief: `**Objective:** Design a new logo for Homepage Salad.\n**Target Audience:** Health-conscious consumers.\n**Key Message:** "Fresh and Healthy".\n**Deliverables:**\n- 1 Logo.\n**Tone of Voice:** Fresh and vibrant.`,
            comments: [],
            files: [],
            usage: [],
            timeline: []
        }
    ]
}

const PROJECTS: Project[] = getInitialProjects();


const NOTIFICATIONS: Notification[] = [
  { id: 'n1', user: 'Alex G.', avatar: 'https://i.pravatar.cc/40?u=alexg', action: 'uploaded new files for', project: "'Momentum' Product Launch Video", timestamp: '15m ago', read: false },
  { id: 'n2', user: 'Samantha R.', avatar: 'https://i.pravatar.cc/40?u=samanthar', action: 'left feedback on', project: 'Q3 Earnings Report Infographics', timestamp: '1h ago', read: false },
  { id: 'n3', user: 'System', avatar: 'https://i.pravatar.cc/40?u=system-icon', action: 'has a deadline approaching for', project: 'New Landing Page for SaaS Product', timestamp: '3h ago', read: false },
  { id: 'n4', user: 'David L.', avatar: 'https://i.pravatar.cc/40?u=davidl', action: 'completed a task in', project: 'E-commerce Checkout Flow Redesign', timestamp: 'yesterday', read: true },
  { id: 'n5', user: 'Marketing Team', avatar: 'https://i.pravatar.cc/40?u=marketing', action: 'approved the final version of', project: 'Series of 10 Instagram Reels', timestamp: '2 days ago', read: true },
  { id: 'n6', user: 'Chloe B.', avatar: 'https://i.pravatar.cc/40?u=chloeb', action: 'changed the due date for', project: 'Packaging Design for "Aura" Cosmetics', timestamp: '2 days ago', read: false },
  { id: 'n7', user: 'Michael K.', avatar: 'https://i.pravatar.cc/40?u=michaelk', action: 'mentioned you in a comment on', project: 'Whitepaper on "The Future of AI"', timestamp: '4 days ago', read: true }
];

const INSPIRATION_CATEGORIES = [
  '🔥 Trending Now', 'Viral Formats', 'Aesthetic Trends', 'Tech Innovations', 'Seasonal',
  'Social Media', 'Video', 'Branding', 'Web Design'
];

const REAL_WORLD_TRENDS: InspirationItem[] = [
  {
    id: 'trend-301',
    title: 'AI-Generated Surrealist Product Shots',
    category: 'Tech Innovations',
    trendType: 'Emerging',
    type: 'image',
    likes: 654,
    views: '32.1k',
    description: 'Using generative AI to place products in impossible, dreamlike, or hyper-stylized environments that would be too costly or impossible to build physically.',
    trendContext: 'Allows for rapid iteration of wildly creative concepts. It signals innovation and grabs attention through sheer visual novelty.',
    seenFrom: "Coca-Cola 'Masterpiece' campaign, luxury fashion concept art, experimental D2C brands.",
    services: ['interactive-advanced', 'digital-social', 'ecommerce'],
    channels: ['instagram', 'website', 'other'],
  },
  {
    id: 'trend-302',
    title: 'Lo-Fi "Unhinged" Corporate TikToks',
    category: 'Social Media',
    trendType: 'Viral',
    type: 'video',
    likes: 2103,
    views: '150K+',
    description: "Ditching the polish for authenticity. Shot on phones, using trending audio, often featuring social media managers as the 'face' of the brand with self-aware, slightly chaotic humor.",
    trendContext: "Consumers trust people, not logos. Breaking the 'fourth wall' and acting like a regular user rather than a corporation skyrockets engagement on TikTok and Reels.",
    seenFrom: "Duolingo Owl, Ryanair, Wendy's, countless startup founders building in public.",
    services: ['digital-social', 'motion-video'],
    channels: ['tiktok', 'instagram'],
  },
  {
    id: 'trend-303',
    title: 'Y2K / Neo-Brutalism Aesthetic',
    category: 'Aesthetic Trends',
    trendType: 'Emerging',
    type: 'image',
    likes: 892,
    views: '45.2k',
    description: "A raw, unpolished design style characterized by high contrast, clashing colors, plain backgrounds, and retro computer UI elements. It stands out against the 'clean corporate' look.",
    trendContext: 'Gen Z is driving a nostalgia wave for the early internet era. Brands adopting this style show they are culturally relevant and willing to take risks.',
    seenFrom: 'Figma renowned redesigns, Gumroad, trending streetwear brands, Spotify Wrapped elements.',
    services: ['web-ui-ux', 'brand-identity', 'digital-social'],
    channels: ['website', 'instagram'],
  },
  {
    id: 'trend-304',
    title: 'The "Fake Out-Of-Home" (FOOH) Stunt',
    category: 'Viral Formats',
    trendType: 'Viral',
    type: 'video',
    likes: 1245,
    views: '89.4k',
    description: "Hyper-realistic CGI videos that make it look like your brand is doing an impossible outdoor activation. These generate massive organic shares because users debate if it's real or not.",
    trendContext: 'Audiences are ad-blind to standard banners. FOOH (Fake Out-Of-Home) stops the scroll by blurring reality, offering huge organic reach potential without the cost of real physical installations.',
    seenFrom: 'Jacquemus giant bags on wheels, Maybelline mascara on tube trains, Barbie giant doll box in Dubai.',
    services: ['motion-video', 'digital-social', 'interactive-advanced'],
    channels: ['tiktok', 'instagram', 'facebook'],
  },
  {
    id: 'trend-101', title: 'AI-Powered Personalized Storytelling', category: 'Tech Innovations', trendType: 'Emerging', type: 'video',
    likes: 1850, views: '112k',
    description: 'Using AI to generate unique video or text narratives for each user based on their data. Creates a deeply personal and highly shareable brand experience.',
    trendContext: 'In a world of generic content, hyper-personalization cuts through the noise. This trend shows a brand is at the forefront of technology and values individual customers.',
    seenFrom: 'Cadbury\'s "Shah Rukh Khan - My Ad", Spotify\'s AI DJ, interactive marketing campaigns.',
    services: ['interactive-advanced', 'motion-video', 'digital-social'], channels: ['website', 'other']
  },
  {
    id: 'trend-102', title: 'Kinetic Typography Posters', category: 'Aesthetic Trends', trendType: 'Emerging', type: 'image',
    likes: 980, views: '65k',
    description: 'Dynamic, animated, or static poster designs where typography is the main visual element. Often features bold fonts, warped text, and unconventional layouts.',
    trendContext: 'A revival of graphic design fundamentals with a modern, digital twist. It’s eye-catching on social feeds and conveys brand personality through text alone.',
    seenFrom: 'Independent music festivals, experimental art exhibits, streetwear brand lookbooks.',
    services: ['brand-identity', 'digital-social'], channels: ['instagram', 'website']
  },
  {
    id: 'trend-103', title: 'The "Scrapbook" Aesthetic', category: 'Social Media', trendType: 'Viral', type: 'image',
    likes: 2500, views: '200k+',
    description: 'A deliberately messy, collage-style visual for social media. Involves layering text, photos, doodles, and digital "stickers" to create a personal, diary-like feel.',
    trendContext: 'A reaction against overly polished and perfect Instagram feeds. This authentic, "hand-made" style feels more relatable and human, especially to Gen Z.',
    seenFrom: 'Olivia Rodrigo\'s "GUTS" album art, influencer photo dumps, fashion and beauty brands on TikTok.',
    services: ['digital-social', 'brand-identity'], channels: ['instagram', 'tiktok']
  },
  {
    id: 'trend-104', title: 'Retro-Futurism Interfaces', category: 'Web Design', trendType: 'Emerging', type: 'image',
    likes: 720, views: '41k',
    description: 'Websites and apps that combine nostalgic elements from 80s/90s sci-fi (think CRT monitors, pixel fonts, neon grids) with modern UI/UX principles.',
    trendContext: 'Taps into powerful nostalgia while still feeling fresh and innovative. It’s a way for tech brands to appear both playful and technically proficient.',
    seenFrom: 'Indie video game websites, creative coding portfolios, cutting-edge design agency sites.',
    services: ['web-ui-ux', 'interactive-advanced'], channels: ['website']
  },
  {
    id: 'trend-105', title: 'Interactive Data Narratives', category: 'Content Marketing', trendType: 'Classic', type: 'video',
    likes: 1300, views: '88k',
    description: 'Long-form articles or web pages that use scroll-triggered animations, interactive charts, and video to tell a compelling story with data.',
    trendContext: 'Transforms boring data into an engaging experience. Establishes a brand as a thought leader and generates high-quality backlinks for SEO.',
    seenFrom: 'The Pudding, The New York Times interactive articles, annual reports by major tech companies.',
    services: ['web-ui-ux', 'motion-video', 'presentations-docs'], channels: ['website', 'other']
  },
  {
    id: 'trend-106', title: 'Sustainable & "Unboxed" Packaging Design', category: 'Branding', trendType: 'Classic', type: 'image',
    likes: 950, views: '50k',
    description: 'Packaging that emphasizes eco-friendly materials, minimalist design, and a satisfying unboxing experience. Often features recycled paper, custom inserts, and no plastic.',
    trendContext: 'Modern consumers are environmentally conscious and share their purchases online. Beautiful, sustainable packaging is a powerful marketing tool that reflects positive brand values.',
    seenFrom: 'DTC brands like Seed and Allbirds, luxury cosmetics, artisanal food products.',
    services: ['brand-identity', 'ecommerce'], channels: ['instagram', 'other']
  },
  {
    id: 'trend-201',
    title: 'Glassmorphism UI',
    category: 'Web Design',
    trendType: 'Emerging',
    type: 'image',
    likes: 1200,
    views: '95k',
    description: 'A user interface style characterized by a translucent, frosted glass effect. It uses background blur, transparency, and vivid colors to create a sense of depth.',
    trendContext: 'Evolved from neumorphism, it offers better accessibility and a more modern feel. Popularized by Apple\'s iOS and macOS Big Sur, it gives a futuristic look to dashboards and apps.',
    seenFrom: 'Apple iOS/macOS, Windows 11 Fluent Design, various concept designs on Dribbble.',
    services: ['web-ui-ux', 'interactive-advanced'],
    channels: ['website', 'other'],
  },
  {
    id: 'trend-202',
    title: 'Short-form Explainer Videos',
    category: 'Video',
    trendType: 'Viral',
    type: 'video',
    likes: 3100,
    views: '350k+',
    description: 'Quick, engaging, under-60-second videos that break down a complex topic or feature using fast cuts, animated text, and a clear voiceover. Optimized for vertical viewing.',
    trendContext: 'Catering to short attention spans on platforms like TikTok and Instagram Reels, this format is highly effective for educational content and product marketing.',
    seenFrom: 'The Verge on TikTok, marketing agencies, educational content creators.',
    services: ['motion-video', 'digital-social'],
    channels: ['tiktok', 'instagram', 'youtube'],
  },
  {
    id: 'trend-203',
    title: 'Abstract 3D Illustrations',
    category: 'Branding',
    trendType: 'Classic',
    type: 'image',
    likes: 850,
    views: '70k',
    description: 'Use of colorful, geometric, and often whimsical 3D shapes and figures in branding and web design. These visuals are friendly, approachable, and highly customizable.',
    trendContext: 'A great way for tech and SaaS companies to represent abstract concepts in a visually appealing way without using generic stock photos. Conveys innovation and creativity.',
    seenFrom: 'Slack, Notion, various FinTech startups.',
    services: ['brand-identity', 'web-ui-ux', 'presentations-docs'],
    channels: ['website', 'instagram']
  }
];

const BRAND_ASSET_ROOT: BrandAssetFolder = {
  id: 'root',
  name: 'Brand assets',
  type: 'folder',
  uploadedBy: 'Admin',
  modified: new Date('2023-09-01T10:00:00Z'),
  contents: [
    { 
      id: 'folder1', name: 'Fonts', type: 'folder', uploadedBy: 'Samantha R.', modified: new Date('2023-09-28T14:20:00Z'),
      contents: [
        { id: 'file1-1', name: 'Inter-Variable.ttf', type: 'file', fileType: 'font', size: '1.2MB', uploadedBy: 'Samantha R.', modified: new Date('2023-09-28T14:20:00Z') },
        { id: 'file1-2', name: 'GeneralSans-Bold.otf', type: 'file', fileType: 'font', size: '450KB', uploadedBy: 'Samantha R.', modified: new Date('2023-09-25T11:00:00Z') },
      ]
    },
    { 
      id: 'folder2', name: 'Guidelines', type: 'folder', uploadedBy: 'David L.', modified: new Date('2023-10-05T09:15:00Z'),
      contents: [
        { id: 'file2-1', name: 'Brand-Guidelines-v2.pdf', type: 'file', fileType: 'pdf', size: '12.5MB', uploadedBy: 'David L.', modified: new Date('2023-10-05T09:15:00Z') },
        { id: 'file2-2', name: 'Voice-and-Tone.pdf', type: 'file', fileType: 'pdf', size: '2.1MB', uploadedBy: 'David L.', modified: new Date('2023-09-15T16:45:00Z') },
      ]
    },
    { id: 'folder3', name: 'Icons', type: 'folder', uploadedBy: 'Chloe B.', modified: new Date('2023-10-11T18:00:00Z'), contents: [] },
    { 
      id: 'folder4', name: 'Graphics', type: 'folder', uploadedBy: 'Alex G.', modified: new Date('2023-10-12T10:30:00Z'),
      contents: [
        { id: 'file4-1', name: 'Social-Media-Banner.png', type: 'file', fileType: 'image', size: '850KB', uploadedBy: 'Alex G.', modified: new Date('2023-10-12T10:30:00Z') },
        { id: 'file4-2', name: 'Website-Hero-BG.jpg', type: 'file', fileType: 'image', size: '2.3MB', uploadedBy: 'Alex G.', modified: new Date('2023-10-10T12:00:00Z') },
      ]
    },
    { 
      id: 'folder5', name: 'Logos', type: 'folder', uploadedBy: 'Samantha R.', modified: new Date('2023-10-01T13:00:00Z'),
      contents: [
        { id: 'file5-1', name: 'Logo-Primary-Color.svg', type: 'file', fileType: 'image', size: '15KB', uploadedBy: 'Samantha R.', modified: new Date('2023-10-01T13:00:00Z') },
        { id: 'file5-2', name: 'Logo-White-Mono.png', type: 'file', fileType: 'image', size: '25KB', uploadedBy: 'Samantha R.', modified: new Date('2023-09-29T17:00:00Z') },
        { id: 'file5-3', name: 'Favicon.ico', type: 'file', fileType: 'image', size: '5KB', uploadedBy: 'Samantha R.', modified: new Date('2023-09-29T17:01:00Z') },
      ]
    },
    { id: 'file-root-1', name: 'Marketing-Deck-Q4.pdf', type: 'file', fileType: 'pdf', size: '25.8MB', uploadedBy: 'Marketing Team', modified: new Date('2023-10-14T11:55:00Z') }
  ]
};

const TEAM_MEMBERS: TeamMember[] = [
  { id: 'tm1', name: 'Anthony Deluca', email: 'anthony.deluca@stratosales.com', avatar: 'https://i.pravatar.cc/40?u=tm1', status: 'pending', role: 'admin' },
  { id: 'tm2', name: 'Sofia Bittolo', email: 'sofia.bittolo@stratosales.com', avatar: 'https://i.pravatar.cc/40?u=tm2', status: 'pending', role: 'admin' },
  { id: 'tm3', name: 'Alexandre Golis', email: 'alexandre.golis@stratosales.com', avatar: 'https://i.pravatar.cc/40?u=tm3', status: 'pending', role: 'admin' },
  { id: 'tm4', name: 'Piotr Smietana', email: 'piotr.smietana@stratosales.com', avatar: 'https://i.pravatar.cc/40?u=tm4', status: 'active', role: 'admin' },
  { id: 'tm5', name: 'Don Borjas', email: 'don.borjas@stratosales.com', avatar: 'https://i.pravatar.cc/40?u=tm5', status: 'active', role: 'commenter' },
  { id: 'tm6', name: 'Diana Kolesarova', email: 'diana.kolesarova@stratosales.com', avatar: 'https://i.pravatar.cc/40?u=tm6', status: 'active', role: 'admin' },
  { id: 'tm7', name: 'Andres Levinton', email: 'andres.levinton@stratosales.com', avatar: 'https://i.pravatar.cc/40?u=tm7', status: 'active', role: 'admin' },
  { id: 'tm8', name: 'Pedro Carmo', email: 'pedro.carmo@stratosales.com', avatar: 'https://i.pravatar.cc/40?u=tm8', status: 'active', role: 'admin' },
  { id: 'tm9', name: 'Jane Doe', email: 'jane.doe@stratosales.com', avatar: 'https://i.pravatar.cc/40?u=tm9', status: 'active', role: 'commenter' },
  { id: 'tm10', name: 'John Smith', email: 'john.smith@stratosales.com', avatar: 'https://i.pravatar.cc/40?u=tm10', status: 'pending', role: 'commenter' }
];

// --- Sub-components ---
const SidebarItem = ({ icon, label, active = false, onClick }: { icon: React.ReactElement, label: string, active?: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group",
      active
        ? "bg-indigo-50 text-indigo-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    )}
  >
    <span className={cn("transition-colors", active ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600")}>
      {React.cloneElement(icon, { className: "w-5 h-5" })}
    </span>
    {label}
  </button>
);

const MediaPlaceholder = ({ type = 'image', className, label }: { type?: 'image' | 'video', className?: string, label?: string }) => (
  <div className={cn("bg-slate-100 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center group-hover:bg-slate-50 transition-colors p-4 text-center", className)}>
     {type === 'image' ? (
       <ImageIcon className="w-10 h-10 text-slate-300 group-hover:text-slate-400 transition-colors mb-2" />
     ) : (
       <div className="h-14 w-14 rounded-full bg-slate-200 flex items-center justify-center group-hover:bg-slate-300 transition-colors shadow-sm mb-2">
         <Play className="w-7 h-7 text-slate-400 ml-1 group-hover:text-slate-500 transition-colors" fill="currentColor" />
       </div>
     )}
     {label && <span className="text-xs font-medium text-slate-400 group-hover:text-slate-500">{label}</span>}
  </div>
);

const TrendBadge = ({ type }: { type: InspirationItem['trendType'] }) => {
  const config = {
    'Viral': { bg: 'bg-rose-100', text: 'text-rose-700', icon: <Zap className="w-3 h-3" fill="currentColor" /> },
    'Emerging': { bg: 'bg-indigo-100', text: 'text-indigo-700', icon: <TrendingUp className="w-3 h-3" /> },
    'Seasonal': { bg: 'bg-amber-100', text: 'text-amber-700', icon: <Calendar className="w-3 h-3" /> },
    'Classic': { bg: 'bg-slate-100', text: 'text-slate-700', icon: <CheckCircle2 className="w-3 h-3" /> }
  };
  const { bg, text, icon } = config[type];
  return (
    <span className={cn("flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider", bg, text)}>
      {icon} {type}
    </span>
  );
};

const PopularProjectCard = ({ icon, color, title, badge, badgeColor, description, onClick }:
  { icon: React.ReactNode, color: string, title: string, badge: string, badgeColor: string, description: string, onClick: () => void }) => (
  <div
    onClick={onClick}
    className="bg-white rounded-2xl p-1.5 shadow-sm border border-slate-200 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-md group"
  >
    <div className={cn("h-40 rounded-xl flex items-center justify-center", color)}>
      <div className="transform transition-transform duration-300 group-hover:scale-110">
        {icon}
      </div>
    </div>
    <div className="p-4">
      <h3 className="font-bold text-slate-900 mb-2 line-clamp-1">{title}</h3>
      <div className="flex items-center gap-2 mb-3">
        <span className={cn("text-[10px] font-bold uppercase px-2 py-0.5 rounded-full", badgeColor)}>
          {badge}
        </span>
      </div>
      <p className="text-sm text-slate-500">{description}</p>
    </div>
  </div>
);

const StatusBadge = ({ status }: { status: Project['status'] }) => {
  const styles = {
    'preparing': 'bg-amber-100 text-amber-700',
    'in-progress': 'bg-indigo-100 text-indigo-700',
    'review': 'bg-purple-100 text-purple-700'
  };
  const labels = {
    'preparing': 'Preparing',
    'in-progress': 'In progress',
    'review': 'In review'
  };
  return (
    <span className={cn("text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide", styles[status])}>
      {labels[status]}
    </span>
  );
};

const SuccessModal = ({ onClose }: { onClose: () => void }) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 animate-in fade-in duration-300">
    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
    <div className="bg-white rounded-2xl p-8 max-w-md w-full relative z-10 text-center shadow-2xl animate-in zoom-in-95 duration-300">
      <button onClick={onClose} className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
        <X className="w-5 h-5" />
      </button>
      <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle2 className="w-10 h-10" />
      </div>
      <h2 className="text-2xl font-bold text-slate-900 mb-3">Brief Submitted!</h2>
      <p className="text-slate-600 mb-8">
        We've received your project brief. You'll find it in your project list marked as <strong>Preparing</strong>.
      </p>
      <button
        onClick={onClose}
        className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
      >
        Got it, thanks!
      </button>
    </div>
  </div>
);

const Toast = ({ message, onDismiss }: { message: string; onDismiss: () => void; }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onDismiss();
        }, 3000);
        return () => clearTimeout(timer);
    }, [onDismiss]);

    return (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] bg-slate-900 text-white px-6 py-3 rounded-full shadow-lg animate-in fade-in slide-in-from-top-5 duration-300">
            <p className="text-sm font-medium">{message}</p>
        </div>
    );
};

const ToggleSwitch = ({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) => (
    <label htmlFor="toggle-switch" className="flex items-center cursor-pointer group">
        <span className="mr-3 text-sm font-medium text-slate-700">{label}</span>
        <div className="relative">
            <input
                id="toggle-switch"
                type="checkbox"
                className="sr-only peer"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
            />
            <div className={cn("block w-10 h-6 rounded-full bg-slate-300 peer-checked:bg-indigo-600 transition")}></div>
            <div className={cn("dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform peer-checked:translate-x-4")}></div>
        </div>
    </label>
);

const FilterDropdown = ({ activeFilters, onToggle, onClear, onClose }: { 
    activeFilters: ActiveFilters;
    onToggle: (filterKey: keyof ActiveFilters, value: string) => void;
    onClear: () => void;
    onClose: () => void;
}) => {
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [view, setView] = useState('main'); // 'main', 'status', 'type'

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [onClose]);

    const projectTypes = useMemo(() => [...new Set(PROJECTS.map(p => p.type))], []);
    const projectStatuses: Project['status'][] = ['preparing', 'in-progress', 'review'];

    const renderMainView = () => (
        <>
            <div className="p-2">
                <p className="px-2 py-1 text-xs font-semibold text-slate-500">Filter by</p>
            </div>
            <button onClick={() => setView('status')} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex justify-between items-center">
                <span>Status</span>
                <div className="flex items-center gap-2">
                    {activeFilters.status.size > 0 && <span className="text-xs bg-slate-200 text-slate-600 font-bold px-1.5 py-0.5 rounded-md">{activeFilters.status.size}</span>}
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
            </button>
            <button onClick={() => setView('type')} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex justify-between items-center">
                <span>Service</span>
                 <div className="flex items-center gap-2">
                    {activeFilters.type.size > 0 && <span className="text-xs bg-slate-200 text-slate-600 font-bold px-1.5 py-0.5 rounded-md">{activeFilters.type.size}</span>}
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
            </button>
        </>
    );

    const renderSubView = (title: string, options: readonly string[], filterKey: keyof ActiveFilters) => (
        <>
            <div className="p-2 flex items-center border-b border-slate-100 sticky top-0 bg-white">
                <button onClick={() => setView('main')} className="p-1 text-slate-500 hover:text-slate-800 rounded-md hover:bg-slate-100">
                    <ChevronLeft className="w-4 h-4" />
                </button>
                <p className="flex-1 text-center text-sm font-semibold text-slate-800">{title}</p>
                <div className="w-5" />
            </div>
            <div className="p-2 max-h-60 overflow-y-auto">
                {options.map(option => (
                    <label key={option} className="flex items-center gap-3 p-2 rounded-md hover:bg-slate-50 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={activeFilters[filterKey].has(option as any)}
                            onChange={() => onToggle(filterKey, option)}
                            className="h-4 w-4 rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="text-sm text-slate-700 capitalize">{option.replace(/_/g, ' ')}</span>
                    </label>
                ))}
            </div>
        </>
    );

    return (
        <div ref={dropdownRef} className="absolute top-12 right-0 z-20 w-64 bg-white rounded-lg shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 flex flex-col">
            {view === 'main' && renderMainView()}
            {view === 'status' && renderSubView('Status', projectStatuses, 'status')}
            {view === 'type' && renderSubView('Service', projectTypes, 'type')}
            
            <div className="p-2 border-t border-slate-100 mt-auto flex items-center gap-2 sticky bottom-0 bg-white">
                 <button onClick={() => { onClear(); }} className="flex-1 text-center py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md">
                    Clear all
                </button>
                <button onClick={onClose} className="flex-1 text-center py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md">
                    Apply
                </button>
            </div>
        </div>
    );
};


// --- Views ---

const BriefRenderer = ({ content }: { content: string }) => (
    <div className="prose prose-slate max-w-none">
        {content.split('\n').map((line, index) => {
            if (line.startsWith('**') && line.endsWith('**')) {
                return <h3 key={index} className="font-bold text-slate-800 text-base mt-4 mb-2">{line.replace(/\*\*/g, '')}</h3>;
            }
            if (line.startsWith('- ')) {
                return <p key={index} className="flex items-start"><span className="mr-2 mt-1.5 block w-1.5 h-1.5 rounded-full bg-slate-400"></span><span>{line.substring(2)}</span></p>;
            }
            return <p key={index}>{line}</p>;
        })}
    </div>
);

const FileIcon = ({ type }: { type: ProjectFile['type'] | BrandAssetFile['fileType'] }) => {
    switch (type) {
        case 'image': return <ImageIcon className="w-5 h-5 text-rose-500" />;
        case 'video': return <Video className="w-5 h-5 text-indigo-500" />;
        case 'pdf': return <FileText className="w-5 h-5 text-amber-500" />;
        case 'zip': return <Box className="w-5 h-5 text-slate-500" />;
        case 'font': return <PenTool className="w-5 h-5 text-purple-500" />;
        default: return <FileText className="w-5 h-5 text-slate-500" />;
    }
};

const Timeline = ({ events }: { events: TimelineEvent[] }) => {
    if (!events || events.length === 0) return null;

    const eventsByDate = events.reduce<Record<string, TimelineEvent[]>>((acc, event) => {
        const key = `${event.date} ${event.day}`;
        if (!acc[key]) {
            acc[key] = [];
        }
        acc[key].push(event);
        return acc;
    }, {});

    return (
        <div className="mb-8">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-6">
                Timeline <Info className="w-4 h-4 text-slate-400" />
            </h2>
            <div className="overflow-x-auto pb-6 -mx-8 px-8">
                <div className="inline-flex space-x-4">
                    {Object.entries(eventsByDate).map(([dateKey, dateEvents], dateIndex) => (
                        <div key={dateKey}>
                            <div className="flex items-baseline gap-2 mb-4">
                                <p className="text-xs text-slate-500 uppercase font-semibold">SEPTEMBER</p>
                                <p className="text-lg font-bold text-slate-800">{dateEvents[0].date}</p>
                                <p className="text-lg font-medium text-slate-500">{dateEvents[0].day}</p>
                            </div>
                            <div className="relative">
                                <div className="absolute top-4 left-0 w-full h-0.5 bg-slate-200"></div>
                                <div className="flex items-start gap-8">
                                    {dateEvents.map((event, eventIndex) => (
                                        <div key={event.id} className="flex flex-col items-center w-32 shrink-0">
                                            <div className="relative z-10">
                                                {event.status === 'completed' ? (
                                                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center ring-4 ring-slate-50">
                                                        {event.icon ? event.icon : <CheckCircle2 className="w-4 h-4 text-white"/>}
                                                    </div>
                                                ) : (
                                                    <div className="w-8 h-8 rounded-full bg-white border-2 border-indigo-600 flex items-center justify-center ring-4 ring-slate-50"></div>
                                                )}
                                            </div>
                                            <div className="bg-white p-3 rounded-lg border border-slate-200 mt-4 text-center shadow-sm w-full">
                                                <p className="text-xs font-bold text-slate-800">{event.time}</p>
                                                <p className="text-xs text-slate-500 mt-1">{event.title}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                    <div className="flex items-center pl-4 pt-14">
                        <ChevronRight className="w-6 h-6 text-slate-400" />
                    </div>
                </div>
            </div>
        </div>
    );
};

const DesignPreviewCard = ({ design }: { design: ProjectFile }) => (
    <div className="w-full shrink-0">
        <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden group cursor-pointer">
            <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                <img src={design.previewUrl} alt={design.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>
            <div className="p-4 relative">
                 {design.hasNewComments && <div className="absolute top-4 right-4 w-2.5 h-2.5 bg-red-500 rounded-full" />}
                 <div className="flex items-center gap-2 mb-2">
                    {design.reviewStatus && <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">{design.reviewStatus}</span>}
                    {design.version && <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{design.version}</span>}
                </div>
                <p className="text-sm font-medium text-slate-800 truncate">{design.name}</p>
            </div>
        </div>
    </div>
);

const ApprovalStatusBadge = ({ status }: { status: ProjectFile['approvalStatus'] }) => {
    if (!status) return null;
    const styles = {
        'approved': 'bg-emerald-100 text-emerald-700',
        'pending': 'bg-amber-100 text-amber-700',
        'rejected': 'bg-rose-100 text-rose-700',
    };
    const labels = {
        'approved': 'Approval status',
        'pending': 'Approval status',
        'rejected': 'Changes requested',
    };
    return (
        <span className={cn("text-xs font-semibold px-2 py-1 rounded-md", styles[status])}>
            {labels[status]}
        </span>
    );
};

// Fix: Explicitly type as React.FC to allow for 'key' prop in map.
const FileListItem: React.FC<{ file: ProjectFile }> = ({ file }) => (
    <div className="p-2 grid grid-cols-12 gap-4 items-center hover:bg-slate-50 rounded-lg transition-colors group">
        <div className="col-span-6 flex items-center gap-4">
            <input type="checkbox" className="ml-2 h-4 w-4 rounded border-slate-400 text-indigo-600 focus:ring-indigo-500" />
            <div className="flex items-center gap-3 shrink-0">
                {file.thumbnailUrl ? (
                    <img src={file.thumbnailUrl} alt={file.name} className="w-10 h-10 rounded-md object-cover"/>
                ) : (
                    <div className="w-10 h-10 rounded-md bg-slate-100 flex items-center justify-center">
                       <FileIcon type={file.type} />
                    </div>
                )}
            </div>
            <div className="min-w-0">
                <p className="font-medium text-sm text-slate-800 truncate group-hover:text-indigo-600">{file.name}</p>
                <p className="text-xs text-slate-500">{file.size} <span className="mx-1">·</span> {file.uploadDate}</p>
            </div>
             {file.hasNewComments && <div className="w-2 h-2 bg-red-500 rounded-full shrink-0" />}
        </div>
        <div className="col-span-4 flex items-center gap-2">
            <ApprovalStatusBadge status={file.approvalStatus} />
            {file.version && <span className="text-xs font-semibold px-2 py-1 rounded-md bg-slate-100 text-slate-600">{file.version}</span>}
        </div>
        <div className="col-span-2 flex justify-end">
            <button className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md">
                <Menu className="w-4 h-4 rotate-90" />
            </button>
        </div>
    </div>
);


const ProjectDetailView = ({ project, onBack, onSaveTemplate }: { project: Project; onBack: () => void; onSaveTemplate: (project: Project) => void; }) => {
    const [activeTab, setActiveTab] = useState('overview');
    const [designCarouselIndex, setDesignCarouselIndex] = useState(0);

    const designsForApproval = useMemo(() => project.files.filter(f => f.previewUrl && f.reviewStatus), [project.files]);
    const allFiles = useMemo(() => project.files.filter(f => !f.isSourceFile), [project.files]);
    const sourceFiles = useMemo(() => project.files.filter(f => f.isSourceFile), [project.files]);

    const handlePrevDesign = () => {
        setDesignCarouselIndex(prev => Math.max(0, prev - 1));
    };
    const handleNextDesign = () => {
        setDesignCarouselIndex(prev => Math.min(designsForApproval.length - 1, prev + 1));
    };

    return (
        <div className="animate-in fade-in duration-500 max-w-5xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <button onClick={onBack} className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
                    <ArrowLeft className="w-4 h-4" />
                    Back to projects
                </button>
                <button onClick={() => onSaveTemplate(project)} className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    Save as Template
                </button>
            </div>
            <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-8 mb-8">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">{project.icon}</div>
                            <h1 className="text-3xl font-bold text-slate-900">{project.title}</h1>
                        </div>
                        <p className="text-sm text-slate-500 ml-16">{project.id} • {project.type}</p>
                    </div>
                    <StatusBadge status={project.status} />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center border-t border-slate-100 pt-6">
                    <div><p className="text-xs text-slate-500 uppercase font-semibold">Due Date</p><p className="text-lg font-bold text-slate-800 mt-1">{project.dueDate}</p></div>
                    <div><p className="text-xs text-slate-500 uppercase font-semibold">Start Date</p><p className="text-lg font-bold text-slate-800 mt-1">{project.startDate.toLocaleDateString()}</p></div>
                    <div><p className="text-xs text-slate-500 uppercase font-semibold">Complexity</p><p className="text-lg font-bold text-slate-800 mt-1">{project.complexity} DP</p></div>
                    <div><button className="w-full py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors text-sm">View Deliverables</button></div>
                </div>
            </div>

            <div>
                <div className="border-b border-slate-200 flex items-center gap-2 px-8">
                    <button onClick={() => setActiveTab('overview')} className={cn("py-3 px-2 border-b-2 text-sm font-semibold transition-colors", activeTab === 'overview' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800')}>Overview</button>
                    <button onClick={() => setActiveTab('messages')} className={cn("py-3 px-2 border-b-2 text-sm font-semibold transition-colors flex items-center gap-2", activeTab === 'messages' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800')}>Messages <span className="w-2 h-2 bg-indigo-500 rounded-full"></span></button>
                    <button onClick={() => setActiveTab('designs')} className={cn("py-3 px-2 border-b-2 text-sm font-semibold transition-colors flex items-center gap-2", activeTab === 'designs' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800')}>Designs <span className="w-2 h-2 bg-indigo-500 rounded-full"></span></button>
                </div>
                <div className="bg-white rounded-b-xl shadow-lg border border-t-0 border-slate-200">
                    {activeTab === 'overview' && (
                        <div className="p-8 animate-in fade-in-20 duration-300">
                            <Timeline events={project.timeline} />
                            <h2 className="text-xl font-bold text-slate-900 mb-4 mt-8">Project Brief</h2>
                            <BriefRenderer content={project.brief} />
                        </div>
                    )}
                    {activeTab === 'messages' && (
                        <div className="p-8 space-y-6 animate-in fade-in-20 duration-300">
                            {project.comments.map(comment => (
                                <div key={comment.id} className="flex items-start gap-4">
                                    <img src={comment.avatar} alt={comment.user} className="w-9 h-9 rounded-full" />
                                    <div className="flex-1 bg-slate-50 rounded-lg p-4">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="font-semibold text-sm text-slate-800">{comment.user}</span>
                                            <span className="text-xs text-slate-400">{comment.timestamp}</span>
                                        </div>
                                        <p className="text-sm text-slate-600">{comment.text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    {activeTab === 'designs' && (
                        <div className="animate-in fade-in-20 duration-300">
                            <div className="p-8">
                                <h2 className="text-xl font-bold text-slate-900 mb-6">Designs waiting for approval</h2>
                                 {designsForApproval.length > 0 ? (
                                    <div className="relative">
                                        <div className="overflow-hidden">
                                            <div className="flex -mx-4 transition-transform duration-300 ease-in-out" style={{ transform: `translateX(-${designCarouselIndex * (100 / 3)}%)` }}>
                                                {designsForApproval.map(design => (
                                                    <div key={design.id} className="w-1/3 shrink-0 px-4">
                                                        <DesignPreviewCard design={design} />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        {designsForApproval.length > 3 && (
                                            <>
                                                <button onClick={handlePrevDesign} disabled={designCarouselIndex === 0} className="absolute top-1/2 -left-4 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-md border border-slate-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50">
                                                    <ChevronLeft className="w-5 h-5" />
                                                </button>
                                                <button onClick={handleNextDesign} disabled={designCarouselIndex >= designsForApproval.length - 3} className="absolute top-1/2 -right-4 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-md border border-slate-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50">
                                                    <ChevronRight className="w-5 h-5" />
                                                </button>
                                            </>
                                        )}
                                         <div className="flex justify-center items-center gap-2 mt-6">
                                            {Array.from({ length: Math.ceil(designsForApproval.length / 3) }).map((_, i) => (
                                                <button key={i} onClick={() => setDesignCarouselIndex(i)} className={cn("w-2 h-2 rounded-full transition-colors", designCarouselIndex >= i * 3 && designCarouselIndex < (i + 1) * 3 ? 'bg-slate-800' : 'bg-slate-300 hover:bg-slate-400')} />
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-xl">
                                        <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-2"/>
                                        <p className="font-semibold text-slate-700">No designs awaiting approval</p>
                                        <p className="text-sm text-slate-500">Designs will appear here when they are ready for review.</p>
                                    </div>
                                )}
                            </div>
                            <div className="bg-slate-50/70 p-8 border-t border-slate-200 space-y-8">
                                {allFiles.length > 0 && (
                                    <section>
                                        <div className="flex justify-between items-center mb-4">
                                            <h2 className="text-xl font-bold text-slate-900">All files</h2>
                                            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm">
                                                <Download className="w-4 h-4" /> Download all
                                            </button>
                                        </div>
                                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-100">
                                            {allFiles.map(file => <FileListItem key={file.id} file={file} />)}
                                        </div>
                                    </section>
                                )}
                                {sourceFiles.length > 0 && (
                                     <section>
                                        <div className="flex justify-between items-center mb-4">
                                            <h2 className="text-xl font-bold text-slate-900">Source files</h2>
                                            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm">
                                                <Download className="w-4 h-4" /> Download all
                                            </button>
                                        </div>
                                         <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-100">
                                            {sourceFiles.map(file => <FileListItem key={file.id} file={file} />)}
                                        </div>
                                    </section>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};


const DashboardView = ({ projects, onCreateClick, onProjectClick, isProjectListExpanded, toggleProjectList, projectTemplates, onUseTemplate }: { 
    projects: Project[],
    onCreateClick: () => void,
    onProjectClick: (project: Project) => void,
    isProjectListExpanded: boolean,
    toggleProjectList: () => void,
    projectTemplates: ProjectTemplate[],
    onUseTemplate: (template: ProjectTemplate) => void
}) => {
    const projectsToShow = isProjectListExpanded ? projects : projects.slice(0, 4);

    return (
        <div className="animate-in fade-in duration-500">
            {projectTemplates.length > 0 && (
                <section className="mb-10">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Project Templates</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                        {projectTemplates.map(template => (
                            <div key={template.id} className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 flex flex-col">
                                <FileText className="w-7 h-7 text-indigo-500 mb-3"/>
                                <h3 className="font-bold text-slate-800 mb-2 line-clamp-2 flex-1">{template.title}</h3>
                                <button onClick={() => onUseTemplate(template)} className="mt-4 w-full text-center py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg hover:bg-slate-200 transition-colors text-sm">Use Template</button>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section className="mb-10">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Popular Projects</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                    <div onClick={onCreateClick} className="bg-white rounded-2xl p-1.5 shadow-sm border border-slate-200 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-md group">
                        <MediaPlaceholder type="video" className="h-40 w-full" />
                        <div className="p-4"><h3 className="font-bold text-slate-900 mb-2 line-clamp-1">Testimonial Video Edit</h3><div className="flex items-center gap-2 mb-3"><span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">from 100 DP</span></div><p className="text-sm text-slate-500">Boost performance with social proof</p></div>
                    </div>
                    <PopularProjectCard icon={<Palette className="w-8 h-8 text-white" />} color="bg-gradient-to-br from-blue-500 to-cyan-500" title="Elevate Customer UI" badge="from 150 DP" badgeColor="bg-indigo-100 text-indigo-700" description="Improve existing designs" onClick={onCreateClick}/>
                    <PopularProjectCard icon={<LayoutGrid className="w-8 h-8 text-white" />} color="bg-gradient-to-br from-amber-400 to-orange-500" title="Landing Page Optimization" badge="from 100 DP" badgeColor="bg-amber-100 text-amber-800" description="Improve top priority pages" onClick={onCreateClick} />
                    <PopularProjectCard icon={<FileText className="w-8 h-8 text-white" />} color="bg-gradient-to-br from-pink-500 to-rose-500" title="Marketing Assets" badge="from 50 DP" badgeColor="bg-emerald-100 text-emerald-700" description="Create on-brand collateral" onClick={onCreateClick} />
                </div>
            </section>
            <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="font-semibold text-slate-800">Active Projects</h2>
                    <button onClick={toggleProjectList} className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                        {isProjectListExpanded ? 'Show less' : 'View all'}
                    </button>
                </div>
                <div className="divide-y divide-slate-100">
                    {projectsToShow.map((project) => (
                        <div key={project.id} onClick={() => onProjectClick(project)} className="p-4 sm:px-6 hover:bg-slate-50 transition-colors cursor-pointer flex items-center gap-4">
                            <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">{project.icon}</div>
                            <div className="flex-1 min-w-0"><h3 className="text-sm font-semibold text-slate-900 truncate">{project.title}</h3><p className="text-xs text-slate-500 mt-0.5">{project.id} • {project.type} • <span className="font-semibold text-slate-600">{project.complexity} DP</span></p></div>
                            <div className="hidden sm:flex flex-col items-end shrink-0 gap-2"><StatusBadge status={project.status} /><span className="text-xs text-slate-500 font-medium">{project.dueDate}</span></div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
};

const CalendarView = ({ projects, onCreateClick, activeFilters, onFilterToggle, onFilterClear }: { 
    projects: Project[], 
    onCreateClick: () => void,
    activeFilters: ActiveFilters;
    onFilterToggle: (filterKey: keyof ActiveFilters, value: string) => void;
    onFilterClear: () => void;
}) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [showWeekends, setShowWeekends] = useState(true);
    const [isSearchActive, setIsSearchActive] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const filterButtonRef = useRef<HTMLButtonElement>(null);

    const projectsByDate = useMemo(() => {
        const map = new Map<string, Project[]>();
        projects.forEach(project => {
            const dateKey = project.startDate.toISOString().split('T')[0];
            if (!map.has(dateKey)) {
                map.set(dateKey, []);
            }
            map.get(dateKey)?.push(project);
        });
        return map;
    }, [projects]);

    const { grid, month, year } = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1);
        const lastDayOfMonth = new Date(year, month + 1, 0);
        let startingDay = firstDayOfMonth.getDay();
        if (startingDay === 0) startingDay = 7;

        const grid: { date: Date; isCurrentMonth: boolean; isToday: boolean; }[] = [];
        for (let i = 1; i < startingDay; i++) {
            grid.push({ date: new Date(year, month, 1 - (startingDay - i)), isCurrentMonth: false, isToday: false });
        }
        for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
            const date = new Date(year, month, i);
            grid.push({ date, isCurrentMonth: true, isToday: date.getTime() === today.getTime() });
        }
        let nextMonthDay = 1;
        while (grid.length < 42) {
            grid.push({ date: new Date(year, month + 1, nextMonthDay++), isCurrentMonth: false, isToday: false });
        }
        return { grid, month, year };
    }, [currentDate]);

    const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    const handleToday = () => setCurrentDate(new Date());

    const WEEK_DAYS = showWeekends ? ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] : ['MON', 'TUE', 'WED', 'THU', 'FRI'];
    const filteredGrid = showWeekends ? grid : grid.filter(d => d.date.getDay() !== 6 && d.date.getDay() !== 0);
    const MAX_EVENTS_VISIBLE = 2;
    const hasActiveFilters = activeFilters.status.size > 0 || activeFilters.type.size > 0;

    return (
        <div className="animate-in fade-in duration-500 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
                <header className="flex items-center justify-between gap-4 mb-6">
                    {isSearchActive ? (
                         <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input autoFocus type="text" placeholder="Search for project ID or name" className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm" onBlur={() => setIsSearchActive(false)} />
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center gap-4">
                                <h2 className="text-xl font-bold text-slate-900 w-40">
                                    {new Date(year, month).toLocaleString('default', { month: 'long', year: 'numeric' })}
                                </h2>
                                <div className="flex items-center gap-1">
                                    <button onClick={handlePrevMonth} className="p-2 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-800"><ChevronLeft className="w-5 h-5" /></button>
                                    <button onClick={handleNextMonth} className="p-2 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-800"><ChevronRight className="w-5 h-5" /></button>
                                    <button onClick={handleToday} className="px-4 py-1.5 text-sm font-medium border border-slate-300 bg-white rounded-md hover:bg-slate-50 shadow-sm ml-2">Today</button>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                 <button onClick={() => setIsSearchActive(true)} className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md"><Search className="w-5 h-5" /></button>
                                <button className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md"><ChevronsUpDown className="w-5 h-5" /></button>
                                <div className="relative">
                                    <button ref={filterButtonRef} onClick={() => setIsFilterOpen(prev => !prev)} className={cn("p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md", {"bg-indigo-100 text-indigo-600": hasActiveFilters})}>
                                        <Filter className="w-5 h-5" />
                                    </button>
                                    {isFilterOpen && <FilterDropdown activeFilters={activeFilters} onToggle={onFilterToggle} onClear={onFilterClear} onClose={() => setIsFilterOpen(false)} />}
                                </div>
                                <div className="w-px h-6 bg-slate-200 mx-2"></div>
                                <ToggleSwitch checked={showWeekends} onChange={setShowWeekends} label="Weekends" />
                            </div>
                        </>
                    )}
                </header>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className={cn("grid", showWeekends ? "grid-cols-7" : "grid-cols-5")}>
                        {WEEK_DAYS.map(day => (
                            <div key={day} className="py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">{day}</div>
                        ))}
                    </div>
                    <div className={cn("grid h-[calc(100vh-24rem)]", showWeekends ? "grid-cols-7" : "grid-cols-5")}>
                        {filteredGrid.map(({ date, isToday }) => {
                            const dateKey = date.toISOString().split('T')[0];
                            const dailyProjects = projectsByDate.get(dateKey) || [];
                            const hiddenProjectsCount = dailyProjects.length - MAX_EVENTS_VISIBLE;
                            const isCurrentMonth = date.getMonth() === month;

                            return (
                                <div key={date.toISOString()} className={cn("p-2 border-r border-b border-slate-100 flex flex-col", { "bg-slate-50/70": !isCurrentMonth })}>
                                    <div className="flex justify-end mb-1">
                                        <span className={cn("text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full", isToday ? "bg-indigo-600 text-white" : "text-slate-500", { "opacity-50": !isCurrentMonth })}>
                                            {date.getDate()}
                                        </span>
                                    </div>
                                    <div className="flex-1 space-y-1 overflow-hidden">
                                        {dailyProjects.slice(0, MAX_EVENTS_VISIBLE).map(project => (
                                            <div key={project.id} className="bg-white border border-slate-200 rounded-md px-2 py-1 text-xs font-medium text-slate-800 truncate cursor-pointer hover:bg-slate-50">
                                                {project.title}
                                            </div>
                                        ))}
                                        {hiddenProjectsCount > 0 && (
                                            <div className="text-xs font-medium text-indigo-600 hover:underline cursor-pointer px-2 py-1">
                                                {hiddenProjectsCount} more
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
            <aside>
                <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Popular Projects</h2>
                <div className="bg-slate-100/70 p-6 rounded-2xl border border-slate-200/80">
                    <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                        <Play className="w-8 h-8 text-red-600 ml-1" fill="currentColor" />
                    </div>
                    <p className="text-xs font-bold text-slate-500">from <span className="text-emerald-600">100 DP</span></p>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-2 mb-1">Testimonial Video Edit Pack</p>
                    <h3 className="text-lg font-bold text-slate-800 mb-3">Need to share customer stories?</h3>
                    <button onClick={onCreateClick} className="w-full py-2.5 bg-slate-800 text-white font-semibold rounded-lg hover:bg-slate-900 transition-colors text-sm">I'm interested</button>
                </div>
            </aside>
        </div>
    );
};


const InspirationCard: React.FC<{ item: InspirationItem, onClick: () => void }> = ({ item, onClick }) => (
  <div onClick={onClick} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden cursor-pointer group transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
    <div className="relative">
      <MediaPlaceholder type={item.type} className="h-56 w-full rounded-none border-0 border-b-2 border-dashed" />
      <div className="absolute top-4 right-4">
        <TrendBadge type={item.trendType} />
      </div>
    </div>
    <div className="p-5">
      <p className="text-xs font-semibold text-indigo-600 uppercase mb-1">{item.category}</p>
      <h3 className="text-lg font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors">{item.title}</h3>
      <div className="flex items-center justify-between text-slate-500">
        <div className="flex items-center gap-4 text-sm">
          <span className="flex items-center gap-1.5"><Heart className="w-4 h-4" /> {item.likes}</span>
          <span className="flex items-center gap-1.5"><Eye className="w-4 h-4" /> {item.views}</span>
        </div>
        <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
      </div>
    </div>
  </div>
);

const ExploreView = ({ onItemClick }: { onItemClick: (item: InspirationItem) => void }) => {
  const [activeCategory, setActiveCategory] = useState('🔥 Trending Now');
  const filteredTrends = REAL_WORLD_TRENDS.filter(trend => {
    if (activeCategory === '🔥 Trending Now') return ['Viral', 'Emerging'].includes(trend.trendType);
    if (activeCategory === 'All') return true;
    return trend.category === activeCategory;
  });
  return (
    <div className="animate-in fade-in duration-500">
      <header className="mb-8"><h1 className="text-4xl font-bold text-slate-900 mb-2">Explore Trends & Inspiration</h1><p className="text-slate-500 max-w-2xl">Discover viral formats, aesthetic trends, and innovative ideas to fuel your next creative project.</p></header>
      <div className="mb-8 overflow-x-auto pb-4 -mx-4 px-4"><div className="flex items-center gap-2 whitespace-nowrap">
        {['All', ...INSPIRATION_CATEGORIES].map(cat => (<button key={cat} onClick={() => setActiveCategory(cat)} className={cn("px-4 py-2 rounded-full text-sm font-medium transition-colors", activeCategory === cat ? "bg-slate-900 text-white" : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200")}>{cat}</button>))}
      </div></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredTrends.map(item => <InspirationCard key={item.id} item={item} onClick={() => onItemClick(item)} />)}
      </div>
    </div>
  );
};

const InspirationDetailView = ({ item, onBack, onCreateSimilar }: { item: InspirationItem, onBack: () => void, onCreateSimilar: () => void }) => (
  <div className="animate-in fade-in duration-500 max-w-5xl mx-auto">
    <button onClick={onBack} className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"><ArrowLeft className="w-4 h-4" />Back to Explore</button>
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <div className="p-2"><MediaPlaceholder type={item.type} className="aspect-video w-full h-full" label={`Preview of "${item.title}"`} /></div>
        <div className="p-8 flex flex-col">
          <div className="flex-1">
            <div className="flex justify-between items-start mb-4"><p className="text-sm font-semibold text-indigo-600 uppercase">{item.category}</p><TrendBadge type={item.trendType} /></div>
            <h1 className="text-3xl font-bold text-slate-900 mb-4">{item.title}</h1>
            <div className="flex items-center gap-6 text-slate-500 border-y border-slate-100 py-4 mb-6">
              <div className="flex items-center gap-2"><Heart className="w-5 h-5 text-rose-500" /> <span className="font-medium">{item.likes}</span> Likes</div>
              <div className="flex items-center gap-2"><Eye className="w-5 h-5 text-blue-500" /> <span className="font-medium">{item.views}</span> Views</div>
              <div className="flex items-center gap-2"><Share2 className="w-5 h-5 text-emerald-500" /> <span className="font-medium">Share</span></div>
            </div>
            <p className="text-slate-600 text-base leading-relaxed mb-6">{item.description}</p>
            <div className="space-y-6">
              <div><h3 className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-2"><Lightbulb className="w-4 h-4 text-amber-500" /> Why it's trending</h3><p className="text-sm text-slate-500 leading-6">{item.trendContext}</p></div>
              <div><h3 className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-2"><Zap className="w-4 h-4 text-indigo-500" /> Seen from</h3><p className="text-sm text-slate-500 leading-6">{item.seenFrom}</p></div>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-slate-100">
            <button onClick={onCreateSimilar} className="w-full py-3 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 transition-colors shadow-sm flex items-center justify-center gap-2 text-lg"><Sparkles className="w-5 h-5" />Create a similar project</button>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const ServiceOptionCard: React.FC<{ option: ServiceOption, selectedCount: number, onSelect: () => void }> = ({ option, selectedCount, onSelect }) => (
  <button onClick={onSelect} className={cn("bg-white rounded-xl p-6 text-left border-2 transition-all duration-200 relative w-full h-full flex flex-col", selectedCount > 0 ? "border-indigo-500 ring-2 ring-indigo-200" : "border-slate-200 hover:border-slate-300")}>
    {selectedCount > 0 && (<div className="absolute top-3 right-3 w-6 h-6 bg-indigo-500 text-white rounded-full flex items-center justify-center text-xs font-bold">{selectedCount}</div>)}
    <div className="text-indigo-600 mb-4">{option.icon}</div>
    <h3 className="font-bold text-slate-900 mb-2 flex-1">{option.title}</h3>
    <p className="text-xs text-slate-500 line-clamp-2">{option.description}</p>
  </button>
);

const ChannelOptionCard: React.FC<{ icon: React.ReactNode, label: string, isSelected: boolean, onSelect: () => void }> = ({ icon, label, isSelected, onSelect }) => (
  <button onClick={onSelect} className={cn("bg-white rounded-xl p-5 border-2 transition-all duration-200 w-full text-center flex flex-col items-center justify-center gap-3", isSelected ? "border-indigo-500 ring-2 ring-indigo-200" : "border-slate-200 hover:border-slate-300")}>
    <div className="text-slate-600">{icon}</div><span className="text-sm font-medium text-slate-800">{label}</span>
  </button>
);

const BriefStepHeader = ({ current, total, title, subtitle }: { current: number, total: number, title: string, subtitle: string }) => (
  <div className="mb-8">
    <p className="text-sm font-semibold text-indigo-600 mb-1">Step {current} of {total}</p>
    <h2 className="text-3xl font-bold text-slate-900 mb-2">{title}</h2>
    <p className="text-slate-500">{subtitle}</p>
  </div>
);

const CheckboxItem: React.FC<{ item: ServiceSubItem, isSelected: boolean, onToggle: () => void }> = ({ item, isSelected, onToggle }) => (
  <label htmlFor={item.id} className="flex items-start gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 cursor-pointer has-[:checked]:bg-indigo-50 has-[:checked]:border-indigo-300 transition-colors">
    <input
      type="checkbox"
      id={item.id}
      checked={isSelected}
      onChange={onToggle}
      className="mt-1 h-5 w-5 rounded border-slate-400 text-indigo-600 focus:ring-indigo-500 shrink-0"
    />
    <div>
      <span className="font-medium text-slate-800">{item.title}</span>
      <p className="text-sm text-slate-500 mt-0.5">{item.description}</p>
    </div>
  </label>
);

const ServiceDetailModal = ({ service, selectedSubServices, onToggle, onClose }: { service: ServiceOption, selectedSubServices: Set<string>, onToggle: (id: string) => void, onClose: () => void }) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 animate-in fade-in duration-300">
    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
    <div className="bg-white rounded-2xl max-w-2xl w-full relative z-10 shadow-2xl animate-in zoom-in-95 duration-300 flex flex-col">
      <div className="flex items-center justify-between p-6 border-b border-slate-200">
        <h2 className="text-xl font-bold text-slate-900">{service.title}</h2>
        <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-6 max-h-[60vh] overflow-y-auto">
        <div className="space-y-6">
          {service.subCategories.map(subCat => {
            if ('items' in subCat) { // Grouped sub-category
              return (
                <div key={subCat.id}>
                  <h3 className="font-semibold text-slate-800 mb-3">{subCat.title}</h3>
                  <div className="space-y-3">
                    {subCat.items.map(item => (
                      <CheckboxItem
                        key={item.id}
                        item={item}
                        isSelected={selectedSubServices.has(item.id)}
                        onToggle={() => onToggle(item.id)}
                      />
                    ))}
                  </div>
                </div>
              )
            } else { // Simple sub-category
              return (
                <CheckboxItem
                  key={subCat.id}
                  item={subCat}
                  isSelected={selectedSubServices.has(subCat.id)}
                  onToggle={() => onToggle(subCat.id)}
                />
              )
            }
          })}
        </div>
      </div>
      <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end rounded-b-2xl">
        <button onClick={onClose} className="px-6 py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors">Done</button>
      </div>
    </div>
  </div>
);

const CreateBriefView = ({ onSubmit, onCancel, initialData }: { onSubmit: () => void, onCancel: () => void, initialData: {services?: string[], channels?: string[], title?: string, brief?: string} | null }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedSubServices, setSelectedSubServices] = useState<Set<string>>(new Set());
  const [selectedChannels, setSelectedChannels] = useState<Set<string>>(new Set());
  const [projectTitle, setProjectTitle] = useState('');
  const [briefText, setBriefText] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const briefTextAreaRef = useRef<HTMLTextAreaElement>(null);
  const [activeModalService, setActiveModalService] = useState<ServiceOption | null>(null);

  useEffect(() => {
    if (initialData) {
        const newSelectedSubServices = new Set<string>();
        if (initialData.services) {
            for (const serviceId of initialData.services) {
                const service = DETAILED_SERVICES.find(s => s.id === serviceId);
                if (service) {
                    const allSubItemIds = service.subCategories.flatMap(sc => 'items' in sc ? sc.items.map(i => i.id) : [sc.id]);
                    allSubItemIds.forEach(id => newSelectedSubServices.add(id));
                }
            }
        }
      setSelectedSubServices(newSelectedSubServices);
      setSelectedChannels(new Set(initialData.channels || []));
      setProjectTitle(initialData.title || '');
      setBriefText(initialData.brief || '');
    }
  }, [initialData]);

  const toggleSelection = <T,>(setter: React.Dispatch<React.SetStateAction<Set<T>>>, item: T) => {
    setter(prev => { const newSet = new Set(prev); newSet.has(item) ? newSet.delete(item) : newSet.add(item); return newSet; });
  };

  const serviceSelectionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const service of DETAILED_SERVICES) {
      let count = 0;
      const allSubItemIds = service.subCategories.flatMap(sc => 'items' in sc ? sc.items.map(i => i.id) : [sc.id]);
      for (const subId of allSubItemIds) {
        if (selectedSubServices.has(subId)) {
          count++;
        }
      }
      counts.set(service.id, count);
    }
    return counts;
  }, [selectedSubServices]);


  const handleGenerateBrief = async () => {
    if (!aiPrompt) return;
    setIsGenerating(true);
    try {
      const generatedBrief = await generateBrief(aiPrompt);
      setBriefText(prev => prev ? `${prev}\n\n---\n\n${generatedBrief}` : generatedBrief);
    } catch (error) {
      setBriefText(prev => `${prev}\n\n[AI Assistant Error: Could not generate brief.]`);
    } finally {
      setIsGenerating(false);
      setAiPrompt('');
    }
  };

  const handleTextareaInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const textarea = e.currentTarget;
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6"><h1 className="text-xl font-bold">New Project Brief</h1><button onClick={onCancel} className="p-2 rounded-full hover:bg-slate-100"><X className="w-5 h-5 text-slate-500" /></button></div>
      <div className="w-full bg-slate-200 rounded-full h-2 mb-10"><div className="bg-indigo-600 h-2 rounded-full transition-all duration-500 ease-out" style={{ width: `${(currentStep / 3) * 100}%` }}/></div>
      {currentStep === 1 && (<section className="animate-in fade-in duration-300"><BriefStepHeader current={1} total={3} title="What services do you need?" subtitle="Select one or more categories to see detailed options." /><div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">{DETAILED_SERVICES.map(service => (<ServiceOptionCard key={service.id} option={service} selectedCount={serviceSelectionCounts.get(service.id) || 0} onSelect={() => setActiveModalService(service)}/>))}</div></section>)}
      {currentStep === 2 && (<section className="animate-in fade-in duration-300"><BriefStepHeader current={2} total={3} title="Where will this be used?" subtitle="Choose the primary channels for this project." /><div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">{CHANNELS.map(channel => (<ChannelOptionCard key={channel.id} icon={channel.icon} label={channel.label} isSelected={selectedChannels.has(channel.id)} onSelect={() => toggleSelection(setSelectedChannels, channel.id)}/>))}</div></section>)}
      {currentStep === 3 && (<section className="animate-in fade-in duration-300"><BriefStepHeader current={3} total={3} title="Tell us about your project" subtitle="The more detail, the better. You can also use our AI assistant to get started." /><div className="space-y-6"><div><label htmlFor="projectTitle" className="text-sm font-medium text-slate-700 mb-1 block">Project Title</label><input type="text" id="projectTitle" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} placeholder="e.g. Q4 Social Media Campaign" className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"/></div><div className="bg-slate-50 border border-slate-200 rounded-xl p-5"><div className="flex items-start gap-3"><div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center shrink-0 mt-1"><Bot className="w-5 h-5" /></div><div><h4 className="font-bold text-slate-800">Brief Assistant (AI)</h4><p className="text-sm text-slate-500 mb-3">Not sure where to start? Describe your idea in simple terms.</p><div className="flex gap-2"><input type="text" value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder="e.g., social campaign for eco-sneakers" className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"/><button onClick={handleGenerateBrief} disabled={isGenerating || !aiPrompt} className="px-4 py-2 bg-slate-800 text-white rounded-lg text-sm font-semibold flex items-center gap-2 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors">{isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} Generate</button></div></div></div></div><div><label htmlFor="briefText" className="text-sm font-medium text-slate-700 mb-1 block">Your Brief</label><textarea id="briefText" ref={briefTextAreaRef} value={briefText} onInput={handleTextareaInput} onChange={(e) => setBriefText(e.target.value)} placeholder="Describe your project goals, target audience, key messages, deliverables, and any other important details..." className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm min-h-[150px] resize-none overflow-hidden"/></div></div></section>)}
      <div className="mt-12 pt-6 border-t border-slate-200 flex justify-between items-center">
        <div>{currentStep > 1 && (<button onClick={() => setCurrentStep(prev => prev - 1)} className="px-5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50">Back</button>)}</div>
        <div>{currentStep < 3 ? (<button onClick={() => setCurrentStep(prev => prev + 1)} disabled={(currentStep === 1 && selectedSubServices.size === 0) || (currentStep === 2 && selectedChannels.size === 0)} className="px-8 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed">Next</button>) : (<button onClick={onSubmit} disabled={!projectTitle || !briefText} className="px-8 py-2.5 bg-emerald-500 text-white rounded-lg text-sm font-semibold hover:bg-emerald-600 disabled:bg-emerald-300 disabled:cursor-not-allowed">Submit Brief</button>)}</div>
      </div>
      {activeModalService && (
        <ServiceDetailModal
          service={activeModalService}
          selectedSubServices={selectedSubServices}
          onToggle={(subId) => toggleSelection(setSelectedSubServices, subId)}
          onClose={() => setActiveModalService(null)}
        />
      )}
    </div>
  );
};

const NotificationsDropdown = ({ notifications, onMarkAllRead, onNotificationClick, onClose }: { notifications: Notification[], onMarkAllRead: () => void, onNotificationClick: (id: string) => void, onClose: () => void }) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  return (
    <div ref={dropdownRef} className="absolute top-16 right-4 lg:right-8 w-80 max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 z-[100] animate-in fade-in-0 zoom-in-95 duration-200">
      <div className="p-4 flex justify-between items-center border-b border-slate-100">
        <h3 className="font-bold text-slate-900">Notifications</h3>
        <button onClick={onMarkAllRead} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">Mark all as read</button>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 || notifications.every(n => n.read) ? (
          <div className="text-center py-10 px-4">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-2"/>
            <p className="text-sm font-medium text-slate-700">All caught up!</p>
            <p className="text-xs text-slate-500">You have no new notifications.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {notifications.map(notification => (
              <div key={notification.id} onClick={() => onNotificationClick(notification.id)} className={cn("p-4 flex items-start gap-4 hover:bg-slate-50 cursor-pointer transition-colors", { "bg-indigo-50 hover:bg-indigo-100": !notification.read })}>
                <img src={notification.avatar} alt={notification.user} className="w-8 h-8 rounded-full mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-slate-700">
                    <span className="font-semibold text-slate-900">{notification.user}</span> {notification.action} <span className="font-semibold text-slate-900">{notification.project}</span>.
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{notification.timestamp}</p>
                </div>
                {!notification.read && <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full mt-1.5 shrink-0" aria-label="Unread notification"/>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const UsageProjectRow: React.FC<{ project: Project; isExpanded: boolean; onToggle: () => void; }> = ({ project, isExpanded, onToggle }) => {
  const totalPoints = project.usage.reduce((sum, u) => sum + u.points, 0);

  return (
    <div className="animate-in fade-in-20 duration-300">
      <div onClick={onToggle} className="p-4 sm:p-6 grid grid-cols-12 gap-4 items-center cursor-pointer hover:bg-slate-50 transition-colors">
        <div className="col-span-12 sm:col-span-5">
          <p className="text-sm font-semibold text-slate-900 truncate">{project.id} {project.title}</p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 mt-2 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5"/> Fast turnaround • 24-hours</span>
            <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5"/> User name</span>
          </div>
        </div>
        <div className="col-span-6 sm:col-span-2">
          <StatusBadge status={project.status} />
        </div>
        <div className="col-span-6 sm:col-span-5 flex items-center justify-end gap-4">
          <div className="text-right flex-1 space-y-0.5 max-w-[200px]">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2 truncate">{project.type}</p>
             {project.usage.slice(0, 3).map(u => (
              <div key={u.month} className="flex justify-between items-center text-sm">
                <span className="text-slate-500">{u.month}</span>
                <span className="font-medium text-slate-800 tabular-nums">{u.points.toFixed(2)}</span>
              </div>
            ))}
            {project.usage.length > 3 && <p className="text-xs text-slate-400 mt-1 text-left">...</p>}
            <div className="flex justify-between items-center text-sm font-bold border-t border-slate-200 mt-1 pt-1">
              <span className="text-slate-800">Total</span>
              <span className="text-slate-800 tabular-nums">{totalPoints.toFixed(2)}</span>
            </div>
          </div>
          <ChevronDown className={cn("w-5 h-5 text-slate-400 transition-transform", { "rotate-180": isExpanded })} />
        </div>
      </div>
      {isExpanded && (
        <div className="px-6 pb-4 bg-slate-50/70 border-t border-slate-200 flex items-center gap-4 animate-in fade-in duration-200">
          <button className="px-4 py-2 text-sm font-semibold text-indigo-700 bg-indigo-100 rounded-lg hover:bg-indigo-200">Open project</button>
          <button className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100">Project Files</button>
        </div>
      )}
    </div>
  )
};

const UsageView = ({ projects }: { projects: Project[] }) => {
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());
  
  const toggleProject = (projectId: string) => {
    setExpandedProjects(prev => {
      const newSet = new Set(prev);
      if (newSet.has(projectId)) newSet.delete(projectId);
      else newSet.add(projectId);
      return newSet;
    });
  };

  const julyUsage = projects.flatMap(p => p.usage)
    .filter(u => u.month === 'Jul 2023')
    .reduce((sum, u) => sum + u.points, 0);

  return (
    <div className="animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-bold text-slate-900">July 2023</h1>
          <button className="p-2 text-slate-500 hover:text-slate-800 rounded-md hover:bg-slate-100">
            <ChevronsUpDown className="w-5 h-5" />
          </button>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm">
          <Download className="w-4 h-4" /> Export to CSV
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm font-semibold text-slate-500 mb-2 uppercase tracking-wide">In Plan DP Used</p>
          <p className="text-4xl font-bold text-slate-900 tabular-nums">{julyUsage.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm font-semibold text-slate-500 mb-2 uppercase tracking-wide">Overage DP</p>
          <p className="text-4xl font-bold text-slate-900 tabular-nums">2.00</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm font-semibold text-slate-500 mb-2 uppercase tracking-wide">Overage Costs</p>
          <p className="text-4xl font-bold text-slate-900 tabular-nums">$289.56</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="divide-y divide-slate-200">
          {projects.map(project => (
            <UsageProjectRow 
              key={project.id}
              project={project}
              isExpanded={expandedProjects.has(project.id)}
              onToggle={() => toggleProject(project.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const SubscriptionView = () => {
    const capabilities = [
        "eBook & digital reports", "Ad creative & concepting", "Print, packaging & merch",
        "Organic social media creative", "Illustration design", "Motion design",
        "Presentation design", "Video production"
    ];

    return (
        <div className="animate-in fade-in duration-500 max-w-5xl mx-auto">
            <header className="flex items-center justify-between gap-4 mb-8">
                 <div className="flex items-center gap-2">
                    <h1 className="text-3xl font-bold text-slate-900">July 2023</h1>
                    <button className="p-2 text-slate-500 hover:text-slate-800 rounded-md hover:bg-slate-100">
                        <ChevronsUpDown className="w-5 h-5" />
                    </button>
                </div>
            </header>

            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Monthly usage overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 mb-2">AVAILABLE DESIGN POINTS</p>
                    <p className="text-3xl font-bold text-slate-900">888.00 - 999.00</p>
                    <p className="text-xs text-slate-400 mt-2">Of which fast turnaround <span className="font-semibold text-slate-500">28.00 - 35.00</span></p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 mb-2">IN-PLAN POINTS USED</p>
                    <p className="text-3xl font-bold text-slate-900">999.00</p>
                    <p className="text-xs text-slate-400 mt-2">Of which fast turnaround <span className="font-semibold text-slate-500">5.00</span></p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 mb-2">IN PROGRESS POINTS</p>
                    <p className="text-3xl font-bold text-slate-900">34.00 - 56.00</p>
                    <p className="text-xs text-slate-400 mt-2">Of which fast turnaround <span className="font-semibold text-slate-500">7.00 - 13.00</span></p>
                </div>
                 <div className="md:col-span-2 lg:col-span-3 bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-xl flex items-center gap-4">
                    <Info className="w-6 h-6 text-amber-600 shrink-0"/>
                    <p className="text-sm flex-1">You would need to create a different project to support the creation of graphic assets due to the different scopes.</p>
                    <span className="text-xl font-bold">10.50</span>
                </div>
            </div>

            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Extra usage overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 mb-2">Total overage costs</p>
                    <p className="text-3xl font-bold text-slate-900">$ 289.56</p>
                </div>
            </div>

            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Monthly plan overview</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                 <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-400">Renewing in September 2023</p>
                    <h3 className="text-xl font-bold text-slate-900 mt-1">End-to-End Creative</h3>
                    <p className="text-sm font-semibold text-slate-600 mb-4">Level 3</p>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between"><span className="text-slate-500">In-plan points</span><span className="font-semibold text-slate-800">278.00</span></div>
                        <div className="flex justify-between"><span className="text-slate-500">Of which fast turnaround</span><span className="font-semibold text-slate-800">140.00</span></div>
                        <div className="flex justify-between pt-2 border-t border-slate-100 mt-2"><span className="text-slate-500">Subscription cost</span><span className="font-semibold text-slate-800">$ 25,000.00</span></div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 mb-2">JULY STARTING BALANCE</p>
                    <p className="text-3xl font-bold text-slate-900 flex items-center gap-2">
                        <Clock className="w-6 h-6 text-indigo-500"/>
                        441.80
                    </p>
                     <div className="space-y-2 text-sm mt-4">
                        <div className="flex justify-between"><span className="text-slate-500">Points rolled over</span><span className="font-semibold text-slate-800">163.80</span></div>
                        <div className="flex justify-between"><span className="text-slate-500">Points adjustments</span><span className="font-semibold text-slate-800">n/a</span></div>
                        <div className="flex justify-between pt-2 border-t border-slate-100 mt-2"><span className="text-slate-500">In-plan points</span><span className="font-semibold text-slate-800">278.00</span></div>
                    </div>
                </div>
            </div>

            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Capabilities</h2>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                    {capabilities.map((cap, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm font-medium text-slate-700">
                            <CheckCircle2 className="w-5 h-5 text-emerald-500"/>
                            {cap}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

const PlaceholderView = ({ title }: { title: string }) => (
    <div className="flex items-center justify-center h-full animate-in fade-in duration-500">
        <div className="text-center p-8 bg-white rounded-xl shadow-sm border border-slate-200">
            <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
            <p className="text-slate-500 mt-2">This page is under construction.</p>
        </div>
    </div>
);

const BrandAssetsView = ({ setToastMessage }: { setToastMessage: (message: string) => void }) => {
  const [assetViewMode, setAssetViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedAssets, setSelectedAssets] = useState<Set<string>>(new Set());
  const [searchQuery, setAssetSearchQuery] = useState('');
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'name' | 'modified'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [showAddDropdown, setShowAddDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  
  const selectAllCheckboxRef = useRef<HTMLInputElement>(null);
  const addDropdownRef = useRef<HTMLDivElement>(null);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  
  const { currentFolder, pathObjects } = useMemo(() => {
    let folder: BrandAssetFolder = BRAND_ASSET_ROOT;
    const pathObjs: BrandAssetFolder[] = [BRAND_ASSET_ROOT];
    for (const folderId of currentPath) {
      const nextFolder = folder.contents.find(item => item.id === folderId && item.type === 'folder') as BrandAssetFolder | undefined;
      if (nextFolder) {
        folder = nextFolder;
        pathObjs.push(nextFolder);
      } else {
        break; 
      }
    }
    return { currentFolder: folder, pathObjects: pathObjs };
  }, [currentPath]);

  const displayedAssets = useMemo(() => {
    let items = currentFolder.contents;
    if (searchQuery) {
      items = items.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return items.sort((a, b) => {
      let compare = 0;
      if (a.type === 'folder' && b.type === 'file') return -1;
      if (a.type === 'file' && b.type === 'folder') return 1;

      if (sortBy === 'name') {
        compare = a.name.localeCompare(b.name);
      } else if (sortBy === 'modified') {
        compare = b.modified.getTime() - a.modified.getTime();
      }
      return sortOrder === 'asc' ? compare : -compare;
    });
  }, [currentFolder.contents, searchQuery, sortBy, sortOrder]);
  
  useEffect(() => {
      setSelectedAssets(new Set());
  }, [currentPath, searchQuery, sortBy, sortOrder]);

  useEffect(() => {
    if (selectAllCheckboxRef.current) {
      const isAllSelected = displayedAssets.length > 0 && selectedAssets.size === displayedAssets.length;
      const isAnySelected = selectedAssets.size > 0;
      selectAllCheckboxRef.current.checked = isAllSelected;
      selectAllCheckboxRef.current.indeterminate = isAnySelected && !isAllSelected;
    }
  }, [selectedAssets, displayedAssets]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (addDropdownRef.current && !addDropdownRef.current.contains(event.target as Node)) setShowAddDropdown(false);
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) setShowSortDropdown(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggleAsset = (id: string) => {
    setSelectedAssets(prev => {
      const newSet = new Set(prev);
      newSet.has(id) ? newSet.delete(id) : newSet.add(id);
      return newSet;
    });
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedAssets(new Set(displayedAssets.map(f => f.id)));
    } else {
      setSelectedAssets(new Set());
    }
  };
  
  const handleNavigate = (folderId: string) => {
    setCurrentPath(prev => [...prev, folderId]);
  };
  
  const handleBreadcrumbClick = (index: number) => {
    setCurrentPath(prev => prev.slice(0, index));
  };

  const handleSortChange = (newSortBy: 'name' | 'modified') => {
    if (sortBy === newSortBy) {
        setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
        setSortBy(newSortBy);
        setSortOrder('asc');
    }
    setShowSortDropdown(false);
  };
  
  const selectionText = selectedAssets.size > 0 ? `${selectedAssets.size} selected` : `Select all (${displayedAssets.length})`;
  const getFileCount = (folder: BrandAssetFolder): number => folder.contents.reduce((acc, item) => acc + (item.type === 'file' ? 1 : getFileCount(item)), 0);

  return (
    <div className="animate-in fade-in duration-500">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
         <div className="flex items-center gap-2 text-sm text-slate-500 font-medium mb-4">
            {pathObjects.map((folder, index) => (
                <React.Fragment key={folder.id}>
                    <button onClick={() => handleBreadcrumbClick(index)} className="hover:text-slate-800 hover:underline">
                       {index === 0 ? 'Brand assets' : folder.name}
                    </button>
                    {index < pathObjects.length - 1 && <ChevronRight className="w-4 h-4 text-slate-400" />}
                </React.Fragment>
            ))}
        </div>
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input type="text" placeholder="Search in this folder..." value={searchQuery} onChange={(e) => setAssetSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
        </div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <h1 className="text-xl font-bold text-slate-900">{currentFolder.name}</h1>
          <div className="flex items-center gap-2">
            <button onClick={() => selectedAssets.size > 0 && setShowShareModal(true)} disabled={selectedAssets.size === 0} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
              <Link className="w-4 h-4" /> Share
            </button>
            <div className="relative" ref={addDropdownRef}>
                <button onClick={() => setShowAddDropdown(prev => !prev)} className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 shadow-sm">
                    Add <ChevronDown className="w-4 h-4" />
                </button>
                {showAddDropdown && (
                    <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-lg shadow-2xl border border-slate-200 z-10 animate-in fade-in zoom-in-95">
                       <button onClick={() => {setToastMessage("Simulating file upload..."); setShowAddDropdown(false);}} className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"><Upload className="w-4 h-4"/>Upload file</button>
                       <button onClick={() => {setToastMessage("Simulating folder creation..."); setShowAddDropdown(false);}} className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"><FolderPlus className="w-4 h-4"/>Create folder</button>
                    </div>
                )}
            </div>
          </div>
        </div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
          <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
            <input ref={selectAllCheckboxRef} type="checkbox" onChange={handleSelectAll} className="h-4 w-4 rounded border-slate-400 text-indigo-600 focus:ring-indigo-500" />
            {selectionText}
          </label>
          <div className="flex items-center gap-2">
            <div className="relative" ref={sortDropdownRef}>
                <button onClick={() => setShowSortDropdown(prev => !prev)} className="flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
                    Modified <ArrowUp className={cn("w-4 h-4 text-slate-500 transition-transform", sortOrder === 'desc' && 'rotate-180')} />
                </button>
                {showSortDropdown && (
                     <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-lg shadow-2xl border border-slate-200 z-10 animate-in fade-in zoom-in-95">
                       <button onClick={() => handleSortChange('name')} className="w-full text-left flex items-center justify-between px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Name {sortBy === 'name' && <CheckCircle2 className="w-4 h-4 text-indigo-600"/>}</button>
                       <button onClick={() => handleSortChange('modified')} className="w-full text-left flex items-center justify-between px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Modified {sortBy === 'modified' && <CheckCircle2 className="w-4 h-4 text-indigo-600"/>}</button>
                    </div>
                )}
            </div>
            <div className="flex items-center p-0.5 bg-slate-100 rounded-md ml-2">
              <button onClick={() => setAssetViewMode('grid')} className={cn("p-1.5 rounded", assetViewMode === 'grid' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-800')}><LayoutGrid className="w-4 h-4" /></button>
              <button onClick={() => setAssetViewMode('list')} className={cn("p-1.5 rounded", assetViewMode === 'list' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-800')}><List className="w-4 h-4" /></button>
            </div>
          </div>
        </div>
        
        {displayedAssets.length === 0 ? (
          <div className="text-center py-16">
            <Folder className="w-16 h-16 text-slate-300 mx-auto mb-4"/>
            <h3 className="text-lg font-semibold text-slate-800">{searchQuery ? 'No results found' : 'This folder is empty'}</h3>
            <p className="text-sm text-slate-500 mt-1">{searchQuery ? 'Try adjusting your search.' : 'Upload a file or create a new folder to get started.'}</p>
          </div>
        ) : assetViewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {displayedAssets.map(item => (
              <div key={item.id} onClick={() => item.type === 'folder' ? handleNavigate(item.id) : handleToggleAsset(item.id)} className={cn("relative p-4 rounded-lg cursor-pointer transition-colors border-2", selectedAssets.has(item.id) ? 'bg-indigo-50 border-indigo-400' : 'bg-slate-50 border-transparent hover:border-slate-300')}>
                {selectedAssets.has(item.id) && <div className="absolute top-2 right-2 w-5 h-5 bg-indigo-600 text-white rounded-full flex items-center justify-center"><CheckCircle2 className="w-3 h-3" /></div>}
                {item.type === 'folder' ? <Folder className="w-12 h-12 text-indigo-400 mb-4" /> : <div className="w-12 h-12 flex items-center justify-center mb-4"><FileIcon type={item.fileType} /></div>}
                <p className="font-semibold text-sm text-slate-800 truncate">{item.name}</p>
                <p className="text-xs text-slate-500">{item.type === 'folder' ? `${item.contents.length} items` : item.size}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
             {displayedAssets.map(item => (
                <div key={item.id} className={cn("p-2 grid grid-cols-12 gap-4 items-center hover:bg-slate-50 rounded-lg", {'bg-indigo-50': selectedAssets.has(item.id)})}>
                    <div className="col-span-6 flex items-center gap-4">
                        <input type="checkbox" checked={selectedAssets.has(item.id)} onChange={() => handleToggleAsset(item.id)} className="ml-2 h-4 w-4 rounded border-slate-400 text-indigo-600 focus:ring-indigo-500" />
                        <div onClick={() => item.type === 'folder' && handleNavigate(item.id)} className={cn("flex items-center gap-3", {'cursor-pointer': item.type === 'folder'})}>
                            {item.type === 'folder' ? <Folder className="w-6 h-6 text-indigo-400" /> : <FileIcon type={item.fileType} />}
                            <span className="font-medium text-sm text-slate-800">{item.name}</span>
                        </div>
                    </div>
                    <div className="col-span-3 text-sm text-slate-500">{item.uploadedBy}</div>
                    <div className="col-span-3 text-sm text-slate-500">{item.modified.toLocaleDateString()}</div>
                </div>
             ))}
          </div>
        )}
      </div>
      {showShareModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 animate-in fade-in duration-300">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowShareModal(false)} />
            <div className="bg-white rounded-2xl p-8 max-w-md w-full relative z-10 shadow-2xl animate-in zoom-in-95 duration-300">
                 <button onClick={() => setShowShareModal(false)} className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"><X className="w-5 h-5" /></button>
                 <h2 className="text-2xl font-bold text-slate-900 mb-3">Share {selectedAssets.size} item(s)</h2>
                 <p className="text-slate-600 mb-6">Anyone with the link can view. You can add specific people or change permissions.</p>
                 <div className="flex gap-2 mb-4">
                    <input type="text" readOnly value="https://superspace.clone/share/aG7zLpQ9" className="flex-1 px-3 py-2 bg-slate-100 border border-slate-300 rounded-lg text-sm text-slate-700" />
                    <button onClick={() => setToastMessage("Link copied!")} className="px-4 py-2 bg-slate-800 text-white rounded-lg text-sm font-semibold">Copy link</button>
                 </div>
                 <button onClick={() => setShowShareModal(false)} className="mt-4 w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors">Done</button>
            </div>
        </div>
      )}
    </div>
  );
};

// Fix: Moved constants outside the component to prevent potential scoping issues with some compilers.
const teamMemberStatusBadgeStyles = {
    'pending': 'bg-amber-100 text-amber-800',
    'active': 'bg-emerald-100 text-emerald-800'
};
const teamMemberStatusBadgeLabels = {
    'pending': 'Pending invite',
    'active': 'Active'
};
const TeamMemberStatusBadge = ({ status }: { status: TeamMember['status'] }) => {
    return (
        <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full", teamMemberStatusBadgeStyles[status])}>
            {teamMemberStatusBadgeLabels[status]}
        </span>
    );
};

const GoogleLogo = () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M22.56 12.25C22.56 11.45 22.49 10.68 22.36 9.93H12V14.4H18.19C17.93 15.75 17.23 16.89 16.2 17.61V20.25H19.92C21.62 18.67 22.56 15.75 22.56 12.25Z" fill="#4285F4"/>
        <path d="M12 23C15.24 23 17.95 21.92 19.92 20.25L16.2 17.61C15.12 18.39 13.71 18.84 12 18.84C9.13 18.84 6.69 16.99 5.85 14.43H2.04V17.16C3.78 20.67 7.56 23 12 23Z" fill="#34A853"/>
        <path d="M5.85 14.43C5.64 13.83 5.53 13.19 5.53 12.5C5.53 11.81 5.64 11.17 5.85 10.57V7.84H2.04C1.32 9.22 1 10.81 1 12.5C1 14.19 1.32 15.78 2.04 17.16L5.85 14.43Z" fill="#FBBC05"/>
        <path d="M12 6.16C13.86 6.16 15.34 6.89 16.43 7.9L19.99 4.41C17.95 2.51 15.24 1 12 1C7.56 1 3.78 3.33 2.04 6.84L5.85 9.57C6.69 7.01 9.13 5.16 12 5.16Z" fill="#EA4335"/>
    </svg>
);

// Fix: Extracted props to an interface for clarity and to prevent potential parsing issues.
interface TeamMembersViewProps {
  members: TeamMember[];
  setToastMessage: (message: string) => void;
}
const TeamMembersView = ({ members, setToastMessage }: TeamMembersViewProps) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [inviteEmails, setInviteEmails] = useState('');
    const [inviteRole, setInviteRole] = useState<TeamMember['role']>('commenter');

    const filteredMembers = useMemo(() => {
        if (!searchQuery) return members;
        const lowerCaseQuery = searchQuery.toLowerCase();
        return members.filter(m => 
            m.name.toLowerCase().includes(lowerCaseQuery) ||
            m.email.toLowerCase().includes(lowerCaseQuery)
        );
    }, [searchQuery, members]);

    const handleInvite = () => {
        if (!inviteEmails) return;
        setToastMessage(`Invited ${inviteEmails.split(',').length} new member(s) as ${inviteRole}s`);
        setInviteEmails('');
    };
    
    return (
        <div className="animate-in fade-in duration-500 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-slate-900">All members ({members.length})</h2>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Search members..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 pr-3 py-2 w-full max-w-xs bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                </div>
                <div className="divide-y divide-slate-100">
                    {filteredMembers.map(member => (
                        <div key={member.id} className="p-4 sm:p-6 grid grid-cols-12 gap-4 items-center">
                            <div className="col-span-12 sm:col-span-5 flex items-center gap-4">
                                <img src={member.avatar} alt={member.name} className="w-10 h-10 rounded-full"/>
                                <div>
                                    <p className="font-semibold text-sm text-slate-800">{member.name}</p>
                                    <p className="text-xs text-slate-500">{member.email}</p>
                                </div>
                            </div>
                            <div className="col-span-6 sm:col-span-3">
                                <TeamMemberStatusBadge status={member.status} />
                            </div>
                            <div className="col-span-6 sm:col-span-3">
                                <select defaultValue={member.role} className="w-full text-sm font-medium border-slate-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50">
                                    <option value="admin">Admin</option>
                                    <option value="commenter">Commenter</option>
                                </select>
                            </div>
                            <div className="col-span-12 sm:col-span-1 flex justify-end">
                                <button className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md">
                                    <Menu className="w-4 h-4 rotate-90" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <aside className="sticky top-24">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-slate-900">Invite by email</h3>
                        <button className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800">
                            <GoogleLogo /> Sync contacts
                        </button>
                    </div>
                    <p className="text-sm text-slate-500 mb-4">Invite co-workers to the team</p>
                    <div className="space-y-3">
                        <textarea
                            value={inviteEmails}
                            onChange={(e) => setInviteEmails(e.target.value)}
                            placeholder="Email, comma separated"
                            rows={2}
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        ></textarea>
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-slate-500">Add as</label>
                            <select 
                                value={inviteRole} 
                                onChange={(e) => setInviteRole(e.target.value as TeamMember['role'])}
                                className="text-sm font-medium border-slate-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                            >
                                <option value="commenter">Commenter</option>
                                <option value="admin">Admin</option>
                            </select>
                            <button onClick={handleInvite} className="flex-1 ml-auto flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 shadow-sm">
                                <Mail className="w-4 h-4"/> Invite
                            </button>
                        </div>
                    </div>
                    <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-between">
                        <p className="text-sm font-medium text-slate-800">Invite by sharing link</p>
                        <button 
                            onClick={() => setToastMessage("Invite link copied to clipboard!")}
                            className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                        >
                            <Copy className="w-4 h-4"/> Copy link
                        </button>
                    </div>
                </div>
            </aside>
        </div>
    );
};


// --- Main Component ---
// Fix: Changed to a named export to resolve module resolution error.
export function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [selectedInspiration, setSelectedInspiration] = useState<InspirationItem | null>(null);
  const [briefInitialData, setBriefInitialData] = useState<{services?: string[], channels?: string[], title?: string, brief?: string} | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>(NOTIFICATIONS);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProjectListExpanded, setIsProjectListExpanded] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projectTemplates, setProjectTemplates] = useState<ProjectTemplate[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<ActiveFilters>({
    status: new Set(),
    type: new Set(),
  });

  const handleFilterToggle = (filterKey: keyof ActiveFilters, value: string) => {
    setActiveFilters(prev => {
      const newSet = new Set(prev[filterKey]);
      if (newSet.has(value as any)) {
        newSet.delete(value as any);
      } else {
        newSet.add(value as any);
      }
      return { ...prev, [filterKey]: newSet };
    });
  };

  const handleClearFilters = () => {
      setActiveFilters({
          status: new Set(),
          type: new Set(),
      });
  };

  const filteredProjects = useMemo(() => {
    let projects = PROJECTS;

    if (activeFilters.status.size > 0) {
      projects = projects.filter(p => activeFilters.status.has(p.status));
    }
    if (activeFilters.type.size > 0) {
      projects = projects.filter(p => activeFilters.type.has(p.type));
    }

    if (!searchQuery) return projects;
    const lowerCaseQuery = searchQuery.toLowerCase();
    return projects.filter(p =>
      p.title.toLowerCase().includes(lowerCaseQuery) ||
      p.id.toLowerCase().includes(lowerCaseQuery)
    );
  }, [searchQuery, activeFilters]);

  const unreadCount = useMemo(() => notifications.filter(n => !n.read).length, [notifications]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) setIsSidebarOpen(false); else setIsSidebarOpen(true);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const handleBriefSubmit = () => setShowSuccessModal(true);

  const handleInspirationClick = (item: InspirationItem) => {
    setSelectedInspiration(item);
    setCurrentView('inspiration-detail');
  };
  
  const handleProjectClick = (project: Project) => {
    setSelectedProject(project);
    setCurrentView('project-detail');
  };

  const handleCreateSimilar = (item: InspirationItem) => {
    setBriefInitialData({ services: item.services, channels: item.channels, title: `Inspired by: ${item.title}`, brief: `Based on the trend: "${item.title}"\n\n${item.description}\n\n` });
    setCurrentView('create-brief');
  };

  const handleStandardCreateClick = () => {
    setBriefInitialData(null);
    setCurrentView('create-brief');
  };
  
  const handleUseTemplate = (template: ProjectTemplate) => {
    setBriefInitialData({ title: template.title, brief: template.brief });
    setCurrentView('create-brief');
  };

  const toggleNotifications = () => setIsNotificationsOpen(prev => !prev);
  
  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({...n, read: true})));
  };

  const handleNotificationClick = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? {...n, read: true} : n));
  };
  
  const toggleProjectList = () => setIsProjectListExpanded(prev => !prev);

  const handleSaveTemplate = (project: Project) => {
    const newTemplate: ProjectTemplate = {
        id: `TPL-${Date.now()}`,
        title: project.title,
        brief: project.brief,
    };
    setProjectTemplates(prev => [...prev, newTemplate]);
    setToastMessage("Project saved as a template!");
  };

  const ProjectViewHeader = () => (
    <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
      <div className="flex items-center gap-4">
        <h1 className="text-3xl font-bold text-slate-900">Projects</h1>
        <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-lg">
          <button
            onClick={() => setCurrentView('dashboard')}
            className={cn("px-3 py-1.5 text-sm font-medium rounded-md transition-colors flex items-center gap-2", currentView === 'dashboard' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-800')}
          >
            <List className="w-4 h-4" /> List
          </button>
          <button
            onClick={() => setCurrentView('calendar')}
            className={cn("px-3 py-1.5 text-sm font-medium rounded-md transition-colors flex items-center gap-2", currentView === 'calendar' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-800')}
          >
            <Calendar className="w-4 h-4" /> Calendar
          </button>
        </div>
      </div>
    </header>
  );

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800">
      {toastMessage && <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />}
      <aside className={cn(
        "bg-white border-r border-slate-200 flex flex-col transition-all duration-300 ease-in-out",
        "fixed lg:relative z-50 lg:z-auto",
        isSidebarOpen ? "w-72" : "w-0 overflow-hidden",
        isMobile && isSidebarOpen ? "inset-0" : ""
      )}>
        <div className="flex-1 flex flex-col p-4 space-y-2 overflow-y-auto">
          <div className="flex items-center justify-between mb-2">
             <div className="flex items-center gap-2">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12.65 18.01H15.76V19.95H8.24V18.01H11.35V5.98C10.29 6.21 9.47 6.89 9.01 7.82L7.49 7.15C8.21 5.75 9.61 4.76 11.35 4.39V4.05H12.65V4.39C14.39 4.76 15.79 5.75 16.51 7.15L15.02 7.82C14.53 6.89 13.71 6.21 12.65 5.98V18.01Z" fill="#1E293B"/>
              </svg>
               <span className="font-bold text-2xl text-slate-900 tracking-tight">Superside</span>
             </div>
          </div>

          <div className="border border-slate-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-500 rounded-md flex items-center justify-center text-white font-bold text-lg">M</div>
                <div>
                  <p className="font-semibold text-sm text-slate-900">Management Team</p>
                  <p className="text-xs text-slate-500">E2E Creative • 10 mem</p>
                </div>
              </div>
              <button className="text-slate-400 hover:text-slate-600 flex"><ChevronLeft className="w-4 h-4" /><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
          
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 mt-4">
              <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">Design Points Balance <CreditCard className="w-3 h-3"/></h3>
              <div className="flex justify-between items-baseline">
                  <span className="font-bold text-2xl text-slate-900">460</span>
                  <span className="text-sm font-medium text-slate-500">/ 2500 DP</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="bg-indigo-600 h-2 rounded-full" style={{width: `${(460/2500)*100}%`}}></div>
              </div>
              <p className="text-xs text-slate-500">
                  <span className="font-semibold text-indigo-600">Pro Points Plan.</span> Renews in 21 days.
              </p>
          </div>

          <nav className="flex-1 space-y-1 mt-4">
            <SidebarItem icon={<LayoutGrid />} label="Projects" active={['dashboard', 'create-brief', 'project-detail', 'calendar'].includes(currentView)} onClick={() => setCurrentView('dashboard')} />
          </nav>
          
          <div className="space-y-1">
            <p className="px-4 pt-4 pb-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">Account</p>
            <SidebarItem icon={<CreditCard />} label="Subscription" active={currentView === 'subscription'} onClick={() => setCurrentView('subscription')} />
            <SidebarItem icon={<PieChart />} label="Usage" active={currentView === 'usage'} onClick={() => setCurrentView('usage')} />
            <SidebarItem icon={<Users />} label="Team Members" active={currentView === 'team-members'} onClick={() => setCurrentView('team-members')} />
            <SidebarItem icon={<FileText />} label="Invoices" active={currentView === 'invoices'} onClick={() => setCurrentView('invoices')} />
            <SidebarItem icon={<Settings />} label="Settings" active={currentView === 'settings'} onClick={() => setCurrentView('settings')} />
            <SidebarItem icon={<Palette />} label="Brand Assets" active={currentView === 'brand-assets'} onClick={() => setCurrentView('brand-assets')} />
          </div>

           <div className="bg-indigo-50 text-indigo-900 rounded-lg p-4 mt-4">
              <h4 className="font-bold mb-1">Invite team members</h4>
              <p className="text-xs mb-3">Add co-workers to your Superside account</p>
              <button className="w-full bg-indigo-600 text-white text-sm font-semibold py-2 rounded-md hover:bg-indigo-700">Invite</button>
          </div>
        </div>
      </aside>

      {isMobile && isSidebarOpen && <div className="fixed inset-0 bg-black/40 z-40" onClick={toggleSidebar}></div>}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200 p-4 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={toggleSidebar} className="lg:hidden p-2 text-slate-500 hover:text-slate-800">
              {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <div className="flex items-center gap-3">
              <button className="p-1.5 text-slate-500 hover:text-slate-800 rounded-md hover:bg-slate-100">
                <ChevronLeft className="w-5 h-5"/>
              </button>
              <h1 className="font-bold text-slate-900">{currentView.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setCurrentView('explore')} className="hidden sm:flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 shadow-sm">
              <Sparkles className="w-4 h-4 text-indigo-500" /> Explore
            </button>
            <button onClick={handleStandardCreateClick} className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 text-white rounded-lg text-sm font-semibold hover:bg-emerald-600 shadow-sm">
              <Plus className="w-4 h-4" /> Create new project
            </button>
            <button onClick={toggleNotifications} className="p-2.5 relative text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-full">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 block h-4 w-4 rounded-full bg-red-500 text-white text-[10px] font-bold leading-4 text-center border-2 border-white">
                  {unreadCount}
                </span>
              )}
            </button>
            <div className="w-9 h-9 rounded-full bg-slate-200 border-2 border-slate-300">
              <img src="https://i.pravatar.cc/40?u=a042581f4e29026704d" alt="User avatar" className="w-full h-full rounded-full object-cover" />
            </div>
          </div>
        </header>
        
        {isNotificationsOpen && (
          <NotificationsDropdown
            notifications={notifications}
            onMarkAllRead={handleMarkAllRead}
            onNotificationClick={handleNotificationClick}
            onClose={() => setIsNotificationsOpen(false)}
          />
        )}

        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {['dashboard', 'calendar'].includes(currentView) && <ProjectViewHeader />}
          {currentView === 'dashboard' && <DashboardView projects={filteredProjects} onCreateClick={handleStandardCreateClick} onProjectClick={handleProjectClick} isProjectListExpanded={isProjectListExpanded} toggleProjectList={toggleProjectList} projectTemplates={projectTemplates} onUseTemplate={handleUseTemplate} />}
          {currentView === 'calendar' && <CalendarView projects={filteredProjects} onCreateClick={handleStandardCreateClick} activeFilters={activeFilters} onFilterToggle={handleFilterToggle} onFilterClear={handleClearFilters} />}
          {currentView === 'explore' && <ExploreView onItemClick={handleInspirationClick} />}
          {currentView === 'inspiration-detail' && selectedInspiration && <InspirationDetailView item={selectedInspiration} onBack={() => setCurrentView('explore')} onCreateSimilar={() => handleCreateSimilar(selectedInspiration)} />}
          {currentView === 'create-brief' && <CreateBriefView onSubmit={handleBriefSubmit} onCancel={() => setCurrentView('dashboard')} initialData={briefInitialData} />}
          {currentView === 'project-detail' && selectedProject && <ProjectDetailView project={selectedProject} onBack={() => setCurrentView('dashboard')} onSaveTemplate={handleSaveTemplate} />}
          {currentView === 'usage' && <UsageView projects={PROJECTS} />}
          {currentView === 'subscription' && <SubscriptionView />}
          {currentView === 'team-members' && <TeamMembersView members={TEAM_MEMBERS} setToastMessage={setToastMessage} />}
          {currentView === 'invoices' && <PlaceholderView title="Invoices" />}
          {currentView === 'settings' && <PlaceholderView title="Settings" />}
          {currentView === 'brand-assets' && <BrandAssetsView setToastMessage={setToastMessage} />}
        </main>
      </div>

      {showSuccessModal && <SuccessModal onClose={() => { setShowSuccessModal(false); setCurrentView('dashboard'); }} />}
    </div>
  );
}

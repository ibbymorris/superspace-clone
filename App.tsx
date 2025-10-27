
import React, { useState, useEffect, useRef } from 'react';
import {
  Bell, Search, Plus, Sparkles, LayoutGrid, Calendar, Users, PieChart, CreditCard, User, Settings, Palette, Video,
  MonitorSmartphone, FileText, PenTool, Megaphone, Globe, Box, Mail, Film, Youtube, Facebook, Instagram, Music2, Link,
  Rocket, CheckCircle2, Menu, X, Filter, Bot, Loader2, Image as ImageIcon, Play, ArrowLeft, Heart, Share2, Eye,
  TrendingUp, Zap, Lightbulb, ExternalLink
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { generateBrief } from './services/geminiService';

// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
type View = 'dashboard' | 'create-brief' | 'explore' | 'inspiration-detail';

interface ServiceOption {
  id: string;
  icon: React.ReactNode;
  title: string;
  tags: string[];
}

interface Project {
  id: string;
  title: string;
  type: string;
  status: 'preparing' | 'in-progress' | 'review';
  dueDate: string;
  icon: React.ReactNode;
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

// --- Data ---
const SERVICES: ServiceOption[] = [
  { id: 'branding', icon: <Palette className="w-8 h-8" />, title: 'Branding & visual identity', tags: ['Improve existing', 'Sales presentations'] },
  { id: 'ai', icon: <Sparkles className="w-8 h-8" />, title: 'AI-enhanced creative (beta)', tags: ['Social media graphics', 'Google banners'] },
  { id: 'marketing', icon: <Megaphone className="w-8 h-8" />, title: 'Digital marketing consulting', tags: ['Templates', 'Graphics'] },
  { id: 'social', icon: <MonitorSmartphone className="w-8 h-8" />, title: 'Digital ads & social media', tags: ['Custom illustration', 'Infographics'] },
  { id: 'video', icon: <Video className="w-8 h-8" />, title: 'Video production', tags: ['Animations', 'Explainer videos'] },
  { id: 'web', icon: <Globe className="w-8 h-8" />, title: 'Web design', tags: ['Improve existing', 'Landing pages'] },
  { id: 'ar', icon: <Box className="w-8 h-8" />, title: 'AR & 3D design', tags: ['Product modeling', 'Filters'] },
  { id: 'presentation', icon: <PieChart className="w-8 h-8" />, title: 'Presentation design', tags: ['Pitch decks', 'Sales decks'] },
  { id: 'email', icon: <Mail className="w-8 h-8" />, title: 'Email design', tags: ['Newsletters', 'Promotions'] },
  { id: 'motion', icon: <Film className="w-8 h-8" />, title: 'Motion design', tags: ['Pre-production', 'Editing'] },
  { id: 'illustration', icon: <PenTool className="w-8 h-8" />, title: 'Illustrations', tags: ['Brand refresh', 'Logos'] },
  { id: 'ebook', icon: <FileText className="w-8 h-8" />, title: 'eBook & digital reports', tags: ['Layout', 'Cover design'] },
];

const CHANNELS = [
  { id: 'youtube', icon: <Youtube className="w-6 h-6" />, label: 'YouTube' },
  { id: 'facebook', icon: <Facebook className="w-6 h-6" />, label: 'Facebook' },
  { id: 'instagram', icon: <Instagram className="w-6 h-6" />, label: 'Instagram' },
  { id: 'tiktok', icon: <Music2 className="w-6 h-6" />, label: 'TikTok' },
  { id: 'website', icon: <Link className="w-6 h-6" />, label: 'Website' },
  { id: 'other', icon: <Rocket className="w-6 h-6" />, label: 'Other' },
];

const RECENT_PROJECTS: Project[] = [
  { id: '789654', title: 'Lawsons Easter Social Media Video', type: 'SOCIAL MEDIA CREATIVE', status: 'preparing', dueDate: 'Due in 11 days', icon: <MonitorSmartphone className="w-6 h-6 text-indigo-600" /> },
  { id: '789653', title: 'URGENT Lorraine Meeting Presentation', type: 'PRESENTATION DESIGN', status: 'in-progress', dueDate: 'Today • 3 days left', icon: <PieChart className="w-6 h-6 text-emerald-500" /> },
  { id: '789652', title: 'Spaceship to Mars Campaign', type: 'MOTION DESIGN', status: 'preparing', dueDate: 'Due in 6 days', icon: <Rocket className="w-6 h-6 text-amber-500" /> },
  { id: '789664', title: 'TPH Brand_Banner_1200x628 Summer', type: 'DIGITAL ADS', status: 'in-progress', dueDate: 'Due in 4 days', icon: <FileText className="w-6 h-6 text-indigo-600" /> },
];

const INSPIRATION_CATEGORIES = [
  '🔥 Trending Now', 'Viral Formats', 'Aesthetic Trends', 'Tech Innovations', 'Seasonal',
  'Social Media', 'Video', 'Branding', 'Web Design'
];

const REAL_WORLD_TRENDS: InspirationItem[] = [
  {
    id: 'trend-1', title: 'The "Fake Out-Of-Home" (FOOH) Stunt', category: 'Viral Formats', trendType: 'Viral', type: 'video',
    likes: 1245, views: '89.4k',
    description: 'Hyper-realistic CGI videos that make it look like your brand is doing an impossible outdoor activation. These generate massive organic shares because users debate if it\'s real or not.',
    trendContext: 'Audiences are ad-blind to standard banners. FOOH (Fake Out-Of-Home) stops the scroll by blurring reality, offering huge organic reach potential without the cost of real physical installations.',
    seenFrom: 'Jacquemus giant bags on wheels, Maybelline mascara on tube trains, Barbie giant doll box in Dubai.',
    services: ['video', 'ar', 'motion'], channels: ['instagram', 'tiktok', 'other']
  },
  {
    id: 'trend-2', title: 'Y2K / Neo-Brutalism Aesthetic', category: 'Aesthetic Trends', trendType: 'Emerging', type: 'image',
    likes: 892, views: '45.2k',
    description: 'A raw, unpolished design style characterized by high contrast, clashing colors, plain backgrounds, and retro computer UI elements. It stands out against the "clean corporate" look.',
    trendContext: 'Gen Z is driving a nostalgia wave for the early internet era. Brands adopting this show they are culturally relevant and willing to take risks.',
    seenFrom: 'Figma renowned redesigns, Gumroad, trending streetwear brands, Spotify Wrapped elements.',
    services: ['web', 'branding', 'social'], channels: ['website', 'instagram']
  },
  {
    id: 'trend-3', title: 'Lo-Fi "Unhinged" Corporate TikToks', category: 'Social Media', trendType: 'Viral', type: 'video',
    likes: 2103, views: '150k+',
    description: 'Ditching the polish for authenticity. Shot on phones, using trending audio, often featuring social media managers as the "face" of the brand with self-aware, slightly chaotic humor.',
    trendContext: 'Consumers trust people, not logos. Breaking the "fourth wall" and acting like a regular user rather than a corporation skyrockets engagement on TikTok and Reels.',
    seenFrom: 'Duolingo Owl, Ryanair, Wendy\'s, countless startup founders building in public.',
    services: ['social', 'video'], channels: ['tiktok', 'instagram', 'youtube']
  },
  {
    id: 'trend-4', title: 'AI-Generated Surrealist Product Shots', category: 'Tech Innovations', trendType: 'Emerging', type: 'image',
    likes: 654, views: '32.1k',
    description: 'Using generative AI to place products in impossible, dreamlike, or hyper-stylized environments that would be too costly or impossible to build physically.',
    trendContext: 'Allows for rapid iteration of wildly creative concepts. It signals innovation and grabs attention through sheer visual novelty.',
    seenFrom: 'Coca-Cola "Masterpiece" campaign, luxury fashion concept art, experimental D2C brands.',
    services: ['ai', 'marketing', 'illustration'], channels: ['instagram', 'website', 'other']
  },
  {
    id: 'trend-5', title: 'The "Wrapped" Style Year-in-Review', category: 'Seasonal', trendType: 'Seasonal', type: 'image',
    likes: 1540, views: '92k',
    description: 'Personalized, highly shareable data visualizations showing a user\'s interaction with your service over the past year. Relies on vibrant, modular graphic design.',
    trendContext: 'Turns your users into your biggest marketing channel at the end of the year. High FOMO (fear of missing out) factor drives new signups.',
    seenFrom: 'Spotify Wrapped, Apple Music Replay, Reddit Recap, nearly every major tech platform.',
    services: ['motion', 'branding', 'social'], channels: ['instagram', 'other']
  },
  {
    id: 'trend-6', title: 'ASMR Product Unboxing & Usage', category: 'Video', trendType: 'Classic', type: 'video',
    likes: 789, views: '54.8k',
    description: 'Sensory-focused video content emphasizing the sounds and textures of packaging and product application. No music, just crisp, satisfying audio.',
    trendContext: 'Provides a visceral, almost physical connection to a product through a screen. Highly effective for luxury, beauty, and tech hardware.',
    seenFrom: 'Apple (iPhone reveals), luxury skincare brands, tech reviewers.',
    services: ['video', 'social'], channels: ['youtube', 'tiktok', 'instagram']
  }
];

// --- Sub-components ---
// FIX: Changed icon prop type to React.ReactElement to ensure it's a cloneable element, resolving a TypeScript error.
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

// --- Views ---

const DashboardView = ({ onViewChange, onCreateClick }: { onViewChange: (view: View) => void, onCreateClick: () => void }) => (
  <div className="animate-in fade-in duration-500">
    <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
      <h1 className="text-3xl font-bold text-slate-900">Projects</h1>
      <div className="flex items-center gap-3 w-full md:w-auto">
        <div className="relative flex-1 md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" placeholder="Search project ID or name" className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm" />
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 shadow-sm">
          <Filter className="w-4 h-4" /> Filter
        </button>
      </div>
    </header>
    <section className="mb-10">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Popular Projects</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <div onClick={onCreateClick} className="bg-white rounded-2xl p-1.5 shadow-sm border border-slate-200 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-md group">
          <MediaPlaceholder type="video" className="h-40 w-full" />
          <div className="p-4"><h3 className="font-bold text-slate-900 mb-2 line-clamp-1">Testimonial Video Edit</h3><div className="flex items-center gap-2 mb-3"><span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">from 10 hours</span></div><p className="text-sm text-slate-500">Boost performance with social proof</p></div>
        </div>
        <PopularProjectCard icon={<Palette className="w-8 h-8 text-white" />} color="bg-gradient-to-br from-blue-500 to-cyan-500" title="Elevate Customer UI" badge="from 15 hours" badgeColor="bg-indigo-100 text-indigo-700" description="Improve existing designs" onClick={onCreateClick}/>
        <PopularProjectCard icon={<LayoutGrid className="w-8 h-8 text-white" />} color="bg-gradient-to-br from-amber-400 to-orange-500" title="Landing Page Optimization" badge="from 10 hours" badgeColor="bg-amber-100 text-amber-800" description="Improve top priority pages" onClick={onCreateClick} />
        <PopularProjectCard icon={<FileText className="w-8 h-8 text-white" />} color="bg-gradient-to-br from-pink-500 to-rose-500" title="Marketing Assets" badge="from 5 hours" badgeColor="bg-emerald-100 text-emerald-700" description="Create on-brand collateral" onClick={onCreateClick} />
      </div>
    </section>
    <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
        <h2 className="font-semibold text-slate-800">Active Projects</h2><button className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">View all</button>
      </div>
      <div className="divide-y divide-slate-100">
        {RECENT_PROJECTS.map((project) => (
          <div key={project.id} className="p-4 sm:px-6 hover:bg-slate-50 transition-colors cursor-pointer flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">{project.icon}</div>
            <div className="flex-1 min-w-0"><h3 className="text-sm font-semibold text-slate-900 truncate">{project.title}</h3><p className="text-xs text-slate-500 mt-0.5">{project.id} • {project.type}</p></div>
            <div className="hidden sm:flex flex-col items-end shrink-0 gap-2"><StatusBadge status={project.status} /><span className="text-xs text-slate-500 font-medium">{project.dueDate}</span></div>
          </div>
        ))}
      </div>
    </section>
  </div>
);

const InspirationCard = ({ item, onClick }: { item: InspirationItem, onClick: () => void }) => (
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

const ServiceOptionCard = ({ option, isSelected, onSelect }: { option: ServiceOption, isSelected: boolean, onSelect: () => void }) => (
  <button onClick={onSelect} className={cn("bg-white rounded-xl p-6 text-left border-2 transition-all duration-200 relative w-full h-full flex flex-col", isSelected ? "border-indigo-500 ring-2 ring-indigo-200" : "border-slate-200 hover:border-slate-300")}>
    {isSelected && (<div className="absolute top-3 right-3 w-6 h-6 bg-indigo-500 text-white rounded-full flex items-center justify-center"><CheckCircle2 className="w-4 h-4" /></div>)}
    <div className="text-indigo-600 mb-4">{option.icon}</div><h3 className="font-bold text-slate-900 mb-2 flex-1">{option.title}</h3>
    <div className="flex flex-wrap gap-1.5">{option.tags.map(tag => (<span key={tag} className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{tag}</span>))}</div>
  </button>
);

const ChannelOptionCard = ({ icon, label, isSelected, onSelect }: { icon: React.ReactNode, label: string, isSelected: boolean, onSelect: () => void }) => (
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

const CreateBriefView = ({ onSubmit, onCancel, initialData }: { onSubmit: () => void, onCancel: () => void, initialData: {services: string[], channels: string[], title?: string} | null }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set());
  const [selectedChannels, setSelectedChannels] = useState<Set<string>>(new Set());
  const [projectTitle, setProjectTitle] = useState('');
  const [briefText, setBriefText] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const briefTextAreaRef = useRef<HTMLTextAreaElement>(null);
  
  useEffect(() => {
    if (initialData) {
      setSelectedServices(new Set(initialData.services));
      setSelectedChannels(new Set(initialData.channels));
      setProjectTitle(initialData.title || '');
    }
  }, [initialData]);

  const toggleSelection = <T,>(setter: React.Dispatch<React.SetStateAction<Set<T>>>, item: T) => {
    setter(prev => { const newSet = new Set(prev); newSet.has(item) ? newSet.delete(item) : newSet.add(item); return newSet; });
  };
  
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
      {currentStep === 1 && (<section className="animate-in fade-in duration-300"><BriefStepHeader current={1} total={3} title="What services do you need?" subtitle="Select one or more. You can always add more later." /><div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">{SERVICES.map(service => (<ServiceOptionCard key={service.id} option={service} isSelected={selectedServices.has(service.id)} onSelect={() => toggleSelection(setSelectedServices, service.id)}/>))}</div></section>)}
      {currentStep === 2 && (<section className="animate-in fade-in duration-300"><BriefStepHeader current={2} total={3} title="Where will this be used?" subtitle="Choose the primary channels for this project." /><div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">{CHANNELS.map(channel => (<ChannelOptionCard key={channel.id} icon={channel.icon} label={channel.label} isSelected={selectedChannels.has(channel.id)} onSelect={() => toggleSelection(setSelectedChannels, channel.id)}/>))}</div></section>)}
      {currentStep === 3 && (<section className="animate-in fade-in duration-300"><BriefStepHeader current={3} total={3} title="Tell us about your project" subtitle="The more detail, the better. You can also use our AI assistant to get started." /><div className="space-y-6"><div><label htmlFor="projectTitle" className="text-sm font-medium text-slate-700 mb-1 block">Project Title</label><input type="text" id="projectTitle" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} placeholder="e.g. Q4 Social Media Campaign" className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"/></div><div className="bg-slate-50 border border-slate-200 rounded-xl p-5"><div className="flex items-start gap-3"><div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center shrink-0 mt-1"><Bot className="w-5 h-5" /></div><div><h4 className="font-bold text-slate-800">Brief Assistant (AI)</h4><p className="text-sm text-slate-500 mb-3">Not sure where to start? Describe your idea in simple terms.</p><div className="flex gap-2"><input type="text" value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder="e.g., social campaign for eco-sneakers" className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"/><button onClick={handleGenerateBrief} disabled={isGenerating || !aiPrompt} className="px-4 py-2 bg-slate-800 text-white rounded-lg text-sm font-semibold flex items-center gap-2 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors">{isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} Generate</button></div></div></div></div><div><label htmlFor="briefText" className="text-sm font-medium text-slate-700 mb-1 block">Your Brief</label><textarea id="briefText" ref={briefTextAreaRef} value={briefText} onInput={handleTextareaInput} onChange={(e) => setBriefText(e.target.value)} placeholder="Describe your project goals, target audience, key messages, deliverables, and any other important details..." className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm min-h-[150px] resize-none overflow-hidden"/></div></div></section>)}
      <div className="mt-12 pt-6 border-t border-slate-200 flex justify-between items-center">
        <div>{currentStep > 1 && (<button onClick={() => setCurrentStep(prev => prev - 1)} className="px-5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50">Back</button>)}</div>
        <div>{currentStep < 3 ? (<button onClick={() => setCurrentStep(prev => prev + 1)} disabled={(currentStep === 1 && selectedServices.size === 0) || (currentStep === 2 && selectedChannels.size === 0)} className="px-8 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed">Next</button>) : (<button onClick={onSubmit} disabled={!projectTitle || !briefText} className="px-8 py-2.5 bg-emerald-500 text-white rounded-lg text-sm font-semibold hover:bg-emerald-600 disabled:bg-emerald-300 disabled:cursor-not-allowed">Submit Brief</button>)}</div>
      </div>
    </div>
  );
};

// --- Main Component ---
export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [selectedInspiration, setSelectedInspiration] = useState<InspirationItem | null>(null);
  const [briefInitialData, setBriefInitialData] = useState<{services: string[], channels: string[], title?: string} | null>(null);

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

  const handleCreateSimilar = (item: InspirationItem) => {
    setBriefInitialData({ services: item.services, channels: item.channels, title: `Spinoff of trending concept: ${item.title}` });
    setCurrentView('create-brief');
  };

  const handleStandardCreateClick = () => {
    setBriefInitialData(null);
    setCurrentView('create-brief');
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100">
      <header className="h-16 bg-slate-900 text-white fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 lg:px-6 shadow-md">
        <div className="flex items-center gap-4">
          <button onClick={toggleSidebar} className="lg:hidden p-2 hover:bg-slate-800 rounded-md"><Menu className="w-6 h-6" /></button>
          <div className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center"><svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg></div>
            <span>Superside</span>
          </div>
        </div>
        <div className="flex items-center gap-3 lg:gap-6">
          <button onClick={() => setCurrentView('explore')} className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors"><TrendingUp className="w-4 h-4" />Trends & Inspiration</button>
          <button onClick={handleStandardCreateClick} className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"><Plus className="w-4 h-4" /><span className="hidden sm:inline">Create project</span></button>
          <div className="relative cursor-pointer"><Bell className="w-6 h-6 text-slate-300 hover:text-white transition-colors" /><span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold">12</span></div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center text-sm font-bold cursor-pointer ring-2 ring-slate-900 hover:ring-indigo-400 transition-all">JD</div>
        </div>
      </header>

      <div className="flex pt-16 min-h-screen">
        {isMobile && isSidebarOpen && (<div className="fixed inset-0 bg-slate-900/50 z-40" onClick={() => setIsSidebarOpen(false)}/>)}
        <aside className={cn("fixed lg:sticky top-16 left-0 h-[calc(100vh-4rem)] w-72 bg-white border-r border-slate-200 z-40 overflow-y-auto transition-transform duration-300 ease-in-out", isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0 lg:w-0 lg:opacity-0 lg:overflow-hidden", !isMobile && isSidebarOpen && "lg:w-72 lg:translate-x-0 lg:opacity-100")}>
          <div className="p-6 flex flex-col h-full">
            <div className="mb-8"><h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Management Team</h3><p className="text-sm text-slate-600 font-medium">EG Creative • 25 hr plan</p></div>
            <nav className="flex-1 space-y-1">
              <SidebarItem icon={<LayoutGrid />} label="Projects" active={currentView === 'dashboard'} onClick={() => { setCurrentView('dashboard'); if(isMobile) setIsSidebarOpen(false); }} />
              <SidebarItem icon={<Calendar />} label="Calendar" onClick={() => {}} /><SidebarItem icon={<Users />} label="Team Members" onClick={() => {}} /><SidebarItem icon={<PieChart />} label="Usage" onClick={() => {}} /><SidebarItem icon={<CreditCard />} label="Invoices" onClick={() => {}} />
              <div className="pt-4 mt-4 border-t border-slate-100"><SidebarItem icon={<User />} label="User profile" onClick={() => {}} /><SidebarItem icon={<Settings />} label="Settings" onClick={() => {}} /><SidebarItem icon={<Palette />} label="Brand Assets" onClick={() => {}} /></div>
            </nav>
            <div className="mt-auto pt-6"><div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-xl p-5 text-white shadow-lg shadow-indigo-200"><h3 className="text-xs font-bold opacity-80 mb-2 tracking-wider">HOURS BALANCE</h3><div className="flex justify-between items-end mb-3"><span className="text-2xl font-bold leading-none">46 <span className="text-base font-normal opacity-80">/ 250 h</span></span><span className="text-xs font-medium bg-white/20 px-2 py-0.5 rounded-full">Available</span></div><div className="h-2 bg-indigo-950/30 rounded-full overflow-hidden"><div className="h-full bg-white rounded-full w-[46%]" /></div></div></div>
          </div>
        </aside>

        <main className={cn("flex-1 transition-all duration-300 ease-in-out", isSidebarOpen && !isMobile ? "lg:ml-0" : "")}>
          <div className="p-6 lg:p-10 max-w-7xl mx-auto">
            {currentView === 'dashboard' && <DashboardView onViewChange={setCurrentView} onCreateClick={handleStandardCreateClick} />}
            {currentView === 'create-brief' && (<CreateBriefView onSubmit={handleBriefSubmit} onCancel={() => setCurrentView('dashboard')} initialData={briefInitialData}/>)}
            {currentView === 'explore' && <ExploreView onItemClick={handleInspirationClick} />}
            {currentView === 'inspiration-detail' && selectedInspiration && (<InspirationDetailView item={selectedInspiration} onBack={() => setCurrentView('explore')} onCreateSimilar={() => handleCreateSimilar(selectedInspiration)}/>)}
          </div>
        </main>
      </div>

      {showSuccessModal && (<SuccessModal onClose={() => { setShowSuccessModal(false); setCurrentView('dashboard'); }} />)}
    </div>
  );
}

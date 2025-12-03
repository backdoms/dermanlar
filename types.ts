
export type Language = 'az' | 'ru';

export interface PricePoint {
  date: string;
  price: number;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface SEOConfig {
  title?: string;
  description?: string;
  keywords?: string;
}

export interface GlobalSettings {
  logoUrl: string;
  siteName: string;
  defaultSeoTitle: string;
  defaultSeoDesc: string;
}

export interface DrugDetails {
  composition: string;
  dosage: string;
  manufacturer: string;
  contraindications: string; 
  storage: string;
  pharmacology?: string; 
  overdose?: string; 
  specialPopulations?: string; 
}

export interface SideEffectInfo {
  frequency: 'common' | 'rare' | 'very_rare';
  description: string;
}

export interface WarningInfo {
  category: 'pregnancy' | 'allergy' | 'condition' | 'usage' | 'general';
  title: string;
  description: string;
  severity: 'high' | 'medium';
}

export interface Reference {
  sourceName: string;
  url?: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  seo?: SEOConfig;
}

export interface Comment {
  id: string;
  postId: string; 
  userName: string;
  content: string;
  date: string;
  isApproved: boolean;
  adminReply?: string; 
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string; 
  image: string;
  date: string;
  author: string;
  tags: string[];
  seo?: SEOConfig;
}

export interface Review {
  id: string;
  drugId: string;
  userName: string;
  rating: number; 
  comment: string;
  date: string;
  isApproved: boolean;
  lang: Language;
}

export interface Drug {
  id: string;
  categoryId: string; 
  slug: string;
  name: string;
  inn: string; 
  image: string;
  shortDescription: string;
  humanDescription: string;
  targetAudience: ('infant' | 'pregnant' | 'elderly' | 'adult')[];
  faqs: FAQ[];
  details: DrugDetails;
  priceHistory: PricePoint[];
  alternatives: string[]; 
  interactions: {
    safe: string[];
    unsafe: string[];
  };
  sideEffects: SideEffectInfo[];
  warnings: WarningInfo[];
  references: Reference[];
  isStub?: boolean; 
  createdAt?: number;
  seo?: SEOConfig;
}

export interface StaticPageContent {
  id: string; 
  title: string;
  content: string;
  seo?: SEOConfig;
}

export interface AdSettings {
  home_top: boolean;
  home_middle: boolean;
  drug_sidebar: boolean;
}

export interface Translation {
  searchPlaceholder: string;
  homeTitle: string;
  homeSubtitle: string;
  readMore: string;
  checkInteractions: string;
  officialInstructions: string;
  alternatives: string;
  priceHistory: string;
  medicalDisclaimer: string;
  askAI: string;
  aiResponse: string;
  loading: string;
  sideEffectsTitle: string;
  contraindicationsTitle: string;
  referencesTitle: string;
  freqCommon: string;
  freqRare: string;
  freqVeryRare: string;
  categories: string;
  allCategories: string;
  adminPanel: string;
  generateContent: string;
  blogTitle: string;
  allBlogs: string;
  reviewsTitle: string;
  writeReview: string;
  submitReview: string;
  yourName: string;
  yourReview: string;
  reviewPending: string;
  adSpace: string;
  aboutUs: string;
  contactUs: string;
  privacyPolicy: string;
  termsOfService: string;
  legalDisclaimer: string;
  quickLinks: string;
  connectWithUs: string;
  newsletter: string;
  subscribe: string;
  emailPlaceholder: string;
  whyChooseUs: string;
  statsDrugs: string;
  statsUsers: string;
  statsReviews: string;
  loginTitle: string;
  loginButton: string;
  accessDenied: string;
  commentsTitle: string;
  writeComment: string;
  commentPending: string;
  adminReply: string;
  moderationQueue: string;
  approve: string;
  reject: string;
  reply: string;
  newArrivals: string;
  healthTips: string;
  featuredCategories: string;
  pharmacology: string;
  overdose: string;
  specialPopulations: string;
  dosageRegimen: string;
  mostSearched: string;
  adManager: string;
  staticPageEditor: string;
}

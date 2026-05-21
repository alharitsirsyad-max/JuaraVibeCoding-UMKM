export interface BusinessInput {
  businessName: string;
  businessType: string;
  products: any[];
  targetMarket: string;
  location: string;
  whatsapp: string;
  advantage: string;
  stylePreference: 'modern' | 'elegan' | 'colorful' | 'minimalis';
  goal: 'order-whatsapp' | 'katalog' | 'booking' | 'branding';
}

export interface AIAnalysis {
  brandName: string;
  slogan: string;
  targetSegment: string;
  tone: string;
  usp: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  templateId: 'kuliner-modern' | 'kuliner-klasik' | 'jasa-profesional' | 'produk-fashion' | 'produk-elektronik' | 'toko-umum' | string;
  seoKeywords: string[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  image?: string;
}

export interface WebsiteData {
  meta: {
    title: string;
    description: string;
  };
  hero: {
    headline: string;
    subheadline: string;
    ctaText: string;
    image?: string;
  };
  products: Product[];
  about: {
    title: string;
    body: string;
    image?: string;
  };
  faq: {
    question: string;
    answer: string;
  }[];
  contact: {
    whatsapp: string;
    address: string;
    hours: string;
    instagram: string;
  };
  footer: {
    tagline: string;
  };
}

export interface Project {
  id: string;
  userId: string;
  status: 'draft' | 'generated' | 'published';
  businessInput?: BusinessInput;
  aiAnalysis?: AIAnalysis;
  websiteData?: WebsiteData;
  publishedUrl?: string;
  templateId?: string;
  createdAt: number;
  updatedAt: number;
}

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatIDR = (price: string) => {
  const num = parseInt(price.replace(/[^0-9]/g, ''));
  if (isNaN(num)) return price;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
};

export function detectBusinessCategory(businessType: string = '', products: string[] = []): string {
  const typeLower = businessType.toLowerCase();
  const prodsLower = products.map(p => p.toLowerCase()).join(' ');
  const combined = `${typeLower} ${prodsLower}`;

  const keywords: Record<string, string[]> = {
    kuliner: ['makanan', 'minuman', 'warung', 'resto', 'cafe', 'kopi', 'bakso', 'mie', 'nasi', 'catering', 'kue', 'kuliner', 'sate', 'ayam', 'es teh', 'jus', 'piring', 'hidangan', 'kopi', 'warung'],
    elektronik: ['elektronik', 'gadget', 'hp', 'laptop', 'komputer', 'tv', 'ac', 'kulkas', 'ponsel', 'phone', 'charger', 'speaker', 'mouse', 'keyboard'],
    fashion: ['baju', 'pakaian', 'fashion', 'hijab', 'sepatu', 'tas', 'aksesoris', 'distro', 'kaos', 'butik', 'busana', 'gamis', 'celana', 'rok', 'jaket'],
    jasa: ['servis', 'reparasi', 'bengkel', 'laundry', 'salon', 'barbershop', 'jasa', 'les', 'kursus', 'pijat', 'konsultasi', 'terapi', 'konstruksi'],
    kesehatan: ['apotek', 'klinik', 'vitamin', 'herbal', 'skincare', 'kosmetik', 'obat', 'sehat', 'dokter', 'perawatan']
  };

  for (const [cat, keys] of Object.entries(keywords)) {
    if (keys.some(key => combined.includes(key))) {
      return cat;
    }
  }

  return 'toko-umum';
}

export const SECTION_LABELS = {
  kuliner: { products: 'Menu Pilihan', cta: 'Pesan Sekarang', contact: 'Lokasi & Jam Buka' },
  elektronik: { products: 'Produk Unggulan', cta: 'Lihat Produk', contact: 'Hubungi Kami' },
  fashion: { products: 'Koleksi Terbaru', cta: 'Belanja Sekarang', contact: 'Temukan Kami' },
  jasa: { products: 'Layanan Kami', cta: 'Hubungi Sekarang', contact: 'Lokasi Kami' },
  kesehatan: { products: 'Produk Kami', cta: 'Konsultasi Gratis', contact: 'Kunjungi Kami' },
  'toko-umum': { products: 'Produk Kami', cta: 'Order Sekarang', contact: 'Hubungi Kami' },
};

export function getSectionLabels(category: string) {
  return SECTION_LABELS[category as keyof typeof SECTION_LABELS] || SECTION_LABELS['toko-umum'];
}

export function getProductPlaceholder(category: string): string {
  switch (category) {
    case 'kuliner':
      return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600";
    case 'elektronik':
      return "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600";
    case 'fashion':
      return "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=600";
    case 'jasa':
      return "https://images.unsplash.com/photo-1454165833767-027ffea9e778?auto=format&fit=crop&q=80&w=600";
    case 'kesehatan':
      return "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&q=80&w=600";
    default:
      return "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600";
  }
}


import React, { useState } from 'react';
import { WebsiteData, AIAnalysis } from "../types";
import { formatIDR, getSectionLabels, detectBusinessCategory, getProductPlaceholder } from "../lib/utils";
import { MessageCircle, MapPin, Clock, Instagram, Star, ShoppingCart, Eye } from 'lucide-react';

export default function TemplateProdukFashion({ websiteData, colors }: { websiteData: WebsiteData, colors: AIAnalysis['colors'] }) {
  const cat = detectBusinessCategory(colors.text, websiteData.products.map(p => p.name));
  const labels = getSectionLabels(cat);

  const primaryStyle = { color: colors.primary };
  const primaryBgStyle = { backgroundColor: colors.primary, color: colors.background || '#ffffff' };
  const accentStyle = { color: colors.accent };
  const bgStyle = { backgroundColor: colors.background || '#ffffff', color: colors.text || '#121212' };

  // Advanced features: WhatsApp order cart simulator for clothes!
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});

  const incrementQty = (id: string) => {
    setQuantities(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const decrementQty = (id: string) => {
    setQuantities(prev => {
      const val = (prev[id] || 0) - 1;
      if (val <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: val };
    });
  };

  const setProductSize = (id: string, size: string) => {
    setSelectedSizes(prev => ({ ...prev, [id]: size }));
  };

  // Build WA Cart payload message
  const hasItems = Object.keys(quantities).length > 0;
  
  const generateWaMessageUrl = () => {
    let text = `Halo, saya tertarik memesan beberapa produk fashion dari katalog Anda:\n\n`;
    Object.entries(quantities).forEach(([pId, qty]) => {
      const prod = websiteData.products.find(p => p.id === pId);
      if (prod) {
        const size = selectedSizes[pId] || 'All Size';
        text += `- *${prod.name}* (Ukuran: ${size}) x${qty}\n`;
      }
    });
    text += `\nMohon informasi ketersediaan barang. Terima kasih!`;
    return `https://wa.me/${websiteData.contact.whatsapp}?text=${encodeURIComponent(text)}`;
  };

  const heroImgUrl = websiteData.hero.image || "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80";
  const aboutImgUrl = websiteData.about.image || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80";

  return (
    <div className="font-sans min-h-screen antialiased transition-colors duration-300" style={bgStyle}>
      {/* Promobar */}
      <div className="bg-neutral-900 text-white text-xs text-center py-2 px-4 uppercase tracking-widest font-bold">
        🌿 GAYA MINIMALIS & PREMIUM — HUBUNGI KAMI DI WA UNTUK STOK TERBARU
      </div>

      {/* Hero: Editorial Split layout with huge portrait image on the right */}
      <section className="relative min-h-[90vh] flex items-center px-6 md:px-16 py-16 max-w-6xl mx-auto">
        <div className="grid md:grid-cols-12 gap-12 items-center w-full z-10">
          <div className="md:col-span-5 space-y-6 text-left">
            <span className="text-[10px] tracking-[0.25em] font-bold text-neutral-400 block uppercase">EDITORIAL ARCHIVE</span>
            <h1 className="text-4xl md:text-6xl font-serif font-light tracking-tight leading-none text-neutral-950">
              {websiteData.hero.headline}
            </h1>
            <p className="text-sm font-sans text-neutral-500 leading-relaxed font-light max-w-md">
              {websiteData.hero.subheadline}
            </p>
            <div className="pt-4 flex gap-4">
              <a 
                href={`https://wa.me/${websiteData.contact.whatsapp}`}
                className="px-6 py-3 bg-neutral-950 hover:bg-neutral-800 text-white rounded-full font-bold uppercase tracking-wider text-[10px] transition-all" 
                style={primaryBgStyle}
              >
                {websiteData.hero.ctaText || labels.cta}
              </a>
              <a 
                href="#katalog"
                className="px-6 py-3 border border-neutral-350 hover:bg-neutral-50 text-neutral-900 rounded-full font-bold uppercase tracking-wider text-[10px] transition-all"
              >
                Lihat Katalog
              </a>
            </div>
          </div>
          
          <div className="md:col-span-7 flex justify-end">
            <div className="aspect-[3/4] w-full max-w-[450px] bg-neutral-100 rounded-[40px] overflow-hidden shadow-2xl relative">
              <img 
                src={heroImgUrl}
                alt="Editorial Portrait Collection"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover select-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-8 bg-neutral-50 border-b border-neutral-200/50 text-neutral-800 text-sm">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <h4 className="font-bold uppercase tracking-wider text-xs">Desain Orisinil</h4>
            <p className="text-[10px] text-neutral-500">Dibuat dengan pola lokal eksklusif</p>
          </div>
          <div>
            <h4 className="font-bold uppercase tracking-wider text-xs">Jahitan Halus</h4>
            <p className="text-[10px] text-neutral-500">Standar butik profesional dikerjakan teliti</p>
          </div>
          <div>
            <h4 className="font-bold uppercase tracking-wider text-xs">Bahan Premium</h4>
            <p className="text-[10px] text-neutral-500">Paling adem, tebal, &amp; anti luntur nyaman dipakai</p>
          </div>
          <div>
            <h4 className="font-bold uppercase tracking-wider text-xs">Garansi Tukar</h4>
            <p className="text-[10px] text-neutral-500">Bisa komplain jika pesanan tidak pas</p>
          </div>
        </div>
      </section>

      {/* Main Catalog - Asymmetric Grid layout */}
      <section id="katalog" className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs uppercase tracking-widest text-neutral-400 font-bold block mb-2">Our Essentials</span>
          <h2 className="text-3xl md:text-4xl font-serif font-light mb-4 text-neutral-900" style={accentStyle}>{labels.products}</h2>
          <div className="w-12 h-[2px] bg-neutral-900 mx-auto" />
        </div>

        {/* Asymmetric grid: odd indexed or large index columns look different */}
        <div className="grid md:grid-cols-6 gap-8">
          {websiteData.products.map((p, idx) => {
            const qty = quantities[p.id] || 0;
            const chosenSize = selectedSizes[p.id] || 'M';
            const productImgUrl = p.image || getProductPlaceholder('fashion');
            
            // First item or multiples of 4 get col-span-3 for high interest, others get col-span-2 or col-span-3
            const spanClass = (idx % 3 === 0) ? 'md:col-span-3' : 'md:col-span-3';

            return (
              <div key={p.id} className={`${spanClass} flex flex-col justify-between group`}>
                <div>
                  <div className="aspect-[3/4] bg-neutral-100 rounded-3xl overflow-hidden relative shadow-sm border border-neutral-200/40">
                    <img 
                      src={productImgUrl}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent p-6 flex flex-col justify-end">
                      <div className="flex gap-2">
                        {['S', 'M', 'L', 'XL'].map((size) => (
                          <button 
                            key={size}
                            onClick={() => setProductSize(p.id, size)}
                            className={`w-8 h-8 rounded-full border text-xs font-bold transition-all ${
                              chosenSize === size 
                              ? 'bg-neutral-900 text-white border-neutral-900' 
                              : 'bg-white/80 text-neutral-900 border-neutral-300 hover:bg-white'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-between items-start gap-3">
                    <div>
                      <h3 className="text-lg font-serif font-medium text-neutral-900 group-hover:underline">{p.name}</h3>
                      <p className="text-xs text-neutral-500 mt-1">{p.description}</p>
                    </div>
                    <span className="font-bold text-neutral-900 whitespace-nowrap">{formatIDR(p.price)}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-neutral-200/60 flex items-center justify-between">
                  {qty === 0 ? (
                    <button 
                      onClick={() => incrementQty(p.id)}
                      className="w-full py-2.5 rounded-full border border-neutral-900 hover:bg-neutral-900 hover:text-white transition-all text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      Tambah order
                    </button>
                  ) : (
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => decrementQty(p.id)}
                          className="w-8 h-8 rounded-full border border-neutral-400 flex items-center justify-center text-sm font-bold text-neutral-800 hover:bg-neutral-100"
                        >
                          -
                        </button>
                        <span className="font-bold text-sm text-neutral-900">{qty}</span>
                        <button 
                          onClick={() => incrementQty(p.id)}
                          className="w-8 h-8 rounded-full border border-neutral-400 flex items-center justify-center text-sm font-bold text-neutral-800 hover:bg-neutral-100"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-xs font-semibold text-neutral-500 uppercase tracking-widest">
                        Size: {chosenSize}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Floating Checkout Drawer if there are orders! */}
      {hasItems && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white text-neutral-950 border border-neutral-200 p-4 rounded-3xl shadow-2xl z-50 flex items-center gap-6 max-w-md w-[90%] justify-between">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-neutral-900 text-white flex items-center justify-center font-bold text-sm shadow-md">
              {Object.keys(quantities).reduce((acc, currentKey) => acc + (quantities[currentKey] || 0), 0)}
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-neutral-500">Order Anda</p>
              <p className="text-xs text-neutral-600 font-light">Kirim detail pesanan via WhatsApp</p>
            </div>
          </div>
          <a raw-link="true"
            href={generateWaMessageUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-neutral-950 text-white px-5 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider hover:bg-neutral-800 transition-colors flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4 text-emerald-400" />
            Order WA
          </a>
        </div>
      )}

      {/* About Section */}
      <section className="py-24 px-6 bg-neutral-50 border-y border-neutral-100">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div className="relative">
            <div className="aspect-[4/5] bg-neutral-200 rounded-[32px] overflow-hidden shadow-sm">
              <img 
                src={aboutImgUrl} 
                alt="Tentang Butik"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="space-y-6">
            <span className="text-xs uppercase tracking-widest text-neutral-400 font-bold block">Exclusive Brand Story</span>
            <h2 className="text-4xl font-serif text-neutral-900 leading-tight">
              {websiteData.about.title}
            </h2>
            <p className="text-sm font-light leading-relaxed text-neutral-600">
              {websiteData.about.body}
            </p>
            <div className="pt-4 flex gap-6 items-center">
              <span className="text-xs uppercase tracking-widest font-bold text-neutral-800 block">Dukung UMKM Mode Nusantara</span>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-6 max-w-4xl mx-auto">
        <h2 className="text-3xl text-neutral-900 font-serif font-light text-center mb-16">Tanya Jawab Belanja</h2>
        <div className="space-y-4">
          {websiteData.faq.map((item, i) => (
            <details key={i} className="group border border-neutral-200 p-6 rounded-2xl [&_summary::-webkit-details-marker]:hidden bg-white/50 cursor-pointer">
              <summary className="flex justify-between items-center font-medium text-neutral-950 text-base list-none">
                <span>{item.question}</span>
                <span className="transition duration-300 group-open:-rotate-180">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </span>
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-neutral-600 cursor-default">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Bottom info & contact */}
      <section className="py-24 px-6 bg-neutral-950 text-white font-sans max-w-7xl mx-auto rounded-t-[50px]">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-16">
          <div className="space-y-6">
            <span className="text-xs uppercase tracking-widest text-amber-300 font-bold block">Hubungi Tim Kami</span>
            <h2 className="text-4xl font-serif text-white">Butuh bantuan konsultasi pola atau ukuran?</h2>
            <p className="text-sm text-neutral-400 font-light leading-relaxed">
              Tim representatif mode kami siap merespons via WA untuk memandu Anda memilih ukuran yang pas atau custom fitting gratis!
            </p>
          </div>
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <span className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white"><MessageCircle /></span>
              <div>
                <p className="text-[10px] uppercase font-bold text-neutral-400">Hubungi WhatsApp</p>
                <p className="text-lg font-bold">{websiteData.contact.whatsapp}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white"><MapPin /></span>
              <div>
                <p className="text-[10px] uppercase font-bold text-neutral-400">Butik Outlet kami</p>
                <p className="text-sm opacity-90">{websiteData.contact.address}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white"><Clock /></span>
              <div>
                <p className="text-[10px] uppercase font-bold text-neutral-400">Jam Layanan</p>
                <p className="text-sm opacity-90">{websiteData.contact.hours}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-16 text-center text-neutral-500 text-xs border-t border-neutral-100">
        <p className="font-serif italic text-sm text-neutral-700 mb-4">"{websiteData.footer.tagline}"</p>
        <p>© 2026 {websiteData.hero.headline.split(' ').slice(0, 2).join(' ')}. Hak Cipta Butik Dilindungi.</p>
        <p className="text-[10px] mt-1 opacity-70">Powered by UMKM.AI</p>
      </footer>
    </div>
  );
}

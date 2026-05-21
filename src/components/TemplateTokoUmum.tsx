import React from 'react';
import { WebsiteData, AIAnalysis } from "../types";
import { formatIDR, getSectionLabels, detectBusinessCategory, getProductPlaceholder } from "../lib/utils";
import { MessageCircle, MapPin, Clock, Instagram, ShoppingBag, CheckCircle, Phone } from 'lucide-react';

export default function TemplateTokoUmum({ websiteData, colors }: { websiteData: WebsiteData, colors: AIAnalysis['colors'] }) {
  const cat = detectBusinessCategory(colors.text, websiteData.products.map(p => p.name));
  const labels = getSectionLabels(cat);

  const primaryStyle = { color: colors.primary };
  const primaryBgStyle = { backgroundColor: colors.primary, color: colors.background || '#ffffff' };
  const accentStyle = { color: colors.accent };
  const bgStyle = { backgroundColor: colors.background || '#fffffff', color: colors.text || '#1f2937' };

  return (
    <div className="font-sans min-h-screen text-slate-800" style={bgStyle}>
      {/* Friendly banner top */}
      <div className="py-2.5 text-center px-4 text-xs font-semibold uppercase tracking-wider text-white" style={{ backgroundColor: colors.accent }}>
        🌟 Belanja Cepat & Hemat — Pelayanan Ramah Setiap Hari!
      </div>

      {/* Hero: solid-colored centered simplicity */}
      <section className="py-24 px-6 text-center bg-slate-50 border-b border-slate-100 flex flex-col justify-center items-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-green-600 shadow-sm border border-green-200">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight text-slate-900" style={primaryStyle}>
            {websiteData.hero.headline}
          </h1>
          <p className="text-lg text-slate-600 max-w-xl mx-auto font-medium">
            {websiteData.hero.subheadline}
          </p>
          <div className="pt-4">
            <a 
              href={`https://wa.me/${websiteData.contact.whatsapp}`}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-base hover:opacity-90 hover:scale-102 transition-all shadow-lg shadow-emerald-200"
              style={primaryBgStyle}
            >
              <MessageCircle className="w-5 h-5" />
              {websiteData.hero.ctaText || labels.cta}
            </a>
          </div>
        </div>
      </section>

      {/* Selling points */}
      <section className="py-12 bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 px-6 text-left">
          <div className="flex gap-4 items-start">
            <span className="p-3 bg-indigo-50 text-indigo-600 rounded-xl flex-shrink-0"><CheckCircle className="w-5 h-5" /></span>
            <div>
              <h3 className="font-bold text-slate-900 mb-1">Lengkap & Murah</h3>
              <p className="text-sm text-slate-500">Berbagai barang kebutuhan dan harian tersedia dengan harga yang terjangkau.</p>
            </div>
          </div>
          <div className="flex gap-4 items-start border-y md:border-y-0 md:border-x border-slate-100 md:px-8 py-4 md:py-0">
            <span className="p-3 bg-emerald-50 text-emerald-600 rounded-xl flex-shrink-0"><CheckCircle className="w-5 h-5" /></span>
            <div>
              <h3 className="font-bold text-slate-900 mb-1">Kualitas Terjamin</h3>
              <p className="text-sm text-slate-500">Kami selalu menyeleksi produk-produk dari supplier resmi dan asli 100% aman.</p>
            </div>
          </div>
          <div className="flex gap-4 items-start">
            <span className="p-3 bg-amber-50 text-amber-600 rounded-xl flex-shrink-0"><CheckCircle className="w-5 h-5" /></span>
            <div>
              <h3 className="font-bold text-slate-900 mb-1">Pesan via WA</h3>
              <p className="text-sm text-slate-500">Bisa santai order dari rumah, bayar COD atau Transfer, langsung siap dikirim.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Products Grid (Friendly 3-column layout) */}
      <section className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16 space-y-2">
          <span className="text-xs font-bold tracking-widest text-emerald-600 uppercase block">KATALOG BELANJA</span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900" style={accentStyle}>{labels.products}</h2>
          <div className="w-16 h-1 bg-emerald-500/20 mx-auto rounded-full" />
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {websiteData.products.map((p) => {
            const productImgUrl = p.image || getProductPlaceholder('toko-umum');
            return (
              <div key={p.id} className="bg-white border border-slate-100 rounded-3xl overflow-hidden hover:shadow-xl hover:border-slate-200 transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="aspect-square bg-slate-50 relative overflow-hidden">
                    <img 
                      src={productImgUrl}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover select-none"
                    />
                  </div>
                  <div className="p-5 space-y-2">
                    <h3 className="font-bold text-slate-950 text-lg leading-snug">{p.name}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2">{p.description}</p>
                  </div>
                </div>
                
                <div className="p-5 pt-0">
                  <div className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl mb-3">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Harga</span>
                    <span className="font-black text-emerald-600 text-base">{formatIDR(p.price)}</span>
                  </div>
                  
                  <a 
                    href={`https://wa.me/${websiteData.contact.whatsapp}?text=${encodeURIComponent(`Halo! Saya ingin memesan: ${p.name}`)}`}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors text-xs font-bold uppercase tracking-wider"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Pesan via WA
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="aspect-video rounded-3xl overflow-hidden bg-slate-200 border border-slate-100 shadow-md">
            <img 
              src={websiteData.about.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80"} 
              alt="Tentang Kami"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-6 text-left">
            <span className="text-xs font-bold text-emerald-600 uppercase block tracking-wider">TENTANG KAMI</span>
            <h2 className="text-3xl font-extrabold text-slate-900 leading-snug">{websiteData.about.title}</h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {websiteData.about.body}
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 px-6 max-w-4xl mx-auto">
        <h2 className="text-3xl font-extrabold text-center text-slate-900 mb-16">Pertanyaan & Jawaban</h2>
        <div className="space-y-4">
          {websiteData.faq.map((item, i) => (
            <div key={i} className="p-6 bg-white border border-slate-100 rounded-3xl">
              <h4 className="font-bold text-slate-900 mb-1.5 flex gap-2">
                <span className="text-emerald-500 font-extrabold">Q.</span>
                {item.question}
              </h4>
              <p className="text-sm text-slate-600 pl-4">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 px-6 bg-slate-900 text-slate-300">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16">
          <div className="space-y-8 text-left">
            <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold block">INFORMASI KONTAK</span>
            <h2 className="text-4xl font-extrabold text-white">Hubungi {websiteData.hero.headline.split(' ').slice(0, 2).join(' ')}</h2>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <span className="p-3 bg-white/5 rounded-xl text-emerald-400"><Phone /></span>
                <div>
                  <h4 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">WhatsApp</h4>
                  <p className="text-base text-slate-200">{websiteData.contact.whatsapp}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="p-3 bg-white/5 rounded-xl text-emerald-400"><MapPin /></span>
                <div>
                  <h4 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Alamat</h4>
                  <p className="text-base text-emerald-200">{websiteData.contact.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="p-3 bg-white/5 rounded-xl text-emerald-400"><Clock /></span>
                <div>
                  <h4 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Jam Operasional</h4>
                  <p className="text-base text-emerald-200">{websiteData.contact.hours}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="h-[350px] bg-slate-850 rounded-3xl overflow-hidden relative border border-slate-800">
            <iframe 
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              loading="lazy" 
              allowFullScreen 
              src={`https://maps.google.com/maps?q=${encodeURIComponent(websiteData.contact.address)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
              title="Google Maps"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 px-6 text-center border-t border-slate-100 bg-white font-medium text-xs text-slate-400">
        <p className="text-slate-700 italic text-sm mb-4">"{websiteData.footer.tagline}"</p>
        <p className="mb-2">© 2026 {websiteData.hero.headline.split(' ').slice(0, 2).join(' ')}. Hak Cipta Dilindungi.</p>
        <p className="text-[10px] opacity-65">Powered by UMKM.AI</p>
      </footer>
    </div>
  );
}

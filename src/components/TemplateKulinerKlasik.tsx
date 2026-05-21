import React from 'react';
import { WebsiteData, AIAnalysis } from "../types";
import { formatIDR, getSectionLabels, detectBusinessCategory, getProductPlaceholder } from "../lib/utils";
import { MessageCircle, MapPin, Clock, Instagram, Coffee, Heart } from 'lucide-react';

export default function TemplateKulinerKlasik({ websiteData, colors }: { websiteData: WebsiteData, colors: AIAnalysis['colors'] }) {
  const cat = detectBusinessCategory(colors.text, websiteData.products.map(p => p.name));
  const labels = getSectionLabels(cat);

  const primaryStyle = { color: colors.primary };
  const primaryBgStyle = { backgroundColor: colors.primary, color: colors.background || '#ffffff' };
  const accentStyle = { color: colors.accent };
  const bgStyle = { backgroundColor: colors.background || '#FAF6F0', color: colors.text || '#2D2424' };
  
  const heroImgUrl = websiteData.hero.image || "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80";
  const aboutImgUrl = websiteData.about.image || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80";

  return (
    <div className="font-serif min-h-screen" style={bgStyle}>
      {/* Wooden / Classic Top Bar Accent */}
      <div className="h-2 w-full" style={{ backgroundColor: colors.accent }} />

      {/* Hero Header - Split layout as requested */}
      <section className="relative min-h-[85vh] flex items-center px-6 py-16 max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center w-full z-10">
          <div className="space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-stone-100 text-stone-800 border border-stone-200 text-xs font-sans font-bold uppercase tracking-wider">
              <Coffee className="w-4 h-4 text-amber-700" />
              Cita Rasa Tradisional Nusantara
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight" style={primaryStyle}>
              {websiteData.hero.headline}
            </h1>
            <p className="text-lg font-sans leading-relaxed text-stone-600">
              {websiteData.hero.subheadline}
            </p>
            <div className="pt-2">
              <a 
                href={`https://wa.me/${websiteData.contact.whatsapp}`}
                className="inline-flex items-center gap-3 px-8 py-3.5 rounded-xl font-sans font-bold text-base hover:shadow-lg transition-transform hover:-translate-y-0.5" 
                style={primaryBgStyle}
              >
                <MessageCircle className="w-5 h-5 flex-shrink-0" />
                {websiteData.hero.ctaText || labels.cta}
              </a>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-8 border-stone-100/80 bg-stone-50">
              <img 
                src={heroImgUrl}
                alt="Representative Heritage Food dish"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover select-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Brand USP */}
      <section className="py-12 bg-stone-150/40 border-y border-stone-200/40 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center font-sans">
          <div className="p-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4 text-amber-800 border border-amber-100">
              <Heart className="w-6 h-6 text-amber-700" />
            </div>
            <h3 className="font-bold text-stone-800 mb-1">Resep Warisan</h3>
            <p className="text-xs text-stone-600">Dibuat dengan rempah asli & cara pembuatan tradisional yang dijaga kualitasnya.</p>
          </div>
          <div className="p-4 border-y md:border-y-0 md:border-x border-stone-250">
            <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4 text-emerald-800 border border-emerald-100">
              <span className="font-bold text-emerald-700 text-lg">100%</span>
            </div>
            <h3 className="font-bold text-stone-800 mb-1">Halal & Higienis</h3>
            <p className="text-xs text-stone-600">Bahan segar premium dimasak harian bebas pengawet buatan.</p>
          </div>
          <div className="p-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4 text-amber-800 border border-amber-100">
              <Clock className="w-6 h-6 text-amber-700" />
            </div>
            <h3 className="font-bold text-stone-800 mb-1">Penyajian Cepat</h3>
            <p className="text-xs text-stone-600">Selalu hangat dan siap saji untuk memanjakan santapan Anda sekeluarga.</p>
          </div>
        </div>
      </section>

      {/* Products & Menu Section - Vertical elegant restaurant list layout! */}
      <section className="py-24 px-6 max-w-4xl mx-auto">
        <div className="text-center mb-16 space-y-3">
          <span className="text-xs font-sans tracking-widest uppercase text-stone-500">Sajian Istimewa</span>
          <h2 className="text-4xl font-bold italic" style={accentStyle}>{labels.products}</h2>
          <div className="w-16 h-1 bg-amber-800/20 mx-auto rounded" />
        </div>

        <div className="space-y-8 font-sans">
          {websiteData.products.map((p) => {
            const productImgUrl = p.image || getProductPlaceholder('kuliner');
            return (
              <div key={p.id} className="bg-transparent border-b border-dashed border-stone-300 pb-8 flex flex-col md:flex-row gap-6 items-center">
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-stone-100 flex-shrink-0 shadow-sm border border-stone-200">
                  <img 
                    src={productImgUrl}
                    alt={p.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 space-y-2 text-center md:text-left">
                  <div className="flex flex-col md:flex-row justify-between items-center md:items-baseline gap-2">
                    <h3 className="text-xl font-extrabold text-stone-900">{p.name}</h3>
                    <span className="font-black text-amber-800 text-lg leading-none whitespace-nowrap">{formatIDR(p.price)}</span>
                  </div>
                  <p className="text-xs text-stone-500 leading-relaxed line-clamp-2 max-w-xl">{p.description}</p>
                </div>
                <div className="flex-shrink-0">
                  <a 
                    href={`https://wa.me/${websiteData.contact.whatsapp}?text=${encodeURIComponent(`Halo! Saya ingin memesan: ${p.name}`)}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-amber-850 text-amber-900 bg-amber-50 hover:bg-amber-100 rounded-xl transition-colors text-xs font-bold uppercase tracking-wider"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    PESAN
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 px-6 bg-stone-100/40 border-y border-stone-200/20">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div className="relative">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-xl border-4 border-white">
              <img 
                src={aboutImgUrl} 
                alt="Warisan Klasik"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-6 bg-amber-800 text-stone-50 p-6 rounded-2xl shadow-lg hidden md:block max-w-[200px]">
              <p className="text-xs font-sans tracking-wide uppercase opacity-75 mb-1">Cita Rasa</p>
              <p className="text-sm font-bold">Dimasak Dengan Penuh Cinta & Kebanggaan</p>
            </div>
          </div>
          <div className="space-y-6">
            <span className="text-xs font-sans tracking-widest uppercase" style={primaryStyle}>Kisah Kami</span>
            <h2 className="text-3xl md:text-4xl font-bold italic">{websiteData.about.title}</h2>
            <p className="text-base text-stone-700 leading-relaxed font-sans">
              {websiteData.about.body}
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 px-6 max-w-4xl mx-auto font-sans">
        <h2 className="text-3xl md:text-4xl font-bold italic text-center mb-16 font-serif">Pertanyaan Umum</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {websiteData.faq.map((item, i) => (
            <div key={i} className="p-6 bg-stone-50 rounded-2xl border border-stone-200/50">
              <h4 className="font-bold text-stone-900 mb-2 flex gap-2">
                <span className="text-amber-800 font-serif italic text-lg leading-none">Q.</span>
                {item.question}
              </h4>
              <p className="text-sm text-stone-600 pl-4">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 px-6 bg-stone-900 text-stone-100 font-sans">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16">
          <div className="space-y-8">
            <span className="text-xs uppercase tracking-widest text-amber-500 font-bold block">Lokasi & Jam Operasional</span>
            <h2 className="text-4xl font-bold font-serif italic text-white md:text-5xl">Mampir yuk!</h2>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <span className="p-3.5 bg-white/5 rounded-xl text-amber-500"><MessageCircle /></span>
                <div>
                  <h4 className="text-stone-400 text-xs font-bold uppercase tracking-widest mb-1">WhatsApp</h4>
                  <p className="text-lg font-bold">{websiteData.contact.whatsapp}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="p-3.5 bg-white/5 rounded-xl text-amber-500"><MapPin /></span>
                <div>
                  <h4 className="text-stone-400 text-xs font-bold uppercase tracking-widest mb-1">Alamat Utama</h4>
                  <p className="text-lg">{websiteData.contact.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="p-3.5 bg-white/5 rounded-xl text-amber-500"><Clock /></span>
                <div>
                  <h4 className="text-stone-400 text-xs font-bold uppercase tracking-widest mb-1">Jam Operasional</h4>
                  <p className="text-lg">{websiteData.contact.hours}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="h-[400px] bg-stone-800 rounded-3xl overflow-hidden shadow-2xl relative border border-stone-700/50">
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
      <footer className="py-16 px-6 text-center border-t border-stone-200 bg-stone-50 font-sans text-sm text-stone-500">
        <p className="font-serif italic text-lg text-stone-700 mb-4">"{websiteData.footer.tagline}"</p>
        <p className="mb-2">© 2026 {websiteData.hero.headline.split(' ').slice(0, 2).join(' ')}. Seluruh hak cipta dilindungi undang-undang.</p>
        <p className="text-xs opacity-65">Powered by UMKM.AI</p>
      </footer>
    </div>
  );
}

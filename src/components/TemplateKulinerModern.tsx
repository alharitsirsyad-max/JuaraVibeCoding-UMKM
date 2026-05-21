import React from 'react';
import { WebsiteData, AIAnalysis } from "../types";
import { formatIDR, getSectionLabels, detectBusinessCategory, getProductPlaceholder } from "../lib/utils";
import { MessageCircle, MapPin, Clock, Instagram, ChevronRight } from 'lucide-react';

export default function TemplateKulinerModern({ websiteData, colors }: { websiteData: WebsiteData, colors: AIAnalysis['colors'] }) {
  const cat = detectBusinessCategory(colors.text, websiteData.products.map(p => p.name));
  const labels = getSectionLabels(cat);

  const primaryStyle = { color: colors.primary };
  const primaryBgStyle = { backgroundColor: colors.primary, color: '#ffffff' };
  const accentStyle = { color: colors.accent };
  const bgStyle = { backgroundColor: colors.background, color: colors.text };

  const heroImgUrl = websiteData.hero.image || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80";

  return (
    <div className="font-sans min-h-screen" style={bgStyle}>
      {/* Hero */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden px-6">
        <div className="absolute inset-0 bg-black z-0">
          <img 
            src={heroImgUrl}
            alt="Hero Background"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/70" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10 text-white space-y-8">
          <h1 className="text-5xl md:text-8xl font-serif italic font-black tracking-tight leading-none text-amber-50">
            {websiteData.hero.headline}
          </h1>
          <p className="text-lg md:text-2xl mb-12 opacity-90 max-w-2xl mx-auto leading-relaxed font-sans text-stone-200">
            {websiteData.hero.subheadline}
          </p>
          <div className="pt-4">
            <a 
              href={`https://wa.me/${websiteData.contact.whatsapp}`}
              className="inline-flex items-center gap-3 px-10 py-5 rounded-full font-bold text-lg hover:scale-105 transition-all shadow-xl shadow-amber-950/30" 
              style={primaryBgStyle}
            >
              <MessageCircle className="w-6 h-6" />
              {websiteData.hero.ctaText || labels.cta}
            </a>
          </div>
        </div>
      </section>

      {/* Products with horizontal scrolling list layout */}
      <section className="py-24 px-6 overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 space-y-2">
            <span className="text-xs uppercase tracking-widest font-bold text-amber-800" style={primaryStyle}>KULINER KONTEMPORER</span>
            <h2 className="text-4xl md:text-5xl font-serif italic font-bold" style={accentStyle}>{labels.products}</h2>
            <div className="w-16 h-1 mx-auto rounded" style={{ backgroundColor: colors.accent }} />
          </div>

          {/* Horizontal Drag/Scroll Frame */}
          <div className="flex gap-6 overflow-x-auto pb-8 pt-4 scrollbar-thin scrollbar-thumb-stone-200 snap-x snap-mandatory">
            {websiteData.products.map((p) => {
              const productImgUrl = p.image || getProductPlaceholder('kuliner');
              return (
                <div 
                  key={p.id} 
                  className="group flex-shrink-0 w-[290px] md:w-[350px] bg-stone-50 rounded-[32px] overflow-hidden shadow-sm border border-stone-150 snap-start"
                >
                  <div className="aspect-[4/3] bg-stone-100 overflow-hidden relative">
                    <img 
                      src={productImgUrl}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="text-lg font-bold text-stone-900 leading-snug">{p.name}</h3>
                      <span className="font-bold text-amber-900 whitespace-nowrap text-sm" style={primaryStyle}>{formatIDR(p.price)}</span>
                    </div>
                    <p className="text-stone-600 text-xs leading-relaxed line-clamp-3 h-[54px]">{p.description}</p>
                    <a 
                      href={`https://wa.me/${websiteData.contact.whatsapp}?text=${encodeURIComponent(`Halo! Saya ingin memesan ${p.name}`)}`}
                      className="mt-2 flex items-center justify-center gap-2 py-2 w-full rounded-full bg-stone-900 text-white text-xs font-bold font-sans uppercase tracking-wider hover:bg-stone-800"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Order via WA
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="py-32 px-6 bg-black/5">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <span className="text-xs uppercase tracking-widest font-bold text-stone-500">SIAPA KAMI</span>
          <h2 className="text-4xl font-serif italic font-bold text-stone-900">{websiteData.about.title}</h2>
          <p className="text-lg leading-relaxed text-stone-700 max-w-2xl mx-auto">
            {websiteData.about.body}
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-32 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-bold mb-16 text-center">Tanya Jawab</h2>
          <div className="space-y-6">
            {websiteData.faq.map((item, i) => (
              <div key={i} className="p-8 rounded-3xl bg-white border border-slate-100 shadow-sm">
                <h4 className="text-lg font-bold mb-3 flex items-start gap-4">
                  <span className="text-indigo-600">Q.</span> {item.question}
                </h4>
                <p className="opacity-70 pl-8">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="py-32 px-6 bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-20">
          <div>
            <h2 className="text-5xl font-bold mb-8 leading-tight">Hubungi Kami</h2>
            <div className="space-y-8">
              <ContactItem icon={<MessageCircle />} label="WhatsApp" value={websiteData.contact.whatsapp} />
              <ContactItem icon={<MapPin />} label="Alamat" value={websiteData.contact.address} />
              <ContactItem icon={<Clock />} label="Jam Buka" value={websiteData.contact.hours} />
              {websiteData.contact.instagram && <ContactItem icon={<Instagram />} label="Instagram" value={websiteData.contact.instagram} />}
            </div>
          </div>
          <div className="aspect-square rounded-[40px] overflow-hidden border border-slate-700">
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

      <footer className="py-20 px-6 text-center border-t border-slate-100 opacity-60 text-sm">
        <p className="mb-2 font-bold mb-4">{websiteData.footer.tagline}</p>
        <p>© 2026 {websiteData.hero.headline.split(' ').slice(0, 2).join(' ')}. Powered by UMKM.AI</p>
      </footer>
    </div>
  );
}

function ContactItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="p-3 bg-white/10 rounded-xl">{icon}</div>
      <div>
        <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-1">{label}</p>
        <p className="text-xl">{value}</p>
      </div>
    </div>
  );
}

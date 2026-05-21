import React from 'react';
import { WebsiteData, AIAnalysis } from "../types";
import { CheckCircle, Phone, MapPin, Clock, Instagram, Linkedin, ArrowRight } from 'lucide-react';

export default function TemplateJasaProfesional({ websiteData, colors }: { websiteData: WebsiteData, colors: AIAnalysis['colors'] }) {
  const primaryStyle = { color: colors.primary };
  const primaryBgStyle = { backgroundColor: colors.primary, color: colors.background };
  const borderStyle = { borderColor: colors.primary };
  const bgStyle = { backgroundColor: colors.background, color: colors.text };

  const heroImgUrl = websiteData.hero.image || "https://images.unsplash.com/photo-1454165833767-027ffea9e778?auto=format&fit=crop&q=80";
  const aboutImgUrl = websiteData.about.image || "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80";

  return (
    <div className="font-sans min-h-screen" style={bgStyle}>
      {/* Navigation */}
      <nav className="p-6 flex justify-between items-center border-b border-slate-100">
        <span className="text-xl font-bold tracking-tight" style={primaryStyle}>
          {websiteData.hero.headline.split(' ').slice(0, 2).join(' ')}
        </span>
        <a href={`https://wa.me/${websiteData.contact.whatsapp}`} className="px-5 py-2 rounded-lg font-bold text-sm transition-all" style={primaryBgStyle}>
           Hubungi Kami
        </a>
      </nav>

      {/* Hero */}
      <section className="py-24 px-6 max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-16">
        <div className="flex-1">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-8 leading-[1.1]">
            {websiteData.hero.headline}
          </h1>
          <p className="text-xl opacity-70 mb-10 leading-relaxed">
            {websiteData.hero.subheadline}
          </p>
          <div className="flex flex-wrap gap-4">
             <a 
              href={`https://wa.me/${websiteData.contact.whatsapp}`}
              className="px-8 py-4 rounded-xl font-bold text-lg flex items-center gap-2 group transition-all" 
              style={primaryBgStyle}
            >
              {websiteData.hero.ctaText}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>
        <div className="flex-1 w-full aspect-square bg-slate-100 rounded-3xl relative overflow-hidden">
           <img 
             src={heroImgUrl} 
             alt="Professional Service"
             referrerPolicy="no-referrer"
             className="w-full h-full object-cover"
           />
        </div>
      </section>

      {/* Services */}
      <section className="py-32 px-6 bg-slate-50">
        <div className="max-w-6xl mx-auto text-center mb-20">
          <h2 className="text-3xl font-bold mb-4">Layanan Unggulan</h2>
          <div className="w-20 h-1.5 mx-auto rounded-full" style={primaryBgStyle} />
        </div>
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
          {websiteData.products.map((p) => {
            const productImgUrl = p.image || `https://images.unsplash.com/featured/500x500/?service,professional,${encodeURIComponent(p.name)}`;
            return (
              <div key={p.id} className="bg-white p-8 rounded-3xl border border-slate-100 hover:shadow-xl transition-all flex flex-col justify-between">
                <div>
                  <div className="aspect-video w-full bg-slate-100 rounded-2xl mb-6 overflow-hidden relative">
                    <img 
                      src={productImgUrl}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CheckCircle className="w-8 h-8 mb-4" style={{ color: colors.primary }} />
                  <h3 className="text-xl font-bold mb-2">{p.name}</h3>
                  <p className="opacity-60 text-sm leading-relaxed mb-6">{p.description}</p>
                </div>
                {p.price && <p className="font-bold text-lg mt-4" style={primaryStyle}>{p.price}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* About */}
      <section className="py-32 px-6">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-16 items-center">
           <div className="aspect-[4/5] bg-slate-200 rounded-3xl overflow-hidden shadow-2xl">
              <img 
                src={aboutImgUrl} 
                alt="Our Team"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
           </div>
           <div>
              <h2 className="text-3xl font-bold mb-8">{websiteData.about.title}</h2>
              <p className="text-lg leading-relaxed opacity-70 mb-8">
                {websiteData.about.body}
              </p>
           </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-32 px-6 bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold mb-16 px-4 border-l-4" style={borderStyle}>Sering Ditanyakan</h2>
          <div className="space-y-4">
            {websiteData.faq.map((item, i) => (
              <details key={i} className="group p-6 bg-slate-50 rounded-2xl cursor-pointer">
                <summary className="font-bold flex justify-between items-center list-none">
                  {item.question}
                  <ArrowRight className="w-4 h-4 group-open:rotate-90 transition-transform" />
                </summary>
                <p className="mt-4 opacity-60 leading-relaxed text-sm">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Footer / Contact */}
      <footer className="py-32 px-6 bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-16">
           <div className="md:col-span-1">
              <h3 className="text-2xl font-bold mb-6" style={primaryStyle}>UMKM.AI</h3>
              <p className="opacity-50 text-sm leading-relaxed max-w-xs">{websiteData.footer.tagline}</p>
           </div>
           <div className="space-y-4">
              <h4 className="font-bold opacity-30 text-xs uppercase tracking-widest">Detail Kontak</h4>
              <p className="flex items-center gap-2"><Phone className="w-4 h-4 opacity-40" /> {websiteData.contact.whatsapp}</p>
              <p className="flex items-start gap-2"><MapPin className="w-4 h-4 opacity-40 mt-1" /> {websiteData.contact.address}</p>
              <p className="flex items-center gap-2"><Clock className="w-4 h-4 opacity-40" /> {websiteData.contact.hours}</p>
           </div>
           <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white hover:text-black transition-all cursor-pointer"><Instagram className="w-5 h-5" /></div>
              <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white hover:text-black transition-all cursor-pointer"><Linkedin className="w-5 h-5" /></div>
           </div>
        </div>
        <div className="max-w-6xl mx-auto mt-20 pt-10 border-t border-white/5 text-center opacity-30 text-xs tracking-widest">
           © 2026 {websiteData.hero.headline.split(' ').slice(0, 2).join(' ')}. SEMUA HAK DILINDUNGI.
        </div>
      </footer>
    </div>
  );
}

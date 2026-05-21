import React from 'react';
import { WebsiteData, AIAnalysis } from "../types";
import { formatIDR, detectBusinessCategory, getSectionLabels, getProductPlaceholder } from "../lib/utils";
import { MessageCircle, MapPin, Clock, Instagram, Cpu, Zap, Radio, Shield } from 'lucide-react';

export default function TemplateProdukElektronik({ websiteData, colors }: { websiteData: WebsiteData, colors: AIAnalysis['colors'] }) {
  const cat = detectBusinessCategory(colors.text, websiteData.products.map(p => p.name));
  const labels = getSectionLabels(cat);

  const primaryStyle = { color: colors.primary };
  const primaryBgStyle = { backgroundColor: colors.primary, color: '#ffffff' };
  const accentStyle = { color: colors.accent };
  const borderNeonStyle = { borderColor: colors.primary };
  
  // Electronics defaults usually to dark backgrounds
  const bgStyle = { backgroundColor: colors.background || '#090d16', color: colors.text || '#f8fafc' };

  return (
    <div className="font-sans min-h-screen text-slate-100 selection:bg-cyan-500 selection:text-black" style={bgStyle}>
      {/* Glow Effect Accents */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center px-6 overflow-hidden py-24 border-b border-slate-800">
        <div className="max-w-5xl mx-auto grid md:grid-cols-12 gap-12 items-center relative z-10 w-full">
          <div className="md:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-xs font-mono text-cyan-400">
              <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
              SMART TECHNOLOGY DELIVERED
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-none uppercase font-mono">
              {websiteData.hero.headline}
            </h1>
            <p className="text-base md:text-lg text-slate-400 leading-relaxed font-sans max-w-xl">
              {websiteData.hero.subheadline}
            </p>
            <div className="pt-4">
              <a 
                href={`https://wa.me/${websiteData.contact.whatsapp}`}
                className="inline-flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-base bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-all hover:scale-105 shadow-[0_0_25px_rgba(6,182,212,0.3)]"
                style={primaryBgStyle}
              >
                <MessageCircle className="w-5 h-5 text-slate-950" />
                {websiteData.hero.ctaText || labels.cta}
              </a>
            </div>
          </div>
          <div className="md:col-span-5 relative">
            <div className="aspect-square bg-slate-900 border border-slate-700/60 p-4 rounded-3xl relative overflow-hidden group shadow-2xl shadow-cyan-950/20">
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent opacity-60" />
              <img 
                src={websiteData.hero.image || "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80"}
                alt="Tech Showcase"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            {/* Tech Float Box */}
            <div className="absolute -bottom-6 -left-6 bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow-lg backdrop-blur-md flex items-center gap-3 max-w-[200px]">
              <Cpu className="w-8 h-8 text-cyan-400 flex-shrink-0" />
              <div>
                <p className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider">Specs</p>
                <p className="text-xs font-bold font-mono">Original & Resmi</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specifications & Highlights */}
      <section className="py-12 bg-slate-950/50 border-b border-slate-900/50 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 text-center font-mono">
          <div className="p-5 bg-slate-900/30 border border-slate-800/40 rounded-2xl">
            <Radio className="w-6 h-6 text-cyan-400 mx-auto mb-3" />
            <h3 className="font-bold text-sm text-slate-200 uppercase mb-1">Performa Tinggi</h3>
            <p className="text-xs text-slate-400 font-sans">Menggunakan komponen termutakhir untuk hasil kerja paling optimal harian.</p>
          </div>
          <div className="p-5 bg-slate-900/30 border border-slate-800/40 rounded-2xl">
            <Shield className="w-6 h-6 text-emerald-400 mx-auto mb-3" />
            <h3 className="font-bold text-sm text-slate-200 uppercase mb-1">Garansi Terjamin</h3>
            <p className="text-xs text-slate-400 font-sans">Semua unit barang elektronik kami dijamin garansi resmi dan kualitas tersegel.</p>
          </div>
          <div className="p-5 bg-slate-900/30 border border-slate-800/40 rounded-2xl">
            <Cpu className="w-6 h-6 text-purple-400 mx-auto mb-3" />
            <h3 className="font-bold text-sm text-slate-200 uppercase mb-1">Dukungan Teknis</h3>
            <p className="text-xs text-slate-400 font-sans">Tim support kami siaga memberikan panduan setup awal sampai unit lancar digunakan.</p>
          </div>
        </div>
      </section>

      {/* Tech Products Grid (2-column layout with specifications) */}
      <section className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16 space-y-2">
          <span className="text-xs font-mono tracking-widest text-cyan-400 uppercase font-bold block">SPECIFICATION LIST</span>
          <h2 className="text-3xl md:text-5xl font-extrabold uppercase font-mono tracking-tight" style={accentStyle}>{labels.products}</h2>
          <div className="w-20 h-0.5 bg-cyan-500/50 mx-auto rounded" />
        </div>

        <div className="grid md:grid-cols-2 gap-10">
          {websiteData.products.map((p) => {
            const productImgUrl = p.image || getProductPlaceholder('elektronik');
            return (
              <div key={p.id} className="bg-slate-900/60 border border-slate-800/80 rounded-3xl overflow-hidden hover:border-cyan-500/50 transition-all duration-300 flex flex-col md:flex-row shadow-xl">
                <div className="md:w-2/5 aspect-square md:aspect-auto relative bg-slate-950">
                  <img 
                    src={productImgUrl}
                    alt={p.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover filter brightness-95 hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-cyan-950/90 border border-cyan-500/40 text-cyan-400 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase">
                    BARU
                  </div>
                </div>
                <div className="md:w-3/5 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-3 mb-2">
                      <h3 className="text-xl font-bold font-mono text-white leading-tight">{p.name}</h3>
                    </div>
                    <span className="font-bold text-cyan-400 text-lg font-mono tracking-tight block mb-3">{formatIDR(p.price)}</span>
                    <p className="text-xs text-slate-400 font-sans leading-relaxed mb-4">{p.description}</p>
                    
                    {/* Fake micro technical specification lines for aesthetic tech-spec look */}
                    <div className="border-t border-slate-800/80 pt-3 space-y-1.5 font-mono text-[10px] text-slate-500">
                      <div className="flex justify-between">
                        <span>SERI</span>
                        <span className="text-slate-300">UMKM GEN-X</span>
                      </div>
                      <div className="flex justify-between">
                        <span>STOK</span>
                        <span className="text-emerald-400">Tersedia</span>
                      </div>
                    </div>
                  </div>

                  <a 
                    href={`https://wa.me/${websiteData.contact.whatsapp}?text=${encodeURIComponent(`Halo! Saya tertarik memesan produk elektronik: ${p.name}`)}`}
                    className="mt-6 flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-slate-200 rounded-xl transition-all text-xs font-mono font-bold uppercase tracking-wider border border-slate-700 hover:border-cyan-500"
                  >
                    <MessageCircle className="w-4 h-4" />
                    PESAN SEKARANG
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 px-6 bg-slate-950/60 border-y border-slate-900/80">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div className="relative">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-xl border border-slate-800 bg-slate-900">
              <img 
                src={websiteData.about.image || "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80"} 
                alt="Tentang Kami"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="space-y-6 text-left">
            <span className="text-xs font-mono tracking-widest text-cyan-400 uppercase font-bold block">OUR BACKGROUND</span>
            <h2 className="text-3xl md:text-4xl font-extrabold uppercase font-mono">{websiteData.about.title}</h2>
            <p className="text-sm text-slate-300 leading-relaxed font-sans">
              {websiteData.about.body}
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 px-6 max-w-4xl mx-auto">
        <h2 className="text-3xl font-extrabold font-mono uppercase tracking-tight text-center mb-16">FREQUENTLY ASKED</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {websiteData.faq.map((item, i) => (
            <div key={i} className="p-6 bg-slate-900/40 border border-slate-800/80 rounded-2xl">
              <h4 className="font-bold text-white mb-2 font-mono flex gap-2">
                <span className="text-cyan-400">Q.</span>
                {item.question}
              </h4>
              <p className="text-xs text-slate-400 font-sans pl-4 leading-relaxed">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 px-6 bg-slate-950 text-slate-400">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16">
          <div className="space-y-8 text-left">
            <span className="text-xs uppercase tracking-widest text-cyan-400 font-bold block font-mono">LOCATION MAP</span>
            <h2 className="text-4xl font-extrabold font-mono text-white uppercase">HUBUNGI KAMI</h2>
            
            <div className="space-y-6 font-mono text-sm leading-relaxed">
              <div className="flex items-start gap-4">
                <span className="p-3 bg-slate-900 border border-slate-800 text-cyan-400 rounded-xl"><MessageCircle /></span>
                <div>
                  <h4 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">WhatsApp</h4>
                  <p className="text-base text-slate-200">{websiteData.contact.whatsapp}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="p-3 bg-slate-900 border border-slate-800 text-cyan-400 rounded-xl"><MapPin /></span>
                <div>
                  <h4 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Alamat</h4>
                  <p className="text-base text-slate-200">{websiteData.contact.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="p-3 bg-slate-900 border border-slate-800 text-cyan-400 rounded-xl"><Clock /></span>
                <div>
                  <h4 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Jam Operasional</h4>
                  <p className="text-base text-slate-200">{websiteData.contact.hours}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="h-[350px] bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden relative">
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
      <footer className="py-16 px-6 text-center border-t border-slate-900 bg-slate-950 font-mono text-xs text-slate-500">
        <p className="text-slate-400 italic text-sm mb-4">"{websiteData.footer.tagline}"</p>
        <p className="mb-2">© 2026 {websiteData.hero.headline.split(' ').slice(0, 2).join(' ')}. Hak Cipta Dilindungi.</p>
        <p className="text-[10px] opacity-65">Powered by UMKM.AI</p>
      </footer>
    </div>
  );
}

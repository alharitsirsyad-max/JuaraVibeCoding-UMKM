import React, { useState } from 'react';
import { WebsiteData, AIAnalysis } from "../types";
import { formatIDR } from "../lib/utils";
import { MessageCircle, MapPin, Clock, Plus, Minus, ShoppingBasket, ShoppingBag } from 'lucide-react';

export default function TemplateTokoKelontong({ websiteData, colors }: { websiteData: WebsiteData, colors: AIAnalysis['colors'] }) {
  const primaryStyle = { color: colors.primary };
  const primaryBgStyle = { backgroundColor: colors.primary, color: colors.background || '#ffffff' };
  const accentStyle = { color: colors.accent };
  const bgStyle = { backgroundColor: colors.background || '#F7FCF9', color: colors.text || '#1E293B' };

  // Cart feature! Keep in component state
  const [cart, setCart] = useState<Record<string, number>>({});

  const addToCart = (id: string) => {
    setCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const current = prev[id] || 0;
      if (current <= 1) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: current - 1 };
    });
  };

  const getCartTotal = () => {
    let total = 0;
    Object.entries(cart).forEach(([id, qty]) => {
      const q = qty as number;
      const p = websiteData.products.find(item => item.id === id);
      if (p) {
        // parse price numbers if possible or fallback to 0
        const numericPrice = parseInt(p.price.replace(/[^0-9]/g, "")) || 0;
        total += numericPrice * q;
      }
    });
    return total;
  };

  const generateWaMessageUrl = () => {
    let text = `Halo! Saya ingin belanja kebutuhan dari toko Anda. Berikut daftar belanjaan saya:\n\n`;
    let totalHarga = 0;
    
    Object.entries(cart).forEach(([id, qty]) => {
      const q = qty as number;
      const p = websiteData.products.find(item => item.id === id);
      if (p) {
        const numericPrice = parseInt(p.price.replace(/[^0-9]/g, "")) || 0;
        const subtotal = numericPrice * q;
        totalHarga += subtotal;
        text += `- *${p.name}* (${q}x) = ${formatIDR(String(subtotal))}\n`;
      }
    });

    text += `\n*Total Estimasi:* ${formatIDR(String(totalHarga))}\n\n`;
    text += `Tolong disiapkan ya kak, bagaimana pengirimannya? Terima kasih!`;
    return `https://wa.me/${websiteData.contact.whatsapp}?text=${encodeURIComponent(text)}`;
  };

  const totalItemsCount = Object.keys(cart).reduce((acc, currentKey) => acc + (cart[currentKey] || 0), 0);

  const heroImgUrl = websiteData.hero.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80";
  const aboutImgUrl = websiteData.about.image || "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80";

  return (
    <div className="font-sans min-h-screen text-slate-800" style={bgStyle}>
      {/* Top Notice */}
      <div className="bg-emerald-600 text-white text-xs py-2 px-6 text-center font-semibold">
        🛒 Belanja harian praktis dari rumah sekarang lebih mudah dengan Layanan Antar Instan!
      </div>

      {/* Hero */}
      <section className="relative py-24 px-6 overflow-hidden md:py-32 flex items-center justify-center">
        <div className="absolute inset-0">
          <img 
            src={heroImgUrl}
            alt="Toko Kelontong Bersih"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-emerald-50/20" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto text-emerald-700 shadow-sm animate-bounce">
            <ShoppingBasket className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight" style={{ color: colors.primary }}>
            {websiteData.hero.headline}
          </h1>
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {websiteData.hero.subheadline}
          </p>
          <div className="pt-4">
            <a href="#kebutuhan" className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-bold text-lg inline-flex items-center gap-2 shadow-lg hover:translate-y-[-2px] transition-all">
              <ShoppingBasket className="w-5 h-5" />
              {websiteData.hero.ctaText}
            </a>
          </div>
        </div>
      </section>

      {/* Super Store Features */}
      <section className="py-10 bg-white border-y border-slate-100 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center text-sm text-slate-600">
          <div className="flex flex-col items-center">
            <span className="text-lg font-bold text-emerald-600 mb-1">👍 Bahan Selalu Segar</span>
            <p className="text-xs">Produk datang setiap pagi demi menjamin mutu terbaik.</p>
          </div>
          <div className="flex flex-col items-center border-y md:border-y-0 md:border-x border-slate-100 py-4 md:py-0">
            <span className="text-lg font-bold text-emerald-600 mb-1">🏍️ Layanan Antar Cepat</span>
            <p className="text-xs">Diantar langsung kurir toko ke depan pintu rumah Anda.</p>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-lg font-bold text-emerald-600 mb-1">💸 Harga Tetap Bersahabat</span>
            <p className="text-xs">Harga jujur setara pasar lokal tanpa biaya tambahan tinggi.</p>
          </div>
        </div>
      </section>

      {/* Products Shelves */}
      <section id="kebutuhan" className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16 space-y-2">
          <span className="text-xs font-bold text-emerald-600 tracking-wider uppercase">Belanja Hemat</span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">Etalase Kebutuhan Harian</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">Sentuh produk untuk menambahkannya ke keranjang belanja WhatsApp instan Anda.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {websiteData.products.map((p) => {
            const qty = cart[p.id] || 0;
            const productImgUrl = p.image || `https://images.unsplash.com/featured/500x500/?groceries,supermarket,snack,market,${encodeURIComponent(p.name)}`;

            return (
              <div key={p.id} className="bg-white rounded-3xl border border-slate-100 p-4 shadow-sm hover:shadow-lg transition-shadow flex flex-col justify-between">
                <div>
                  <div className="aspect-square bg-slate-50 rounded-2xl overflow-hidden relative border border-slate-50 mb-4">
                    <img 
                      src={productImgUrl}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider">Toko</span>
                  <h3 className="font-bold text-slate-900 text-sm md:text-base mt-2 line-clamp-2 h-11 leading-tight">{p.name}</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 h-8 line-clamp-2 leading-none overflow-hidden">{p.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-50 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-slate-900 text-xs md:text-sm">{formatIDR(p.price)}</span>
                  </div>

                  {qty === 0 ? (
                    <button 
                      onClick={() => addToCart(p.id)}
                      className="w-full py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Ambil
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-slate-100 rounded-xl p-1">
                      <button 
                        onClick={() => removeFromCart(p.id)}
                        className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-slate-700 hover:bg-slate-200"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-bold text-sm text-slate-900">{qty}</span>
                      <button 
                        onClick={() => addToCart(p.id)}
                        className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-slate-700 hover:bg-slate-200"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Persistent Shopping Cart Notification Drawer */}
      {totalItemsCount > 0 && (
        <div className="fixed bottom-6 right-6 left-6 md:left-auto bg-emerald-600 text-white p-5 rounded-3xl shadow-2xl z-50 flex items-center justify-between gap-6 md:w-[400px]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center font-black text-lg">
              {totalItemsCount}
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-100 uppercase tracking-widest">Keranjang Belanja</p>
              <p className="text-sm font-bold text-white">{formatIDR(String(getCartTotal()))}</p>
            </div>
          </div>
          <a raw-link="true"
            href={generateWaMessageUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white text-emerald-700 px-5 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider hover:bg-emerald-50 transition-colors flex items-center gap-2 shadow-sm"
          >
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            Kirim Nota
          </a>
        </div>
      )}

      {/* About Section */}
      <section className="py-24 px-6 bg-white border-y border-slate-100">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-md">
            <img 
              src={aboutImgUrl} 
              alt="Profil Toko"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-6">
            <span className="text-xs uppercase tracking-widest text-emerald-600 font-bold block">Kenali Kami</span>
            <h2 className="text-3xl font-extrabold text-slate-900">{websiteData.about.title}</h2>
            <p className="text-slate-600 text-base leading-relaxed">
              {websiteData.about.body}
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-6 max-w-3xl mx-auto">
        <h2 className="text-3xl font-extrabold text-center text-slate-900 mb-16">Tanya Jawab Pengiriman</h2>
        <div className="space-y-4">
          {websiteData.faq.map((item, i) => (
            <div key={i} className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
              <h4 className="font-bold text-slate-900 text-base mb-2">💡 {item.question}</h4>
              <p className="text-sm text-slate-500 pl-6">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 px-6 bg-slate-900 text-white rounded-t-[40px] max-w-7xl mx-auto">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold block">Kontak Mandiri</span>
            <h2 className="text-3xl md:text-4xl font-black">Pesan Langsung Tanpa Antre</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Toko kami juga melayani pembelian dalam jumlah besar, catering, arisan, atau pesanan khusus bulanan. Beritahukan admin belanja kami via WhatsApp!
            </p>
          </div>
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <span className="w-11 h-11 bg-white/5 rounded-xl flex items-center justify-center text-emerald-400"><MessageCircle /></span>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Hubungi Nomor Resmi</p>
                <p className="text-base font-bold">{websiteData.contact.whatsapp}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="w-11 h-11 bg-white/5 rounded-xl flex items-center justify-center text-emerald-400"><MapPin /></span>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Alamat Toko Fisik</p>
                <p className="text-sm text-slate-300">{websiteData.contact.address}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="w-11 h-11 bg-white/5 rounded-xl flex items-center justify-center text-emerald-400"><Clock /></span>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Jam Operasional Toko</p>
                <p className="text-sm text-slate-300">{websiteData.contact.hours}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-16 text-center text-slate-500 text-xs">
        <p className="font-medium text-slate-700 italic text-base mb-4">"{websiteData.footer.tagline}"</p>
        <p className="mb-2">© 2026 {websiteData.hero.headline.split(' ').slice(0, 2).join(' ')}. Layanan Belanja UMKM.</p>
        <p className="text-[10px] opacity-70 mt-1">Powered by UMKM.AI</p>
      </footer>
    </div>
  );
}

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate, Navigate } from 'react-router-dom';
import { signInWithGoogle } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { Rocket, Sparkles, Globe, ArrowRight, AlertCircle } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    setError(null);
    setIsLoggingIn(true);
    try {
      const user = await signInWithGoogle();
      if (user) {
        navigate('/dashboard');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Gagal melakukan login. Silakan coba lagi.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900 overflow-x-hidden">
      {/* Header */}
      <nav className="container mx-auto px-6 py-6 flex justify-between items-center bg-white/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-xl">
            <Rocket className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-indigo-400">UMKM.AI</span>
        </div>
        <div className="flex items-center gap-4">
          {error && (
            <div className="hidden md:flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-xl text-sm border border-red-100 animate-in fade-in slide-in-from-top-1">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}
          <button 
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-full font-medium hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoggingIn ? 'Memproses...' : 'Masuk / Daftar'}
          </button>
        </div>
      </nav>

      {error && (
        <div className="md:hidden container mx-auto px-6 pt-4">
          <div className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm border border-red-100">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Hero */}
      <section className="container mx-auto px-6 pt-20 pb-32">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-sm font-semibold mb-6 border border-indigo-100">
              #1 AI Website Builder UMKM Indonesia
            </span>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-[1.1]">
              Website Bisnis <span className="text-indigo-600">Profesional</span> dalam 3 Menit
            </h1>
            <p className="text-xl text-slate-600 mb-10 leading-relaxed max-w-2xl mx-auto">
              Cukup ceritakan bisnismu, AI kami akan menulis konten, mendesain tampilan, dan mempublikasikan website-mu secara otomatis.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={handleLogin}
                className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 flex items-center justify-center gap-2 group cursor-pointer"
              >
                Mulai Gratis Sekarang
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="bg-white border-2 border-slate-200 text-slate-900 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                Lihat Contoh Hasil
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Steps */}
      <section className="bg-white py-32 border-y border-slate-200">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-12 max-w-5xl mx-auto">
            <StepCard 
              icon={<Sparkles className="w-8 h-8 text-indigo-600" />}
              title="Ceritakan Bisnis"
              description="Jelaskan usahamu lewat chat. AI kami akan memahamimu seperti konsultan pribadi."
            />
            <StepCard 
              icon={<Rocket className="w-8 h-8 text-indigo-600" />}
              title="AI Generate"
              description="AI menulis konten, memilih warna, dan menyusun layout terbaik untuk bisnismu."
            />
            <StepCard 
              icon={<Globe className="w-8 h-8 text-indigo-600" />}
              title="Langsung Live"
              description="Satu klik dan website-mu siap disebarkan ke pelanggan lewat link profesional."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 bg-slate-50">
        <div className="container mx-auto px-6 text-center text-slate-500 text-sm">
          <p>© 2026 UMKM.AI — Karya Anak Bangsa untuk UMKM Juara.</p>
        </div>
      </footer>
    </div>
  );
}

function StepCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-indigo-200 transition-all group"
    >
      <div className="mb-6 p-4 bg-white rounded-2xl w-fit shadow-sm group-hover:shadow-indigo-100 transition-all">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-4">{title}</h3>
      <p className="text-slate-600 leading-relaxed">{description}</p>
    </motion.div>
  );
}

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { doc, getDoc, updateDoc, collection, getDocs, writeBatch, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { aiService } from '../lib/ai';
import { Project, WebsiteData } from '../types';
import TemplateKulinerModern from '../components/TemplateKulinerModern';
import TemplateJasaProfesional from '../components/TemplateJasaProfesional';
import TemplateKulinerKlasik from '../components/TemplateKulinerKlasik';
import TemplateProdukFashion from '../components/TemplateProdukFashion';
import TemplateTokoKelontong from '../components/TemplateTokoKelontong';
import TemplateProdukElektronik from '../components/TemplateProdukElektronik';
import TemplateTokoUmum from '../components/TemplateTokoUmum';

import { 
  ArrowLeft, Monitor, Smartphone, Check, 
  RotateCw, Save, Send, ChevronRight,
  Type, ShoppingBag, Info, HelpCircle, Phone,
  Palette, Grid, Settings, Upload, CheckCircle, Loader2, RefreshCw, AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';

const COLOR_PALETTES = [
  {
    name: "Classic Heritage (Cokelat/Krem)",
    primary: "#854D0E",
    secondary: "#FEF08A",
    accent: "#D97706",
    background: "#FAF6F0",
    text: "#2D2424"
  },
  {
    name: "Modern Emerald (Segar/Hijau)",
    primary: "#059669",
    secondary: "#A7F3D0",
    accent: "#10B981",
    background: "#F0FDF4",
    text: "#064E3B"
  },
  {
    name: "Spicy Red (Berani/Merah)",
    primary: "#E11D48",
    secondary: "#FDA4AF",
    accent: "#F43F5E",
    background: "#FFF1F2",
    text: "#4C0519"
  },
  {
    name: "Elegant Charcoal (Premium/Gelap)",
    primary: "#1E293B",
    secondary: "#CBD5E1",
    accent: "#475569",
    background: "#F8FAFC",
    text: "#0F172A"
  },
  {
    name: "Nordic Soft (Pastel/Neutral)",
    primary: "#111827",
    secondary: "#E5E7EB",
    accent: "#374151",
    background: "#FAFAF9",
    text: "#1F2937"
  },
  {
    name: "Ocean Tech (Elektrik/Biru)",
    primary: "#0284C7",
    secondary: "#BAE6FD",
    accent: "#0369A1",
    background: "#F0F9FF",
    text: "#0C4A6E"
  }
];

const LAYOUT_TEMPLATES = [
  { id: 'kuliner-modern', name: 'Kuliner Modern', badge: 'Kuliner' },
  { id: 'kuliner-klasik', name: 'Kuliner Warisan/Tradisional', badge: 'Klasik/Serif' },
  { id: 'jasa-profesional', name: 'Jasa Profesional', badge: 'Jasa' },
  { id: 'produk-elektronik', name: 'Elektronik & Smart Gadget', badge: 'Tech/Neon' },
  { id: 'produk-fashion', name: 'Butik Fashion Modern', badge: 'Fashion' },
  { id: 'toko-umum', name: 'Toko Umum & Retail', badge: 'Sembako/Toko' }
];

const TemplateRenderer = ({ project }: { project: Project }) => {
  const { websiteData, aiAnalysis, templateId } = project;
  if (!websiteData || !aiAnalysis) return null;

  switch (templateId) {
    case 'jasa-profesional':
      return <TemplateJasaProfesional websiteData={websiteData} colors={aiAnalysis.colors} />;
    case 'kuliner-klasik':
      return <TemplateKulinerKlasik websiteData={websiteData} colors={aiAnalysis.colors} />;
    case 'produk-fashion':
      return <TemplateProdukFashion websiteData={websiteData} colors={aiAnalysis.colors} />;
    case 'toko-kelontong':
      return <TemplateTokoKelontong websiteData={websiteData} colors={aiAnalysis.colors} />;
    case 'produk-elektronik':
      return <TemplateProdukElektronik websiteData={websiteData} colors={aiAnalysis.colors} />;
    case 'toko-umum':
      return <TemplateTokoUmum websiteData={websiteData} colors={aiAnalysis.colors} />;
    case 'kuliner-modern':
    default:
      return <TemplateKulinerModern websiteData={websiteData} colors={aiAnalysis.colors} />;
  }
};

// Compression parameters
const compressImage = (file: File, maxW = 1200, maxH = 1200, quality = 0.75): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxW) {
          height = Math.round((height * maxW) / width);
          width = maxW;
        }
        if (height > maxH) {
          width = Math.round((width * maxH) / height);
          height = maxH;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
};

export default function PreviewPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [activeSection, setActiveSection] = useState<string>('theme-layout');
  
  const [isSaving, setIsSaving] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [imageCompressing, setImageCompressing] = useState<string | null>(null);

  // Auto-save integration
  const [isDirty, setIsDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'dirty' | 'saving' | 'saved' | 'failed'>('idle');

  // Load project details and merge products subcollection
  useEffect(() => {
    const fetchProjectAndProducts = async () => {
      try {
        const snap = await getDoc(doc(db, 'projects', projectId!));
        if (snap.exists()) {
          const projectData = { id: snap.id, ...snap.data() } as Project;

          // Fetch products from subcollection
          const productsRef = collection(db, 'projects', projectId!, 'products');
          const q = query(productsRef, orderBy('order', 'asc'));
          const prodSnap = await getDocs(q);

          let list: any[] = [];
          prodSnap.forEach((doc) => {
            const pData = doc.data();
            list.push({
              id: doc.id,
              name: pData.name || '',
              price: pData.price || '',
              description: pData.description || '',
              image: pData.imageUrl || pData.image || '',
              order: pData.order ?? 0
            });
          });

          // Retroactive migration fallback if subcollection is empty
          if (list.length === 0 && projectData.websiteData?.products?.length > 0) {
            list = projectData.websiteData.products.map((p: any, idx: number) => ({
              id: p.id || `p_${Date.now()}_${idx}`,
              name: p.name || '',
              price: p.price || '',
              description: p.description || '',
              image: p.image || p.imageUrl || '',
              order: idx + 1
            }));
          }

          if (projectData.websiteData) {
            projectData.websiteData.products = list;
          }

          setProject(projectData);
        }
      } catch (err) {
        console.error("Error loading project content", err);
      }
    };
    fetchProjectAndProducts();
  }, [projectId]);

  // Handle auto-save function 30 seconds after changes occur
  useEffect(() => {
    if (!isDirty || !project) return;
    const timer = setTimeout(() => {
      handleSave(true); // silent auto-save
    }, 30000);
    return () => clearTimeout(timer);
  }, [isDirty, project]);

  // Standard beforeunload event warning for unsaved state
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "Anda memiliki perubahan yang belum disimpan.";
        return e.returnValue;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const handleUpdateContent = (path: string, value: any) => {
    if (!project || !project.websiteData) return;
    const newData = { ...project.websiteData };
    const keys = path.split('.');
    
    let current: any = newData;
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
    
    setProject({ ...project, websiteData: newData });
    setIsDirty(true);
    setSaveStatus('dirty');
  };

  const handleUpdateTemplateId = (tid: string) => {
    setProject(prev => prev ? { ...prev, templateId: tid } : null);
    setIsDirty(true);
    setSaveStatus('dirty');
  };

  const handleUpdateColors = (newColors: any) => {
    setProject(prev => {
      if (!prev || !prev.aiAnalysis) return null;
      return {
        ...prev,
        aiAnalysis: {
          ...prev.aiAnalysis,
          colors: newColors
        }
      };
    });
    setIsDirty(true);
    setSaveStatus('dirty');
  };

  const handleImageFieldUpload = async (path: string, file: File, labelId: string) => {
    if (!file.type.startsWith('image/')) {
      alert("Format berkas harus berupa gambar (.png, .jpg, .jpeg)!");
      return;
    }
    setImageCompressing(labelId);
    try {
      const base64 = await compressImage(file);
      handleUpdateContent(path, base64);
    } catch (err) {
      console.error(err);
      alert("Gagal memproses gambar. Coba selaraskan ukuran yang lebih kecil.");
    } finally {
      setImageCompressing(null);
    }
  };

  const handleSave = async (isAuto = false) => {
    if (!project || !project.websiteData) return;
    setIsSaving(true);
    setSaveStatus('saving');
    try {
      // 1. Prepare to save to parent document
      const rootWebsiteData = { ...project.websiteData };
      const productsToSave = [...(rootWebsiteData.products || [])];
      
      // Empty the array in parent document to conform to "bukan array di dalam dokumen project" in Firestore
      rootWebsiteData.products = [];

      await updateDoc(doc(db, 'projects', projectId!), {
        websiteData: rootWebsiteData,
        templateId: project.templateId || 'kuliner-modern',
        aiAnalysis: project.aiAnalysis,
        updatedAt: Date.now()
      });

      // 2. Save products in-memory to the products subcollection
      const batch = writeBatch(db);
      productsToSave.forEach((p, idx) => {
        const pRef = doc(db, 'projects', projectId!, 'products', p.id);
        batch.set(pRef, {
          name: p.name || '',
          price: p.price || '',
          description: p.description || '',
          imageUrl: p.image || p.imageUrl || '',
          order: p.order || idx + 1,
          updatedAt: Date.now()
        }, { merge: true });
      });
      await batch.commit();

      setIsDirty(false);
      setSaveStatus('saved');
    } catch (err) {
      console.error(err);
      setSaveStatus('failed');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRegenerateStatus = async (section: string) => {
    if (!project || !project.businessInput || !project.aiAnalysis) return;
    setIsRegenerating(true);
    try {
      const result = await aiService.regenerateSection(section, project.businessInput, project.aiAnalysis);
      
      // Merge results based on type, ensuring products structure remains correct
      if (section === 'products') {
        const list = (result || []).map((p: any, idx: number) => ({
          id: p.id || `prod_${Date.now()}_${idx}`,
          name: p.name || '',
          price: p.price || '',
          description: p.description || '',
          image: p.image || p.imageUrl || '',
          order: idx + 1
        }));
        handleUpdateContent('products', list);
      } else {
        const newData = { ...project.websiteData! };
        // @ts-ignore
        newData[section] = result;
        setProject({ ...project, websiteData: newData });
        setIsDirty(true);
        setSaveStatus('dirty');
      }
    } catch (err) {
      console.error(err);
      alert("Gagal melakukan generator cerdas. Silakan coba kembali.");
    } finally {
      setIsRegenerating(false);
    }
  };

  const handlePublish = async () => {
    await handleSave();
    navigate(`/project/${projectId}/publish`);
  };

  if (!project || !project.websiteData || !project.aiAnalysis) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-50 font-sans text-xs uppercase tracking-widest text-slate-400 font-bold">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
        Memuat editor visual...
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-100 flex flex-col font-sans overflow-hidden">
      {/* Navbar with save and publish controls */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center z-45">
        <div className="flex items-center gap-6">
          <button 
            type="button"
            onClick={() => {
              if (isDirty) {
                const conf = window.confirm("Perubahan belum disimpan. Yakin ingin kembali ke dashboard?");
                if (!conf) return;
              }
              navigate('/dashboard');
            }} 
            className="p-2.5 hover:bg-slate-100 rounded-full border border-slate-100 text-slate-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button 
              onClick={() => setViewMode('desktop')}
              className={cn("p-2 rounded-lg transition-all", viewMode === 'desktop' ? "bg-white shadow-sm text-indigo-600 font-bold" : "text-slate-500")}
              title="Tampilan Desktop"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode('mobile')}
              className={cn("p-2 rounded-lg transition-all", viewMode === 'mobile' ? "bg-white shadow-sm text-indigo-600 font-bold" : "text-slate-500")}
              title="Tampilan Smartphone"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Real-time Indicator Visuals */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 pr-2">
            {saveStatus === 'saved' && (
              <span className="text-xs text-green-600 bg-green-50 px-3 py-1.5 rounded-full border border-green-200/50 font-bold flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4" />
                Tersimpan di Cloud
              </span>
            )}
            {saveStatus === 'saving' && (
              <span className="text-xs text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-200/50 font-bold flex items-center gap-1.5 animate-pulse">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Menyimpan draf...
              </span>
            )}
            {saveStatus === 'dirty' && (
              <span className="text-xs text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200/50 font-bold flex items-center gap-1.5 animate-bounce">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Belum Tersimpan
              </span>
            )}
            {saveStatus === 'failed' && (
              <span className="text-xs text-red-600 bg-red-50 px-3 py-1.5 rounded-full border border-red-200/50 font-bold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                Gagal Mensinkronkan
              </span>
            )}
          </div>

          <button 
            type="button"
            onClick={() => handleSave(false)}
            disabled={isSaving || !isDirty}
            className={cn(
              "flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all border shadow-sm",
              isDirty 
                ? "bg-white text-indigo-600 hover:bg-slate-50 border-slate-200" 
                : "bg-slate-50 text-slate-300 border-transparent cursor-default"
            )}
          >
            <Save className="w-4 h-4" />
            Simpan Draft
          </button>
          
          <button 
             onClick={handlePublish}
             className="bg-indigo-600 text-white px-6 py-2.5 rounded-2xl text-xs font-extrabold hover:bg-indigo-700 shadow-lg shadow-indigo-150 flex items-center gap-2 transition-all"
          >
            <Send className="w-4 h-4" />
            Publish Website
          </button>
        </div>
      </header>

      {/* Main Body container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Live Preview Frame Container */}
        <div className="flex-1 p-8 overflow-hidden bg-slate-50 flex items-center justify-center">
          <div 
            className={cn(
              "bg-white shadow-2xl transition-all duration-500 overflow-y-auto no-scrollbar",
              viewMode === 'desktop' ? "w-full h-full rounded-3xl" : "w-[375px] h-[667px] rounded-[3rem] border-[12px] border-slate-950 shadow-indigo-950/5 relative"
            )}
          >
            <TemplateRenderer project={project} />
          </div>
        </div>

        {/* Dynamic Rebuilt Side Editor Panel */}
        <div className="w-[420px] bg-white border-l border-slate-200 flex flex-col h-full font-sans shadow-lg shadow-slate-100">
          <div className="p-6 border-b border-slate-150 flex-shrink-0 bg-slate-50/50">
            <h2 className="font-extrabold text-slate-900 text-lg leading-tight">Editor Konten Lengkap</h2>
            <p className="text-xs text-slate-500 mt-1">Ubah langsung teks, kelola preset, atau unggah gambar.</p>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar pb-32">
            
            {/* 1. Theme and Layout Design Section */}
            <EditorSection 
              id="theme-layout" 
              active={activeSection === 'theme-layout'}
              onActive={() => setActiveSection('theme-layout')}
              icon={<Palette className="w-4 h-4" />}
              label="1. Desain Layout & Warna"
            >
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">Pilih Desain Layout (Template)</p>
                  <div className="space-y-1.5">
                    {LAYOUT_TEMPLATES.map((tpl) => {
                      const isActive = project.templateId === tpl.id || (!project.templateId && tpl.id === 'kuliner-modern');
                      return (
                        <button 
                          key={tpl.id}
                          onClick={() => handleUpdateTemplateId(tpl.id)}
                          className={cn(
                            "w-full text-left p-3 rounded-2xl border flex justify-between items-center transition-all",
                            isActive 
                              ? "bg-indigo-50 border-indigo-300 text-indigo-900 font-bold" 
                              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                          )}
                        >
                          <span className="text-xs">{tpl.name}</span>
                          <span className={cn(
                            "text-[9px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider",
                            isActive ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
                          )}>
                            {tpl.badge}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">Pilih Tema Preset Warna</p>
                  <div className="grid grid-cols-2 gap-2">
                    {COLOR_PALETTES.map((pal, idx) => {
                      const isCurrent = project.aiAnalysis?.colors.primary === pal.primary;
                      return (
                        <button 
                          key={idx}
                          onClick={() => handleUpdateColors(pal)}
                          className={cn(
                            "p-3 rounded-2xl border flex flex-col gap-1.5 items-start transition-all text-left",
                            isCurrent 
                              ? "bg-indigo-50 border-indigo-400 font-bold" 
                              : "bg-white border-slate-200 hover:bg-slate-50"
                          )}
                        >
                          <div className="flex gap-1">
                            <span className="w-3.5 h-3.5 rounded-full shadow-sm" style={{ backgroundColor: pal.primary }} />
                            <span className="w-3.5 h-3.5 rounded-full shadow-sm" style={{ backgroundColor: pal.secondary }} />
                            <span className="w-3.5 h-3.5 rounded-full shadow-sm" style={{ backgroundColor: pal.accent }} />
                            <span className="w-3.5 h-3.5 rounded-full shadow-sm border border-slate-200" style={{ backgroundColor: pal.background }} />
                          </div>
                          <span className="text-[9px] uppercase tracking-tight text-slate-500 font-bold truncate w-full">{pal.name.split(' ')[0]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl space-y-3">
                  <p className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">Kustom Warna Detail</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[9px] text-slate-500 mb-1 font-bold">Utama (Primary)</p>
                      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200">
                        <input 
                          type="color" 
                          value={project.aiAnalysis.colors.primary} 
                          onChange={(e) => handleUpdateColors({ ...project.aiAnalysis!.colors, primary: e.target.value })}
                          className="w-6 h-6 rounded cursor-pointer border-0"
                        />
                        <span className="text-[10px] font-mono font-semibold">{project.aiAnalysis.colors.primary}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-500 mb-1 font-bold">Sekunder (Secondary)</p>
                      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200">
                        <input 
                          type="color" 
                          value={project.aiAnalysis.colors.secondary} 
                          onChange={(e) => handleUpdateColors({ ...project.aiAnalysis!.colors, secondary: e.target.value })}
                          className="w-6 h-6 rounded cursor-pointer border-0"
                        />
                        <span className="text-[10px] font-mono font-semibold">{project.aiAnalysis.colors.secondary}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-500 mb-1 font-bold">Aksen (Accent)</p>
                      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200">
                        <input 
                          type="color" 
                          value={project.aiAnalysis.colors.accent} 
                          onChange={(e) => handleUpdateColors({ ...project.aiAnalysis!.colors, accent: e.target.value })}
                          className="w-6 h-6 rounded cursor-pointer border-0"
                        />
                        <span className="text-[10px] font-mono font-semibold">{project.aiAnalysis.colors.accent}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-500 mb-1 font-bold">Latar (Background)</p>
                      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200">
                        <input 
                          type="color" 
                          value={project.aiAnalysis.colors.background || '#ffffff'} 
                          onChange={(e) => handleUpdateColors({ ...project.aiAnalysis!.colors, background: e.target.value })}
                          className="w-6 h-6 rounded cursor-pointer border-0"
                        />
                        <span className="text-[10px] font-mono font-semibold">{project.aiAnalysis.colors.background || '#ffffff'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </EditorSection>

            {/* 2. Hero Section */}
            <EditorSection 
              id="hero" 
              active={activeSection === 'hero'}
              onActive={() => setActiveSection('hero')}
              icon={<Type className="w-4 h-4" />}
              label="2. Hero / Judul Utama"
              onRegenerate={() => handleRegenerateStatus('hero')}
              loading={isRegenerating}
            >
              <div className="space-y-4">
                <InputGroup label="Headline" value={project.websiteData.hero.headline} onChange={(v) => handleUpdateContent('hero.headline', v)} />
                <InputGroup label="Subheadline" value={project.websiteData.hero.subheadline} onChange={(v) => handleUpdateContent('hero.subheadline', v)} />
                <InputGroup label="CTA Button Text" value={project.websiteData.hero.ctaText} onChange={(v) => handleUpdateContent('hero.ctaText', v)} />
                
                {/* Hero Photo Upload with canvas compression */}
                <div className="space-y-1.5">
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Foto Hero (Background)</p>
                  <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-150">
                    <div className="w-12 h-12 bg-slate-200 border border-slate-300 rounded-xl overflow-hidden flex items-center justify-center text-slate-400">
                      {project.websiteData.hero.image ? (
                        <img src={project.websiteData.hero.image} className="w-full h-full object-cover" alt="Hero" />
                      ) : (
                        <Upload className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1">
                      <input 
                        type="file" 
                        accept="image/*" 
                        id="hero-image-uploader" 
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageFieldUpload('hero.image', file, 'hero');
                        }}
                      />
                      <label 
                        htmlFor="hero-image-uploader"
                        className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 active:scale-98 rounded-xl text-xs font-bold text-indigo-600 inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                      >
                        {imageCompressing === 'hero' ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                            Loading...
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5" />
                            Upload Foto
                          </>
                        )}
                      </label>
                      <p className="text-[9px] text-slate-400 mt-1">Maks 800KB. Otomatis dikompres secara instan.</p>
                    </div>
                  </div>
                </div>
              </div>
            </EditorSection>

            {/* 3. Products Catalogue Section */}
            <EditorSection 
              id="products" 
              active={activeSection === 'products'}
              onActive={() => setActiveSection('products')}
              icon={<ShoppingBag className="w-4 h-4" />}
              label="3. Katalog Produk / Menu"
              onRegenerate={() => handleRegenerateStatus('products')}
              loading={isRegenerating}
            >
              <div className="space-y-4">
                {/* Shortcut to Products Page */}
                <button
                  type="button"
                  onClick={() => navigate(`/project/${projectId}/products`)}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 transition-all mb-2"
                >
                  <ShoppingBag className="w-4.5 h-4.5" />
                  + Kelola Semua Produk (Tambah/Urutkan)
                </button>

                {project.websiteData.products.length === 0 ? (
                  <p className="text-center py-6 text-slate-400 text-xs font-semibold uppercase tracking-wider bg-slate-50 rounded-2xl">Katalog Produk Kosong</p>
                ) : (
                  project.websiteData.products.map((p, i) => (
                    <div key={p.id} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-200 space-y-3.5">
                      <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded text-[9px] font-bold uppercase">Produk #{i+1}</span>
                      
                      <InputGroup label="Nama Produk" value={p.name} onChange={(v) => {
                        const newProducts = [...project.websiteData!.products];
                        newProducts[i].name = v;
                        handleUpdateContent('products', newProducts);
                      }} />
                      <InputGroup label="Harga" value={p.price} onChange={(v) => {
                        const newProducts = [...project.websiteData!.products];
                        newProducts[i].price = v;
                        handleUpdateContent('products', newProducts);
                      }} />
                      <InputGroup label="Deskripsi Produk" value={p.description || ''} onChange={(v) => {
                        const newProducts = [...project.websiteData!.products];
                        newProducts[i].description = v;
                        handleUpdateContent('products', newProducts);
                      }} />

                      {/* Photo upload for specific product row */}
                      <div className="space-y-1.5">
                        <p className="text-[10px] uppercase font-bold text-slate-400">Foto {p.name || `Produk ${i+1}`}</p>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-250 border border-slate-350 rounded-lg overflow-hidden flex items-center justify-center text-slate-400">
                            {p.image ? (
                              <img src={p.image} className="w-full h-full object-cover" alt="Product" />
                            ) : (
                              <Upload className="w-4 h-4 text-slate-300" />
                            )}
                          </div>
                          <div>
                            <input 
                              type="file" 
                              accept="image/*" 
                              id={`img-p-uploader-${p.id}`} 
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                if (!file.type.startsWith('image/')) {
                                  alert("Form harus file gambar!");
                                  return;
                                }
                                compressImage(file).then(base64 => {
                                  const newProducts = [...project.websiteData!.products];
                                  newProducts[i].image = base64;
                                  handleUpdateContent('products', newProducts);
                                }).catch(() => alert("Gagal memproses gambar."));
                              }}
                            />
                            <label 
                              htmlFor={`img-p-uploader-${p.id}`}
                              className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-indigo-600 font-bold rounded-xl text-[11px] cursor-pointer inline-flex items-center gap-1 shadow-sm"
                            >
                              Ganti Foto
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </EditorSection>

            {/* 4. About Us Section */}
            <EditorSection 
              id="about" 
              active={activeSection === 'about'}
              onActive={() => setActiveSection('about')}
              icon={<Info className="w-4 h-4" />}
              label="4. Tentang Kami / Cerita Usaha"
              onRegenerate={() => handleRegenerateStatus('about')}
              loading={isRegenerating}
            >
              <div className="space-y-4">
                <InputGroup label="Judul Section" value={project.websiteData.about.title} onChange={(v) => handleUpdateContent('about.title', v)} />
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Cerita Bisnis (Keterangan/Body)</p>
                  <textarea 
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold leading-relaxed h-32 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all resize-none"
                    value={project.websiteData.about.body}
                    onChange={(e) => handleUpdateContent('about.body', e.target.value)}
                  />
                </div>

                {/* About Section Image Uploader */}
                <div className="space-y-1.5">
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Foto Bisnis/Toko</p>
                  <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-150">
                    <div className="w-12 h-12 bg-slate-200 border border-slate-300 rounded-xl overflow-hidden flex items-center justify-center text-slate-400">
                      {project.websiteData.about.image ? (
                        <img src={project.websiteData.about.image} className="w-full h-full object-cover" alt="About" />
                      ) : (
                        <Upload className="w-5 h-5 animate-pulse" />
                      )}
                    </div>
                    <div className="flex-1">
                      <input 
                        type="file" 
                        accept="image/*" 
                        id="about-image-uploader" 
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageFieldUpload('about.image', file, 'about');
                        }}
                      />
                      <label 
                        htmlFor="about-image-uploader"
                        className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-xl text-xs font-bold text-indigo-600 inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                      >
                        {imageCompressing === 'about' ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                            Loading...
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5" />
                            Upload Foto
                          </>
                        )}
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </EditorSection>

            {/* 5. Frequently Asked Questions (FAQ) Section */}
            <EditorSection 
              id="faq" 
              active={activeSection === 'faq'}
              onActive={() => setActiveSection('faq')}
              icon={<HelpCircle className="w-4 h-4" />}
              label="5. Pertanyaan Umum (FAQ)"
              onRegenerate={() => handleRegenerateStatus('faq')}
              loading={isRegenerating}
            >
              <div className="space-y-4">
                {(project.websiteData.faq || []).map((qna, idx) => (
                  <div key={idx} className="p-4 bg-slate-50/70 border border-slate-200 rounded-2xl space-y-3">
                    <span className="px-2 py-0.5 bg-slate-200 text-slate-700 text-[9px] font-bold rounded uppercase">FAQ #{idx+1}</span>
                    <InputGroup 
                      label="Pertanyaan" 
                      value={qna.question} 
                      onChange={(v) => {
                        const newFaq = [...project.websiteData!.faq];
                        newFaq[idx].question = v;
                        handleUpdateContent('faq', newFaq);
                      }} 
                    />
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Jawaban</p>
                      <textarea
                        value={qna.answer}
                        onChange={(e) => {
                          const newFaq = [...project.websiteData!.faq];
                          newFaq[idx].answer = e.target.value;
                          handleUpdateContent('faq', newFaq);
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-250 rounded-xl text-xs font-medium focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all h-20 resize-none leading-relaxed"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </EditorSection>

            {/* 6. Contact and Maps updates Section */}
            <EditorSection 
              id="contact" 
              active={activeSection === 'contact'}
              onActive={() => setActiveSection('contact')}
              icon={<Phone className="w-4 h-4" />}
              label="6. Informasi Kontak & Maps"
            >
              <div className="space-y-4">
                <InputGroup label="WhatsApp (Nomor HP)" value={project.websiteData.contact.whatsapp} onChange={(v) => handleUpdateContent('contact.whatsapp', v)} />
                
                {/* Store address input - dynamically triggers iframe update across any templates */}
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Alamat Lengkap Toko</p>
                  <textarea
                    value={project.websiteData.contact.address}
                    onChange={(e) => handleUpdateContent('contact.address', e.target.value)}
                    placeholder="Alamat akan otomatis dikoordinasikan ke Google Maps embed..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all h-20 resize-none leading-relaxed"
                  />
                  <p className="text-[10px] text-green-600 bg-green-50 px-2.5 py-1.5 rounded-lg border border-green-200/50 mt-1.5 font-semibold">📍 Embed Google Maps pada website Anda otomatis memindai alamat di atas secara real-time.</p>
                </div>

                <InputGroup label="Jam Operasional Buka" value={project.websiteData.contact.hours} onChange={(v) => handleUpdateContent('contact.hours', v)} />
                <InputGroup label="Instagram Tautan (Opsional)" value={project.websiteData.contact.instagram || ''} onChange={(v) => handleUpdateContent('contact.instagram', v)} />
              </div>
            </EditorSection>

            {/* 7. Footer Section */}
            <EditorSection 
              id="footer" 
              active={activeSection === 'footer'}
              onActive={() => setActiveSection('footer')}
              icon={<Settings className="w-4 h-4" />}
              label="7. Footer & Penutup"
            >
              <div className="space-y-4">
                <InputGroup label="Tagline Penutup (Atau Slogan)" value={project.websiteData.footer.tagline} onChange={(v) => handleUpdateContent('footer.tagline', v)} />
              </div>
            </EditorSection>
          </div>
        </div>
      </div>
    </div>
  );
}

// Input control helper
function InputGroup({ label, value, onChange }: { label: string, value: string, onChange: (v: string) => void }) {
  return (
    <div>
      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">{label}</p>
      <input 
        type="text" 
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-205 rounded-xl text-xs font-semibold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
      />
    </div>
  );
}

// Sidebar expandable item control block
function EditorSection({ id, active, onActive, icon, label, children, onRegenerate, loading }: any) {
  return (
    <div className={cn("transition-all", active ? "scale-[1.01]" : "opacity-90")}>
      <div 
        onClick={onActive}
        className={cn(
          "w-full flex items-center justify-between p-4 rounded-2xl border transition-all mb-3 cursor-pointer select-none",
          active ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100" : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
        )}
      >
        <div className="flex items-center gap-3">
          {icon}
          <span className="font-extrabold text-xs tracking-tight uppercase tracking-wider">{label}</span>
        </div>
        {active && onRegenerate && (
          <button 
            type="button"
            disabled={loading}
            onClick={(e) => { e.stopPropagation(); onRegenerate?.(); }}
            className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors flex items-center gap-1"
            title="Generate ulang dengan AI"
          >
            <RotateCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
            <span className="text-[9px] font-extrabold uppercase">AI</span>
          </button>
        )}
      </div>
      
      {active && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="px-1.5 pb-4"
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { doc, getDoc, updateDoc, writeBatch, collection } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { aiService } from '../lib/ai';
import { AIAnalysis, WebsiteData, Project } from '../types';
import { Sparkles, CheckCircle, RefreshCcw } from 'lucide-react';

const LOADING_TEXTS = [
  "Menganalisis bisnis kamu...",
  "Menentukan strategi branding...",
  "Menulis konten website...",
  "Menyusun tampilan...",
  "Hampir selesai..."
];

export default function AnalysisPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [loadingStep, setLoadingStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(true);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let interval: any;
    if (isGenerating && loadingStep < LOADING_TEXTS.length - 1) {
      interval = setInterval(() => {
        setLoadingStep(s => s + 1);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isGenerating, loadingStep]);

  useEffect(() => {
    const runGeneration = async () => {
      try {
        const projectSnap = await getDoc(doc(db, 'projects', projectId!));
        if (!projectSnap.exists()) throw new Error("Project not found");
        
        const project = projectSnap.data() as Project;
        if (!project.businessInput) throw new Error("Business input missing");

        // Step 4A: Analysis
        const aiAnalysis = await aiService.analyzeBusiness(project.businessInput);
        setAnalysis(aiAnalysis);
        
        // Step 4B: Content
        const websiteData = await aiService.generateContent(project.businessInput, aiAnalysis);
        
        // Save products into the subcollection
        if (websiteData && websiteData.products && websiteData.products.length > 0) {
          const batch = writeBatch(db);
          websiteData.products.forEach((p: any, idx: number) => {
            const pId = p.id || `prod_${Date.now()}_${idx}`;
            const pRef = doc(db, 'projects', projectId!, 'products', pId);
            batch.set(pRef, {
              name: p.name,
              price: p.price || '',
              description: p.description || '',
              imageUrl: p.image || p.imageUrl || '',
              order: idx + 1,
              createdAt: Date.now(),
              updatedAt: Date.now()
            });
            p.id = pId;
          });
          await batch.commit();
        }

        // Keep root websiteData.products empty in the root project document
        const rootWebsiteData = { ...websiteData };
        rootWebsiteData.products = [];

        // Save to Firestore
        await updateDoc(doc(db, 'projects', projectId!), {
          aiAnalysis,
          websiteData: rootWebsiteData,
          templateId: aiAnalysis.templateId,
          status: 'generated',
          updatedAt: Date.now()
        });

        setIsGenerating(false);
      } catch (err: any) {
        console.error(err);
        setError(err.message || "Terjadi kesalahan saat generate website.");
        setIsGenerating(false);
      }
    };

    runGeneration();
  }, [projectId]);

  if (error) {
    return (
      <div className="h-screen bg-slate-50 flex items-center justify-center p-6 text-center">
        <div className="max-w-md bg-white p-10 rounded-3xl border border-slate-200">
          <div className="bg-red-50 text-red-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
            <RefreshCcw className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold mb-4">Ups! Ada Masalah</h1>
          <p className="text-slate-600 mb-8">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-50 flex flex-col font-sans overflow-hidden">
      <AnimatePresence mode="wait">
        {isGenerating ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center p-6 text-center"
          >
            <div className="relative w-24 h-24 mb-10">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-4 border-slate-200 border-t-indigo-600 rounded-full"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="text-indigo-600 w-8 h-8" />
              </div>
            </div>
            
            <motion.p
              key={loadingStep}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-2xl font-bold text-slate-900"
            >
              {LOADING_TEXTS[loadingStep]}
            </motion.p>
            <p className="text-slate-500 mt-4">Mohon tunggu sebentar, AI sedang bekerja keras.</p>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col items-center justify-center p-6"
          >
            <div className="max-w-2xl w-full bg-white p-10 rounded-[40px] border border-indigo-100 shadow-2xl shadow-indigo-100/50 text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 animate-gradient-x" />
              
              <div className="bg-green-50 text-green-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8">
                <CheckCircle className="w-10 h-10" />
              </div>
              
              <h1 className="text-4xl font-bold mb-4">Website-mu Sudah Jadi!</h1>
              <p className="text-slate-600 mb-10 text-lg leading-relaxed">
                AI telah menganalisis bisnismu dan menentukan identitas brand yang paling cocok. Mari lihat hasilnya!
              </p>

              {analysis && (
                <div className="grid grid-cols-2 gap-4 mb-10 text-left">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Brand Name</p>
                    <p className="font-bold text-slate-900">{analysis.brandName}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Tone</p>
                    <p className="font-bold text-slate-900 capitalize">{analysis.tone}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 col-span-2">
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Colors</p>
                    <div className="flex gap-2">
                      {Object.values(analysis.colors).map((c, i) => (
                        <div key={i} className="w-6 h-6 rounded-full border border-white shadow-sm" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <button 
                onClick={() => navigate(`/project/${projectId}/preview`)}
                className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-bold text-xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
              >
                Lihat Preview Website
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

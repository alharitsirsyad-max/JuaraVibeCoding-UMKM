import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { CheckCircle, Share2, Globe, MessageCircle, Copy, ArrowLeft } from 'lucide-react';
import { cn } from '../lib/utils';

export default function PublishedPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<any>(null);
  const [isPublishing, setIsPublishing] = useState(true);
  const [publishedUrl, setPublishedUrl] = useState('');

  useEffect(() => {
    const publish = async () => {
      try {
        const snap = await getDoc(doc(db, 'projects', projectId!));
        if (snap.exists()) {
          const data = snap.data();
          // Simulate publishing delay
          await new Promise(r => setTimeout(r, 2000));
          
          const url = `${window.location.origin}/view/${projectId}`;
          await updateDoc(doc(db, 'projects', projectId!), {
            status: 'published',
            publishedUrl: url,
            updatedAt: Date.now()
          });
          
          setProject(data);
          setPublishedUrl(url);
          setIsPublishing(false);
        }
      } catch (err) {
        console.error(err);
      }
    };
    publish();
  }, [projectId]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(publishedUrl);
    alert('Link disalin!');
  };

  const shareWA = () => {
    const text = `Halo! Kunjungi website bisnis saya: ${publishedUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  if (isPublishing) {
    return (
      <div className="h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <motion.div 
          animate={{ scale: [1, 1.1, 1] }} 
          transition={{ repeat: Infinity, duration: 2 }}
          className="bg-indigo-600 text-white p-6 rounded-3xl mb-8 shadow-2xl shadow-indigo-200"
        >
          <Globe className="w-12 h-12" />
        </motion.div>
        <h1 className="text-3xl font-bold mb-4">Mempublikasikan Website...</h1>
        <p className="text-slate-500">Mendaftarkan domain dan menyiapkan server untukmu.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-xl w-full bg-white p-12 rounded-[40px] border border-indigo-100 shadow-2xl text-center relative overflow-hidden"
      >
        <div className="bg-green-50 text-green-600 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner shadow-green-100">
          <CheckCircle className="w-12 h-12" />
        </div>

        <h1 className="text-4xl font-bold mb-4 italic tracking-tight">Horee! Website-m Live!</h1>
        <p className="text-slate-600 mb-10 text-lg">
          Bisnis **{project?.businessInput?.businessName}** sekarang sudah punya rumah di internet.
        </p>

        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3 mb-8">
          <Globe className="w-5 h-5 text-indigo-600" />
          <input 
            readOnly 
            value={publishedUrl}
            className="flex-1 bg-transparent border-none text-sm font-bold text-slate-700 focus:outline-none"
          />
          <button onClick={copyToClipboard} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <Copy className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-10">
          <button 
            onClick={shareWA}
            className="flex items-center justify-center gap-2 bg-[#25D366] text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg shadow-green-100"
          >
            <MessageCircle className="w-5 h-5" />
            Share WA
          </button>
          <button 
             onClick={() => navigate('/dashboard')}
             className="flex items-center justify-center gap-2 bg-slate-100 text-slate-600 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
            Dashboard
          </button>
        </div>

        <button 
          onClick={() => window.open(publishedUrl)}
          className="w-full border-2 border-indigo-600 text-indigo-600 py-4 rounded-2xl font-bold text-lg hover:bg-indigo-50 transition-all"
        >
          Lihat Website Sekarang
        </button>
      </motion.div>
    </div>
  );
}

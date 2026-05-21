import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { collection, query, where, getDocs, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { Project } from '../types';
import { Plus, Globe, ExternalLink, Trash2, Layout, Clock, CheckCircle } from 'lucide-react';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      if (!user) return;
      try {
        const q = query(collection(db, 'projects'), where('userId', '==', user.uid));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
        setProjects(data.sort((a, b) => b.updatedAt - a.updatedAt));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [user]);

  const handleCreateNew = async () => {
    if (!user) return;
    try {
      const docRef = await addDoc(collection(db, 'projects'), {
        userId: user.uid,
        status: 'draft',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      navigate(`/project/${docRef.id}/input`);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Hapus proyek ini?')) return;
    try {
      await deleteDoc(doc(db, 'projects', id));
      setProjects(projects.filter(p => p.id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <header className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <Layout className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">Dashboard</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500 hidden md:inline">{user?.email}</span>
            <button 
              onClick={() => auth.signOut()}
              className="text-sm text-slate-600 hover:text-red-600 font-medium"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h1 className="text-3xl font-bold mb-2">Proyek Saya</h1>
            <p className="text-slate-500">Kelola web-bisnis yang sudah kamu buat.</p>
          </div>
          <button 
            onClick={handleCreateNew}
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Buat Website Baru
          </button>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-48 bg-slate-200 rounded-3xl animate-pulse" />)}
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
            <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <Globe className="text-slate-400 w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold mb-2">Belum ada website</h2>
            <p className="text-slate-500 mb-8">Mulailah dengan membuat website pertamamu.</p>
            <button 
              onClick={handleCreateNew}
              className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all"
            >
              Gas Buat Sekarang!
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => navigate(project.status === 'draft' ? `/project/${project.id}/input` : `/project/${project.id}/preview`)}
                className="bg-white p-6 rounded-3xl border border-slate-200 hover:border-indigo-300 transition-all cursor-pointer group hover:shadow-xl hover:shadow-indigo-50/50 relative overflow-hidden"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                    project.status === 'published' ? 'bg-green-50 text-green-600' :
                    project.status === 'generated' ? 'bg-indigo-50 text-indigo-600' :
                    'bg-slate-100 text-slate-500'
                  }`}>
                    {project.status === 'published' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                    {project.status === 'published' ? 'Published' : project.status === 'generated' ? 'Sudah Generate' : 'Draft'}
                  </div>
                  <button 
                    onClick={(e) => handleDelete(project.id, e)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="text-xl font-bold mb-2 group-hover:text-indigo-600 transition-colors">
                  {project.businessInput?.businessName || 'Bisnis Tanpa Nama'}
                </h3>
                <p className="text-sm text-slate-500 mb-6 line-clamp-2">
                  {project.businessInput?.businessType || 'Belum diatur'}
                </p>

                <div className="flex items-center justify-between pt-6 border-t border-slate-100">
                  <span className="text-xs text-slate-400">
                    Update: {new Date(project.updatedAt).toLocaleDateString('id-ID')}
                  </span>
                  <div className="flex gap-2 items-center">
                    {project.publishedUrl && (
                      <a 
                        href={project.publishedUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    {project.status !== 'draft' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/project/${project.id}/products`);
                        }}
                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-150 text-indigo-700 text-xs font-bold rounded-xl transition-all"
                      >
                        Kelola Produk
                      </button>
                    )}
                    <button className="text-sm font-bold text-indigo-600 hover:underline">
                      Lanjutkan
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

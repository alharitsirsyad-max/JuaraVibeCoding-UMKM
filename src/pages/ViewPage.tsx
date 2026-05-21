import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc, collection, getDocs, query, orderBy, writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebase';
import TemplateKulinerModern from '../components/TemplateKulinerModern';
import TemplateJasaProfesional from '../components/TemplateJasaProfesional';
import TemplateKulinerKlasik from '../components/TemplateKulinerKlasik';
import TemplateProdukFashion from '../components/TemplateProdukFashion';
import TemplateTokoKelontong from '../components/TemplateTokoKelontong';
import TemplateProdukElektronik from '../components/TemplateProdukElektronik';
import TemplateTokoUmum from '../components/TemplateTokoUmum';
import { Project } from '../types';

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

export default function ViewPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const snap = await getDoc(doc(db, 'projects', projectId!));
        if (snap.exists()) {
          const projectData = { id: snap.id, ...snap.data() } as Project;
          
          // Fetch products from subcollection sorted by order
          const productsRef = collection(db, 'projects', projectId!, 'products');
          const q = query(productsRef, orderBy('order', 'asc'));
          const prodSnap = await getDocs(q);
          const productsList: any[] = [];
          prodSnap.forEach((doc) => {
            productsList.push({ id: doc.id, ...doc.data() });
          });

          // Retroactive migration if subcollection has no products but root doc had products
          if (productsList.length === 0 && projectData.websiteData?.products?.length > 0) {
            const batch = writeBatch(db);
            const migrated = projectData.websiteData.products.map((p: any, idx: number) => {
              const pId = p.id || `p_${Date.now()}_${idx}`;
              const pRef = doc(db, 'projects', projectId!, 'products', pId);
              const data = {
                name: p.name || '',
                price: p.price || '',
                description: p.description || '',
                imageUrl: p.image || p.imageUrl || '',
                order: idx + 1,
                createdAt: Date.now(),
                updatedAt: Date.now()
              };
              batch.set(pRef, data);
              return { id: pId, ...data };
            });
            await batch.commit();
            projectData.websiteData.products = migrated.map(p => ({
              id: p.id,
              name: p.name,
              description: p.description,
              price: p.price,
              image: p.imageUrl
            }));
          } else {
            projectData.websiteData.products = productsList.map(p => ({
              id: p.id,
              name: p.name,
              description: p.description || '',
              price: p.price || '',
              image: p.imageUrl || p.image || ''
            }));
          }

          setProject(projectData);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [projectId]);

  if (loading) return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-50">
      <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="font-bold text-slate-400 tracking-widest uppercase text-xs">UMKM.AI loading...</p>
    </div>
  );

  if (!project || !project.websiteData || !project.aiAnalysis) return (
    <div className="h-screen w-screen flex items-center justify-center">
      <h1 className="text-xl font-bold text-slate-400">Website tidak ditemukan.</h1>
    </div>
  );

  return <TemplateRenderer project={project} />;
}

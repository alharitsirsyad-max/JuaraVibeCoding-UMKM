import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { doc, getDoc, updateDoc, collection, getDocs, setDoc, deleteDoc, writeBatch, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion } from 'motion/react';
import { 
  ArrowLeft, Plus, Trash2, Upload, GripVertical, Save, 
  CheckCircle, Loader2, RefreshCw, AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';
import { 
  DndContext, 
  closestCenter, 
  PointerSensor, 
  useSensor, 
  useSensors 
} from '@dnd-kit/core';
import { 
  SortableContext, 
  verticalListSortingStrategy, 
  useSortable,
  arrayMove
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface ProductItem {
  id: string;
  name: string;
  price: string;
  description: string;
  imageUrl?: string;
  order: number;
}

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

interface ManageProductCardProps {
  key?: any;
  id: string;
  index: number;
  product: ProductItem;
  totalCount: number;
  onUpdate: (field: keyof ProductItem, value: any) => void;
  onUploadImage: (file: File) => void | Promise<void>;
  onDelete: () => void;
}

function SortableProductRow({
  id,
  index,
  product,
  totalCount,
  onUpdate,
  onUploadImage,
  onDelete
}: ManageProductCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex gap-4 items-start transition-all",
        isDragging ? "shadow-xl ring-2 ring-indigo-500/20" : "hover:border-slate-300"
      )}
    >
      {/* Drag & Drop Handle */}
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-600 mt-2 flex-shrink-0"
      >
        <GripVertical className="w-5 h-5" />
      </div>

      <div className="flex-1 space-y-4 min-w-0">
        <div className="flex justify-between items-center">
          <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full font-mono font-bold text-[10px] uppercase">
            Produk #{index + 1}
          </span>
          <button
            type="button"
            disabled={totalCount <= 1}
            onClick={onDelete}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            title="Hapus Produk"
          >
            <Trash2 className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest block mb-1.5">Nama Produk <span className="text-red-500">*</span></label>
            <input
              type="text"
              required
              placeholder="Contoh: Kripik Singkong Balado"
              value={product.name}
              onChange={(e) => onUpdate('name', e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest block mb-1.5">Harga (Opsional)</label>
            <input
              type="text"
              placeholder="Contoh: Rp 15.000, Hubungi WA"
              value={product.price}
              onChange={(e) => onUpdate('price', e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest block mb-1.5">Deskripsi Singkat (Opsional)</label>
          <textarea
            placeholder="Kelebihan produk ini dlm 1 kalimat pendek..."
            value={product.description}
            onChange={(e) => onUpdate('description', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all h-20 resize-none leading-relaxed"
          />
        </div>

        {/* Thumbnail and Upload Button */}
        <div className="flex items-center gap-4 pt-1">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex-shrink-0 overflow-hidden flex items-center justify-center relative group">
            {product.imageUrl ? (
              <img src={product.imageUrl} className="w-full h-full object-cover" alt="Product thumbnail" />
            ) : (
              <Upload className="w-6 h-6 text-slate-300" />
            )}
          </div>
          <div className="flex-1">
            <input
              type="file"
              accept="image/*"
              id={`prod-image-${product.id}`}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadImage(file);
              }}
            />
            <label
              htmlFor={`prod-image-${product.id}`}
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-xs cursor-pointer inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              <Upload className="w-4 h-4 text-slate-500" />
              Ganti / Upload Foto
            </label>
            <p className="text-[10px] text-slate-400 mt-1.5">Maksimal 800KB. Foto akan dikompres secara instan untuk hemat kuota.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ManageProductsPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [projectTitle, setProjectTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved' | 'failed'>('idle');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    const loadProducts = async () => {
      try {
        // Load parent project details
        const snap = await getDoc(doc(db, 'projects', projectId!));
        if (snap.exists()) {
          const data = snap.data();
          setProjectTitle(data.businessInput?.businessName || 'Usaha Saya');

          // Read products subcollection sorted by order
          const productsRef = collection(db, 'projects', projectId!, 'products');
          const q = query(productsRef, orderBy('order', 'asc'));
          const prodSnap = await getDocs(q);
          
          let list: ProductItem[] = [];
          prodSnap.forEach((doc) => {
            const pData = doc.data();
            list.push({
              id: doc.id,
              name: pData.name || '',
              price: pData.price || '',
              description: pData.description || '',
              imageUrl: pData.imageUrl || pData.image || '',
              order: pData.order ?? 0
            });
          });

          // Retroactive migration if empty
          if (list.length === 0 && data.websiteData?.products?.length > 0) {
            list = data.websiteData.products.map((p: any, idx: number) => ({
              id: p.id || `p_${Date.now()}_${idx}`,
              name: p.name || '',
              price: p.price || '',
              description: p.description || '',
              imageUrl: p.image || p.imageUrl || '',
              order: idx + 1
            }));
            setIsDirty(true);
          } else if (list.length === 0) {
            // Guarantee at least 1 products
            list.push({
              id: `prod-${Date.now()}-0`,
              name: '',
              price: '',
              description: '',
              imageUrl: '',
              order: 1
            });
            setIsDirty(true);
          }

          setProducts(list);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, [projectId]);

  const handleUpdate = (id: string, field: keyof ProductItem, val: any) => {
    setProducts(state => 
      state.map(p => {
        if (p.id === id) {
          setIsDirty(true);
          setSaveStatus('idle');
          return { ...p, [field]: val };
        }
        return p;
      })
    );
  };

  const handleImageUpload = async (id: string, file: File) => {
    try {
      const base64 = await compressImage(file);
      handleUpdate(id, 'imageUrl', base64);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = (id: string) => {
    if (products.length <= 1) return;
    setProducts(state => state.filter(p => p.id !== id));
    setIsDirty(true);
    setSaveStatus('idle');
  };

  const handleAddProduct = () => {
    const maxOrder = products.reduce((max, p) => Math.max(max, p.order || 0), 0);
    const newProduct: ProductItem = {
      id: `prod-${Date.now()}-${products.length}`,
      name: '',
      price: '',
      description: '',
      imageUrl: '',
      order: maxOrder + 1
    };
    setProducts(state => [...state, newProduct]);
    setIsDirty(true);
    setSaveStatus('idle');
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = products.findIndex(p => p.id === active.id);
      const newIndex = products.findIndex(p => p.id === over.id);
      const reordered = (arrayMove(products, oldIndex, newIndex) as ProductItem[]).map((p, idx) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        description: p.description,
        imageUrl: p.imageUrl,
        order: idx + 1
      }));
      setProducts(reordered);
      setIsDirty(true);
      setSaveStatus('idle');
    }
  };

  const handleSave = async () => {
    // Validation
    const hasInvalidProduct = products.some(p => !p.name.trim());
    if (hasInvalidProduct) {
      alert("Semua produk wajib memiliki nama sebelum disimpan.");
      return;
    }

    setSaving(true);
    try {
      const batch = writeBatch(db);

      // Fetch all existing subcollection IDs to delete anything that's no longer present
      const preRef = collection(db, 'projects', projectId!, 'products');
      const snap = await getDocs(preRef);
      const existingIds = snap.docs.map(doc => doc.id);
      const currentIds = products.map(p => p.id);

      // Delete removed documents
      const toDelete = existingIds.filter(id => !currentIds.includes(id));
      for (const dId of toDelete) {
        const dRef = doc(db, 'projects', projectId!, 'products', dId);
        batch.delete(dRef);
      }

      // Add & update present documents
      products.forEach((p) => {
        const pRef = doc(db, 'projects', projectId!, 'products', p.id);
        batch.set(pRef, {
          name: p.name,
          price: p.price || '',
          description: p.description || '',
          imageUrl: p.imageUrl || '',
          order: p.order,
          updatedAt: Date.now()
        }, { merge: true });
      });

      await batch.commit();

      // Also tell the parent projects document that things were updated
      await updateDoc(doc(db, 'projects', projectId!), {
        updatedAt: Date.now()
      });

      setIsDirty(false);
      setSaveStatus('saved');
    } catch (err) {
      console.error(err);
      setSaveStatus('failed');
    } finally {
      setSaving(false);
    }
  };

  const handleGoBack = () => {
    if (isDirty) {
      const confirmLeave = window.confirm("Perubahan belum disimpan. Yakin ingin meninggalkan halaman?");
      if (!confirmLeave) return;
    }
    // Go back to preview editor
    navigate(`/project/${projectId}/preview`);
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-50 font-sans">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
        <p className="font-bold text-slate-400 text-xs uppercase tracking-widest">Memuat database produk...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-35 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            type="button" 
            onClick={handleGoBack} 
            className="p-2.5 hover:bg-slate-100 rounded-full text-slate-600 transition-colors border border-slate-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400 font-bold">UMKM Dashboard</span>
            <h1 className="text-xl font-bold text-slate-900 leading-tight">Kelola Produk: {projectTitle}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {saveStatus === 'saved' && (
            <span className="text-xs text-green-600 font-semibold flex items-center gap-1.5 bg-green-50 px-3 py-1.5 rounded-full border border-green-200/50">
              <CheckCircle className="w-4 h-4" />
              Perubahan disimpan
            </span>
          )}
          {saveStatus === 'failed' && (
            <span className="text-xs text-red-600 font-semibold flex items-center gap-1.5 bg-red-50 px-3 py-1.5 rounded-full border border-red-200/50">
              <AlertCircle className="w-4 h-4" />
              Gagal menyimpan
            </span>
          )}
          {isDirty && saveStatus === 'idle' && (
            <span className="text-xs text-amber-600 font-semibold flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200/50">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              Ada perubahan belum disimpan
            </span>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className={cn(
              "px-5 py-2.5 rounded-2xl text-xs font-bold font-sans flex items-center gap-2 shadow-lg transition-all",
              isDirty 
                ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100 hover:shadow-indigo-200" 
                : "bg-slate-100 text-slate-400 cursor-default"
            )}
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sinking...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Simpan Perubahan
              </>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 mt-8 space-y-6">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-8 rounded-[32px] text-white shadow-xl shadow-indigo-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
          <h2 className="text-lg font-extrabold mb-1.5">Manajemen Katalog Produk</h2>
          <p className="text-xs text-white/80 leading-relaxed max-w-xl">
            Tambahkan semua produk unggulan, makanan, atau jasa usahamu lengkap dengan keterangan harga dan foto. Website-mu akan diperbarui secara real-time. Gunakan logo grip di kiri atas setiap kartu untuk mengatur posisi tampil produk dengan drag-and-drop.
          </p>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={products.map(p => p.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-4">
              {products.map((product, idx) => (
                <SortableProductRow
                  key={product.id}
                  id={product.id}
                  index={idx}
                  product={product}
                  totalCount={products.length}
                  onUpdate={(f, v) => handleUpdate(product.id, f, v)}
                  onUploadImage={(file) => handleImageUpload(product.id, file)}
                  onDelete={() => handleDelete(product.id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        <div className="flex justify-center pt-4">
          <button
            type="button"
            onClick={handleAddProduct}
            className="px-6 py-4 border border-dashed border-slate-300 bg-white hover:bg-slate-50 text-indigo-600 hover:text-indigo-700 font-extrabold rounded-3xl text-sm flex items-center justify-center gap-2 w-full shadow-sm hover:shadow transition-all"
          >
            <Plus className="w-5 h-5 text-indigo-500" />
            Tambah Kartu Produk Baru
          </button>
        </div>
      </main>
    </div>
  );
}

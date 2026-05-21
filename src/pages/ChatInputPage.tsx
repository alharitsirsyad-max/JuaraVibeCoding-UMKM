import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { BusinessInput, Product } from '../types';
import { 
  Send, ArrowLeft, Bot, User, Upload, X, Check, 
  GripVertical, Trash2, Plus 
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

interface ExpandedBusinessInput extends BusinessInput {
  templateChoice?: 'ai-pilih' | 'pilih-sendiri';
  templateId?: string;
}

const QUESTIONS = [
  { id: 'businessName', question: "Halo! Saya asisten AI-mu. Apa nama usaha kamu?", type: 'text' },
  { id: 'businessType', question: "Menarik! Kamu menjual produk atau layanan apa? Ceritakan sedikit.", type: 'text' },
  { id: 'targetMarket', question: "Siapa target pelanggan utamamu? (Contoh: Mahasiswa, Ibu Rumah Tangga, dll)", type: 'text' },
  { id: 'location', question: "Di kota mana usahamu berada?", type: 'text' },
  { id: 'advantage', question: "Apa yang membuat usahamu beda dari yang lain? Apa keunggulannya?", type: 'text' },
  { id: 'whatsapp', question: "Berapa nomor WhatsApp yang bisa dihubungi pelanggan?", type: 'text' },
  { 
    id: 'stylePreference', 
    question: "Tampilan website yang kamu inginkan seperti apa?", 
    type: 'options',
    options: ['modern', 'elegan', 'colorful', 'minimalis']
  },
  { 
    id: 'goal', 
    question: "Apa tujuan utama websitemu?", 
    type: 'options',
    options: ['order-whatsapp', 'katalog', 'booking', 'branding']
  },
  {
    id: 'templateChoice',
    question: "Apakah kamu ingin memilih template visual sendiri atau biarkan AI cerdas kami merekomendasikan template terbaik secara otomatis?",
    type: 'options',
    options: ['ai-pilih', 'pilih-sendiri']
  },
  {
    id: 'templateId',
    question: "Pilihlah salah satu dari 6 template visual berikut yang paling cocok untuk usahamu:",
    type: 'template-selector'
  }
];

const TEMPLATE_DETAILS = [
  { id: 'kuliner-modern', name: 'Kuliner Modern', desc: 'Hero Background, Menu Scroll Grid Horizontal. Warna Cokelat & Krem Bata.', badge: 'Kuliner' },
  { id: 'kuliner-klasik', name: 'Kuliner Tradisional', desc: 'Hero Split Screen, Daftar Menu List Vertikal Klasik. Warna Hijau & Emas.', badge: 'Tradisional/Sajian' },
  { id: 'jasa-profesional', name: 'Jasa Profesional', desc: 'Modern Clean layout dengan highlights Layanan Spesifik.', badge: 'Jasa' },
  { id: 'produk-elektronik', name: 'Gadget & Elektronik', desc: 'Hero Gelap Aksen Neon Tech-Modern dengan detail spesifikasi.', badge: 'Tech/Gadget' },
  { id: 'produk-fashion', name: 'Butik Fashion Modern', desc: 'Layout Editorial - Potret Foto Portrait Eksklusif di kanan.', badge: 'Fashion/Apparel' },
  { id: 'toko-umum', name: 'Toko Umum & Retail', desc: 'Bersih, grid 3 kolom simetris. Serbabisnis umum yang ramah.', badge: 'Retail/Toko' }
];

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

interface SortableProductCardProps {
  key?: any;
  id: string;
  index: number;
  product: {
    id: string;
    name: string;
    price: string;
    description: string;
    image?: string;
  };
  totalCount: number;
  onUpdate: (field: string, value: string) => void;
  onUploadImage: (file: File) => void | Promise<void>;
  onDelete: () => void;
}

function SortableProductCard({
  id,
  index,
  product,
  totalCount,
  onUpdate,
  onUploadImage,
  onDelete
}: SortableProductCardProps) {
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
      className="bg-white p-5 rounded-2xl border border-slate-200 flex gap-4 items-start shadow-sm hover:shadow-md transition-shadow relative"
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-600 mt-2 flex-shrink-0"
      >
        <GripVertical className="w-5 h-5" />
      </div>

      {/* Product Content Fields */}
      <div className="flex-1 space-y-3 min-w-0">
        <div className="flex justify-between items-start gap-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Produk #{index + 1}</p>
          <button
            type="button"
            disabled={totalCount <= 1}
            onClick={onDelete}
            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">Nama Produk <span className="text-red-500">*</span></label>
            <input
              type="text"
              required
              placeholder="Pashmina Hijab Premium"
              value={product.name}
              onChange={(e) => onUpdate('name', e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">Harga (Opsional)</label>
            <input
              type="text"
              placeholder="Contoh: Rp 45.000 / Gratis"
              value={product.price}
              onChange={(e) => onUpdate('price', e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        <div>
          <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">Deskripsi Singkat (Opsional)</label>
          <textarea
            placeholder="Terbuat dari bahan sutra premium ber-serat halus..."
            value={product.description}
            onChange={(e) => onUpdate('description', e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 h-14 resize-none leading-relaxed"
          />
        </div>

        {/* Thumbnail and Upload Button */}
        <div className="flex items-center gap-3 pt-1">
          <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex-shrink-0 overflow-hidden flex items-center justify-center">
            {product.image ? (
              <img src={product.image} className="w-full h-full object-cover" alt="Thumbnail" />
            ) : (
              <Upload className="w-4 h-4 text-slate-400" />
            )}
          </div>
          <div className="flex-1">
            <input
              type="file"
              accept="image/*"
              id={`upload-${product.id}`}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadImage(file);
              }}
            />
            <label
              htmlFor={`upload-${product.id}`}
              className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-lg text-[11px] cursor-pointer inline-flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-slate-400" />
              Upload Foto
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChatInputPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [chatHistory, setChatHistory] = useState<{ role: 'ai' | 'user', text: string }[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [businessInput, setBusinessInput] = useState<Partial<ExpandedBusinessInput>>({});

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    if (chatHistory.length === 0) {
      setChatHistory([{ role: 'ai', text: QUESTIONS[0].question }]);
    }
  }, []);

  const handleSend = async (value: string) => {
    const question = QUESTIONS[currentStep];
    const newHistory = [...chatHistory, { role: 'user' as const, text: value }];
    
    const newInput = { ...businessInput };
    if (question.id !== 'products') {
      // @ts-ignore
      newInput[question.id] = value;
    }
    setBusinessInput(newInput);
    setInputValue('');

    // Flow Routing: skip templateId manual selection if AI choice is selected
    let nextStep = currentStep + 1;
    if (question.id === 'templateChoice' && value === 'ai-pilih') {
      nextStep = currentStep + 2; // skip templateId question index
    }

    if (nextStep < QUESTIONS.length) {
      setCurrentStep(nextStep);
      setChatHistory([...newHistory, { role: 'ai' as const, text: QUESTIONS[nextStep].question }]);
    } else {
      // Completed
      await saveAndProceed(newInput);
    }
  };

  const saveAndProceed = async (inputToSave: Partial<ExpandedBusinessInput>) => {
    try {
      const data: Record<string, any> = {
        businessInput: inputToSave,
        updatedAt: Date.now()
      };
      
      if (inputToSave.templateId) {
        data.templateId = inputToSave.templateId;
      }

      await updateDoc(doc(db, 'projects', projectId!), data);
      navigate(`/project/${projectId}/generate`);
    } catch (error) {
      console.error(error);
    }
  };

  const handleProductUpdate = (id: string, field: string, value: string) => {
    const list = [...(businessInput.products || [])];
    const idx = list.findIndex(p => p.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], [field]: value };
      setBusinessInput(p => ({ ...p, products: list }));
    }
  };

  const handleProductImageUpload = async (id: string, file: File) => {
    try {
      const base64 = await compressImage(file, 1200, 1200, 0.75); // max 800kb requirement
      const list = [...(businessInput.products || [])];
      const idx = list.findIndex(p => p.id === id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], image: base64 };
        setBusinessInput(p => ({ ...p, products: list }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleProductDelete = (id: string) => {
    const list = (businessInput.products || []).filter(p => p.id !== id);
    setBusinessInput(p => ({ ...p, products: list }));
  };

  const addProductRow = () => {
    const list = [...(businessInput.products || [])];
    list.push({
      id: `prod-${Date.now()}-${list.length}`,
      name: '',
      price: '',
      description: '',
      image: ''
    });
    setBusinessInput(p => ({ ...p, products: list }));
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const list = [...(businessInput.products || [])];
      const oldIndex = list.findIndex(p => p.id === active.id);
      const newIndex = list.findIndex(p => p.id === over.id);
      const reorderedList = arrayMove(list, oldIndex, newIndex);
      setBusinessInput(p => ({ ...p, products: reorderedList }));
    }
  };

  const currentQuestion = QUESTIONS[currentStep];

  return (
    <div className="h-screen bg-slate-50 flex flex-col font-sans overflow-hidden">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-4 z-15 flex-shrink-0">
        <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <span className="font-bold text-slate-900 text-base">Setup UMKM.AI</span>
          <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider mt-0.5">
            Langkah {currentStep + 1} dari {QUESTIONS.length}
          </p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="max-w-2xl mx-auto space-y-6 pb-20">
          <AnimatePresence mode="popLayout">
            {chatHistory.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={cn(
                  "flex items-end gap-3",
                  msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                  msg.role === 'ai' ? "bg-indigo-600 text-white animate-bounce" : "bg-slate-200 text-slate-600"
                )}>
                  {msg.role === 'ai' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                </div>
                <div className={cn(
                  "max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed",
                  msg.role === 'ai' 
                    ? "bg-white border border-slate-200 text-slate-900 rounded-bl-none shadow-sm" 
                    : "bg-indigo-600 text-white rounded-br-none"
                )}>
                  {msg.text}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <footer className="bg-white border-t border-slate-200 p-6 shadow-xl flex-shrink-0 z-20">
        <div className="max-w-2xl mx-auto">
          {currentQuestion.type === 'options' ? (
            <div className="flex flex-wrap gap-3 justify-center mb-2">
              {currentQuestion.options?.map(opt => (
                <button
                  key={opt}
                  onClick={() => handleSend(opt)}
                  className="px-6 py-3 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-2xl font-bold hover:bg-indigo-600 hover:text-white transition-all text-sm shadow-sm capitalize"
                >
                  {opt === 'ai-pilih' ? '🤖 Biarkan AI Memilih' : opt === 'pilih-sendiri' ? '🎨 Pilih Sendiri' : opt.replace('-', ' ')}
                </button>
              ))}
            </div>
          ) : currentQuestion.type === 'template-selector' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[250px] overflow-y-auto p-1 border border-slate-100 rounded-xl">
                {TEMPLATE_DETAILS.map(tmpl => (
                  <button
                    key={tmpl.id}
                    onClick={() => handleSend(tmpl.id)}
                    className="p-4 bg-slate-50 border border-slate-200 hover:border-indigo-500 rounded-2xl text-left transition-all hover:bg-indigo-50/20 group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-slate-900 text-sm group-hover:text-indigo-600">{tmpl.name}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-mono text-[9px] uppercase font-bold">{tmpl.badge}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">{tmpl.desc}</p>
                    </div>
                    <div className="mt-3 text-xs font-bold text-indigo-600 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span>Gunakan Template</span>
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : currentQuestion.type === 'products-manager' ? (
            <div className="space-y-4 font-sans max-h-[400px] overflow-y-auto p-1">
              <p className="text-xs text-slate-500 font-semibold mb-2">Tersedia {businessInput.products?.length || 0} Produk. Kamu wajib memasukkan minimal 1 produk dengan nama.</p>
              
              <DndContext 
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext 
                  items={(businessInput.products || []).map(p => p.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-3">
                    {(businessInput.products || []).map((product, idx) => (
                      <SortableProductCard
                        key={product.id}
                        id={product.id}
                        index={idx}
                        product={product}
                        totalCount={(businessInput.products || []).length}
                        onUpdate={(field, val) => handleProductUpdate(product.id, field, val)}
                        onUploadImage={(file) => handleProductImageUpload(product.id, file)}
                        onDelete={() => handleProductDelete(product.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>

              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={addProductRow}
                  className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-indigo-600 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Produk
                </button>

                <button
                  onClick={() => {
                    const hasValidProduct = (businessInput.products || []).some(p => p.name?.trim());
                    if (!hasValidProduct) {
                      alert('Masukkan minimal 1 produk dengan nama sebelum melanjutkan!');
                      return;
                    }
                    const count = businessInput.products?.length || 0;
                    handleSend(`Menyelesaikan Setup Usaha dengan ${count} Produk ter-upload.`);
                  }}
                  className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-xs hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-100"
                >
                  <span>Selesai &amp; Generate Website</span>
                  <Check className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="relative">
              <input 
                type="text"
                autoFocus
                placeholder="Ketik jawabanmu di sini..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && inputValue.trim() && handleSend(inputValue)}
                className="w-full pl-6 pr-14 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
              />
              <button 
                disabled={!inputValue.trim()}
                onClick={() => handleSend(inputValue)}
                className="absolute right-3 top-2.5 p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-100"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}

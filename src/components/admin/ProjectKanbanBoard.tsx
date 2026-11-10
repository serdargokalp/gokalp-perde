"use client";

import React, { useState, useEffect } from "react";
import {
  Kanban,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Trash2,
  Edit2,
  ExternalLink,
  ShieldCheck,
  User,
  Bot,
  AlertCircle,
  FolderGit2,
  Eye,
  X,
} from "lucide-react";

export type KanbanColumnId = "TODO" | "IN_PROGRESS" | "READY_TO_TEST" | "TEST" | "PROD";

export interface KanbanTask {
  id: string;
  title: string;
  description: string;
  column: KanbanColumnId;
  priority: "high" | "medium" | "low";
  category: "Frontend" | "Backend" | "CRM & RFM" | "Ödeme" | "UX & Tasarım" | "Stok & Ürün";
  createdBy: "Sinan" | "Antigravity";
  assignedTo: "Sinan" | "Antigravity";
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

const STORAGE_KEY = "designium_project_board_tasks_v1";

const INITIAL_TASKS: KanbanTask[] = [
  // PROD Tasks (Already verified and in production)
  {
    id: "task-01",
    title: "Tarih Filtreleri & Satış Grafikleri (Tab 1)",
    description: "Son 7 Gün, 30 Gün, 3 Ay, 6 Ay, 1 Yıl, Geçen Sene (2025) ve Özel Tarih aralığı filtreleri ve dinamik bar chart.",
    column: "PROD",
    priority: "high",
    category: "CRM & RFM",
    createdBy: "Sinan",
    assignedTo: "Antigravity",
    createdAt: "2026-10-27",
    updatedAt: "2026-10-28",
    completedAt: "2026-10-28",
  },
  {
    id: "task-02",
    title: "Sipariş Yönetimi Tarih Filtreleme & 10k+ Sayfalama (Tab 2)",
    description: "Siparişler sekmesinde tarih aralığı filtreleri ve 10.000 siparişe kadar donmayan yüksek performanslı sayfalama.",
    column: "PROD",
    priority: "high",
    category: "Frontend",
    createdBy: "Sinan",
    assignedTo: "Antigravity",
    createdAt: "2026-10-27",
    updatedAt: "2026-10-28",
    completedAt: "2026-10-28",
  },
  {
    id: "task-03",
    title: "RFM Müşteri Tablosu & 2000+ Müşteri Sayfalama (Tab 4)",
    description: "RFM skoru kaldırıldı, Sipariş Sayısı, Toplam Harcama, Son Sipariş (R) korundu. Satır içi WhatsApp kaldırıldı ve sayfalama eklendi.",
    column: "PROD",
    priority: "high",
    category: "CRM & RFM",
    createdBy: "Sinan",
    assignedTo: "Antigravity",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
    completedAt: "2026-10-28",
  },
  {
    id: "task-04",
    title: "Segment Rehberi & İnfobox Modalı (Tab 4)",
    description: "Segment filtresi yanına 10 RFM segmentinin kurallarını, davranışlarını ve aksiyon önerilerini içeren interaktif rehber tablosu eklendi.",
    column: "PROD",
    priority: "medium",
    category: "CRM & RFM",
    createdBy: "Sinan",
    assignedTo: "Antigravity",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
    completedAt: "2026-10-28",
  },
  {
    id: "task-05",
    title: "Lookbook Düzeni & Kart Boşlukları İyileştirmesi",
    description: "Look 01 ve Look 02 eşit 50/50 genişliğe ve aynı yüksekliğe getirildi. 2. karttaki devasa boşluk ve pin konumu düzeltildi.",
    column: "PROD",
    priority: "medium",
    category: "UX & Tasarım",
    createdBy: "Sinan",
    assignedTo: "Antigravity",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
    completedAt: "2026-10-28",
  },
  {
    id: "task-06",
    title: "Genel Kenar Boşlukları (Gutter / Padding) Ferahlatması",
    description: "Header, Hero, Katalog, Hakkımızda, Lookbook ve Footer bölümlerinde kenarlara yapışma sorunu çözüldü (px-6 -> px-16/20).",
    column: "PROD",
    priority: "medium",
    category: "UX & Tasarım",
    createdBy: "Sinan",
    assignedTo: "Antigravity",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
    completedAt: "2026-10-28",
  },
  {
    id: "task-07",
    title: "Sepet & Favoriler Çekmecesi Sağ Kenar Kesilme Düzeltmesi",
    description: "Mobilde sağ kenardaki fiyatlar, butonlar ve kapatma ikonunun ekran dışına taşması pl-6 çakışması kaldırılarak düzeltildi.",
    column: "PROD",
    priority: "high",
    category: "Frontend",
    createdBy: "Sinan",
    assignedTo: "Antigravity",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
    completedAt: "2026-10-28",
  },

  // READY_TO_TEST Tasks (Developed and tested by agent, waiting for user testing)
  {
    id: "task-08",
    title: "PayTR Sanal POS Entegrasyonu & 3D Secure Test Sandbox",
    description: "PayTR token API (/api/paytr/token), webhook onay rotası (/api/paytr/callback) ve test kartlarıyla çalışan 3D Secure simülatörü kuruldu.",
    column: "PROD",
    priority: "high",
    category: "Ödeme",
    createdBy: "Sinan",
    assignedTo: "Sinan",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
    completedAt: "2026-10-28",
  },
  {
    id: "task-09",
    title: "PayTR Dinamik Taksit Oranları Tablosu & Banka Aileleri",
    description: "Ödeme ekranında 8 büyük banka kart ailesi (Bonus, Maximum, World, Axess, CardFinans, Paraf vb.) için dinamik taksit ve oran tablosu.",
    column: "PROD",
    priority: "high",
    category: "Ödeme",
    createdBy: "Sinan",
    assignedTo: "Sinan",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
    completedAt: "2026-10-28",
  },
  {
    id: "task-10",
    title: "Bireysel Müşteriler İçin WhatsApp Sipariş Algısının Kaldırılması",
    description: "Checkout ekranından WhatsApp ödeme seçeneği kaldırıldı; ürün sayfalarındaki mesajlar sipariş yerine 'Stil & Bilgi Hattı'na dönüştürüldü.",
    column: "PROD",
    priority: "medium",
    category: "UX & Tasarım",
    createdBy: "Sinan",
    assignedTo: "Sinan",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
    completedAt: "2026-10-28",
  },

  // READY_TO_TEST Tasks (Developed and tested by agent, waiting for user testing)
  {
    id: "task-11",
    title: "Müşteri Adres Bilgisi Kaydı & Hızlı Sipariş Otomasyonu",
    description: "Örn. Defne müşterisi (+90 532 990 41 23) gibi kayıtlı müşterilerin telefon girildiğinde Nişantaşı adresinin otomatik gelmesi, VIP karşılama rozeti, sepet taslağının (draft) mobilde banka / OTP geçişinde korunması.",
    column: "READY_TO_TEST",
    priority: "high",
    category: "Backend",
    createdBy: "Sinan",
    assignedTo: "Sinan",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
  },
  {
    id: "task-12",
    title: "Ürün Numara / Varyant Ekleme & Satıştan Kaldırma Yönetimi",
    description: "Admin panelinde ve API seviyesinde (/api/catalog/products/[id]/variants/[size]/toggle) dinamik numara ekleme (örn: 35, 42), tek tıkla numara aktif/pasif yapma, çoklu görsel kapak seçimi ve İngilizce içerik desteği.",
    column: "READY_TO_TEST",
    priority: "high",
    category: "Stok & Ürün",
    createdBy: "Sinan",
    assignedTo: "Sinan",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
  },

  // TODO Tasks (Backlog waiting for Sinan to prioritize)
  {
    id: "task-13",
    title: "Çoklu Dil & İngilizce İçerik Düzenleme Arayüzü",
    description: "Aynı ürün görseli üzerinden ürünün İngilizce başlık, açıklama ve stil notlarını admin panelinden doğrudan girip düzenleyebilme.",
    column: "TODO",
    priority: "medium",
    category: "Frontend",
    createdBy: "Sinan",
    assignedTo: "Antigravity",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
  },
  {
    id: "task-14",
    title: "Ürüne Kolay Görsel Yükleme & Galeri Yönetimi",
    description: "Admin panelinden ürün kartlarına yeni fotoğraf ekleme, kapak görseli seçme ve sıralama mekanizması.",
    column: "TODO",
    priority: "medium",
    category: "Stok & Ürün",
    createdBy: "Sinan",
    assignedTo: "Antigravity",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
  },
  {
    id: "task-15",
    title: "Dinamik RFM Gecelik Batch Job & Materialized View",
    description: "Yalnızca teslim edilen siparişler üzerinden R (Gün), F (Adet), M (Ciro) hesaplayan ve her gece 03:00'te çalışan arka plan görevi.",
    column: "TODO",
    priority: "high",
    category: "Backend",
    createdBy: "Sinan",
    assignedTo: "Antigravity",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
  },
  {
    id: "task-16",
    title: "Seçili RFM Segmentine Toplu Kupon & CSV Dışa Aktarma",
    description: "Örn. 'Kaybedilemez' segmentindeki müşterilere tek tıkla %20 indirim kuponu tanımlama ve listeyi pazarlama için CSV olarak indirme.",
    column: "TODO",
    priority: "medium",
    category: "CRM & RFM",
    createdBy: "Sinan",
    assignedTo: "Antigravity",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
  },
  {
    id: "task-17",
    title: "IKAS / Shopify Benchmark Eksik Modüller Entegrasyonu",
    description: "Pazardaki hazır e-ticaret altyapılarında olup bizde henüz bulunmayan kritik müşteri paneli ve pazarlama modüllerinin sisteme kazandırılması.",
    column: "TODO",
    priority: "medium",
    category: "Backend",
    createdBy: "Sinan",
    assignedTo: "Antigravity",
    createdAt: "2026-10-28",
    updatedAt: "2026-10-28",
  },
];

const COLUMNS: {
  id: KanbanColumnId;
  title: string;
  subtitle: string;
  color: string;
  bgColor: string;
  borderColor: string;
  badgeBg: string;
}[] = [
  {
    id: "TODO",
    title: "TODO",
    subtitle: "Yapılacaklar Havuzu",
    color: "#94a3b8",
    bgColor: "bg-slate-900/40",
    borderColor: "border-slate-800",
    badgeBg: "bg-slate-800 text-slate-300 border-slate-700",
  },
  {
    id: "IN_PROGRESS",
    title: "IN PROGRESS",
    subtitle: "Geliştirmede",
    color: "#38bdf8",
    bgColor: "bg-sky-950/30",
    borderColor: "border-sky-850",
    badgeBg: "bg-sky-950/80 text-sky-400 border-sky-800",
  },
  {
    id: "READY_TO_TEST",
    title: "READY TO TEST",
    subtitle: "Teste Hazır (Antigravity)",
    color: "#f59e0b",
    bgColor: "bg-amber-950/30",
    borderColor: "border-amber-850",
    badgeBg: "bg-amber-950/80 text-amber-300 border-amber-800",
  },
  {
    id: "TEST",
    title: "TEST",
    subtitle: "Kullanıcı Testinde (Sinan)",
    color: "#a855f7",
    bgColor: "bg-purple-950/30",
    borderColor: "border-purple-850",
    badgeBg: "bg-purple-950/80 text-purple-300 border-purple-800",
  },
  {
    id: "PROD",
    title: "PROD",
    subtitle: "Canlıda / Tamamlandı",
    color: "#10b981",
    bgColor: "bg-emerald-950/30",
    borderColor: "border-emerald-850",
    badgeBg: "bg-emerald-950/80 text-emerald-400 border-emerald-800",
  },
];

export default function ProjectKanbanBoard() {
  const [tasks, setTasks] = useState<KanbanTask[]>([]);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<KanbanColumnId | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedPriority, setSelectedPriority] = useState<string>("all");

  // New Task Modal
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState<KanbanTask["category"]>("Frontend");
  const [newTaskPriority, setNewTaskPriority] = useState<KanbanTask["priority"]>("high");

  // Load from localStorage or initial seed
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setTasks(JSON.parse(saved));
      } else {
        setTasks(INITIAL_TASKS);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_TASKS));
      }
    } catch {
      setTasks(INITIAL_TASKS);
    }
  }, []);

  // Save to localStorage whenever tasks change
  const updateTasksAndPersist = (newTasks: KanbanTask[]) => {
    setTasks(newTasks);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newTasks));
    } catch (e) {
      console.error("Failed to save tasks to localStorage:", e);
    }
  };

  // Drag & Drop handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData("text/plain", taskId);
    setDraggedTaskId(taskId);
  };

  const handleDragOver = (e: React.DragEvent, colId: KanbanColumnId) => {
    e.preventDefault();
    if (dragOverColumn !== colId) {
      setDragOverColumn(colId);
    }
  };

  const handleDrop = (e: React.DragEvent, targetColumn: KanbanColumnId) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("text/plain") || draggedTaskId;
    setDraggedTaskId(null);
    setDragOverColumn(null);

    if (!taskId) return;

    moveTask(taskId, targetColumn);
  };

  const moveTask = (taskId: string, targetColumn: KanbanColumnId) => {
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        return {
          ...t,
          column: targetColumn,
          updatedAt: new Date().toISOString().split("T")[0],
          completedAt: targetColumn === "PROD" ? new Date().toISOString().split("T")[0] : t.completedAt,
          assignedTo: targetColumn === "TEST" ? ("Sinan" as const) : ("Antigravity" as const),
        };
      }
      return t;
    });
    updateTasksAndPersist(updated);
  };

  // Quick 1-click status stepper (useful for mobile & quick actions)
  const getNextColumn = (current: KanbanColumnId): KanbanColumnId | null => {
    const order: KanbanColumnId[] = ["TODO", "IN_PROGRESS", "READY_TO_TEST", "TEST", "PROD"];
    const idx = order.indexOf(current);
    return idx < order.length - 1 ? order[idx + 1] : null;
  };

  const getPrevColumn = (current: KanbanColumnId): KanbanColumnId | null => {
    const order: KanbanColumnId[] = ["TODO", "IN_PROGRESS", "READY_TO_TEST", "TEST", "PROD"];
    const idx = order.indexOf(current);
    return idx > 0 ? order[idx - 1] : null;
  };

  // Create Task
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: KanbanTask = {
      id: `task-${Date.now().toString().slice(-4)}`,
      title: newTaskTitle.trim(),
      description: newTaskDesc.trim() || "Açıklama belirtilmedi.",
      column: "TODO",
      priority: newTaskPriority,
      category: newTaskCategory,
      createdBy: "Sinan",
      assignedTo: "Antigravity",
      createdAt: new Date().toISOString().split("T")[0],
      updatedAt: new Date().toISOString().split("T")[0],
    };

    updateTasksAndPersist([newTask, ...tasks]);
    setNewTaskTitle("");
    setNewTaskDesc("");
    setIsNewTaskModalOpen(false);
  };

  // Delete Task
  const handleDeleteTask = (taskId: string) => {
    if (confirm("Bu görevi panodan silmek istediğinize emin misiniz?")) {
      updateTasksAndPersist(tasks.filter((t) => t.id !== taskId));
    }
  };

  // Reset to initial seed
  const handleResetBoard = () => {
    if (confirm("Panoyu varsayılan başlangıç görevlerine sıfırlamak istiyor musunuz?")) {
      updateTasksAndPersist(INITIAL_TASKS);
    }
  };

  // Filtered tasks
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || t.category === selectedCategory;
    const matchesPriority = selectedPriority === "all" || t.priority === selectedPriority;
    return matchesSearch && matchesCategory && matchesPriority;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner: Workflow Rule & Philosophy */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-zinc-950 via-zinc-900 to-black border border-zinc-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-luxury-gold/10 border border-luxury-gold/30 text-luxury-gold text-xs font-mono uppercase tracking-widest font-bold">
            <Kanban className="w-3.5 h-3.5" />
            <span>Designium Lab • Canlı Proje & Görev Panosu</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl text-white font-medium">
            Sürükle-Bırak Geliştirme Hattı
          </h2>
          <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
            İstedikleriniz <strong className="text-white">TODO</strong> havuzuna konur. Antigravity geliştirip kendi testini bitirince kartı <strong className="text-amber-400">READY TO TEST</strong>&apos;e taşır. Siz yerelde test ederken kartı <strong className="text-purple-400">TEST</strong>&apos;e alırsınız. Siz onay verdiğinizde topluca <strong className="text-emerald-400">PROD</strong>&apos;a alınır.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-shrink-0">
          <button
            onClick={() => setIsNewTaskModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-luxury-gold hover:bg-[#d8a85c] text-black font-semibold text-xs uppercase tracking-wider transition flex items-center gap-2 shadow-lg shadow-luxury-gold/10"
          >
            <Plus className="w-4 h-4" />
            <span>Yeni Görev Ekle</span>
          </button>

          <button
            onClick={handleResetBoard}
            title="Panoyu Sıfırla"
            className="p-2.5 rounded-xl border border-zinc-800 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-400 hover:text-white transition text-xs"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-850 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Görev veya anahtar kelime ara..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-luxury-gold"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-luxury-gold"
          >
            <option value="all">Tüm Kategoriler</option>
            <option value="Frontend">Frontend</option>
            <option value="Backend">Backend</option>
            <option value="CRM & RFM">CRM & RFM</option>
            <option value="Ödeme">Ödeme</option>
            <option value="UX & Tasarım">UX & Tasarım</option>
            <option value="Stok & Ürün">Stok & Ürün</option>
          </select>

          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-luxury-gold"
          >
            <option value="all">Tüm Öncelikler</option>
            <option value="high">Yüksek Öncelik</option>
            <option value="medium">Normal Öncelik</option>
            <option value="low">Düşük Öncelik</option>
          </select>
        </div>
      </div>

      {/* 5-Column Kanban Board Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-start">
        {COLUMNS.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.column === col.id);
          const isOver = dragOverColumn === col.id;

          return (
            <div
              key={col.id}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`rounded-2xl border transition-all duration-200 flex flex-col min-h-[550px] ${col.bgColor} ${
                isOver ? "border-luxury-gold ring-2 ring-luxury-gold/30 bg-zinc-900/60" : col.borderColor
              }`}
            >
              {/* Column Header */}
              <div className="p-3.5 border-b border-zinc-800/80 bg-zinc-950/80 rounded-t-2xl flex items-center justify-between sticky top-0 z-10 backdrop-blur-sm">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: col.color }}
                    />
                    <h3 className="font-mono text-xs font-bold text-white tracking-wider">
                      {col.title}
                    </h3>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-light block">
                    {col.subtitle}
                  </span>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold border ${col.badgeBg}`}>
                  {colTasks.length}
                </span>
              </div>

              {/* Tasks Container */}
              <div className="p-2.5 flex-1 space-y-2.5 overflow-y-auto max-h-[75vh]">
                {colTasks.length === 0 ? (
                  <div className="h-32 border-2 border-dashed border-zinc-800/60 rounded-xl flex items-center justify-center text-center p-3">
                    <span className="text-[11px] text-zinc-600 font-mono">
                      {isOver ? "Buraya Bırakın" : "Görev yok"}
                    </span>
                  </div>
                ) : (
                  colTasks.map((task) => {
                    const nextCol = getNextColumn(task.column);
                    const prevCol = getPrevColumn(task.column);

                    return (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        className={`p-3.5 rounded-xl border bg-zinc-950/90 shadow-md hover:shadow-xl transition-all duration-200 cursor-grab active:cursor-grabbing group hover:border-zinc-700 ${
                          draggedTaskId === task.id ? "opacity-40 scale-95" : "border-zinc-850"
                        }`}
                      >
                        {/* Task Meta Top */}
                        <div className="flex items-center justify-between gap-1 mb-2">
                          <span className="text-[9px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400">
                            {task.category}
                          </span>

                          <div className="flex items-center gap-1.5">
                            {task.priority === "high" && (
                              <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-950/70 border border-rose-800 text-rose-300">
                                Yüksek
                              </span>
                            )}
                            <button
                              onClick={() => handleDeleteTask(task.id)}
                              className="text-zinc-600 hover:text-rose-400 transition p-0.5 opacity-0 group-hover:opacity-100"
                              title="Görevi Sil"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {/* Title & Desc */}
                        <h4 className="text-xs font-semibold text-white leading-snug mb-1.5 group-hover:text-luxury-gold transition">
                          {task.title}
                        </h4>
                        <p className="text-[11px] text-zinc-400 leading-relaxed font-light line-clamp-3 mb-3">
                          {task.description}
                        </p>

                        {/* Assignee & Footer */}
                        <div className="pt-2 border-t border-zinc-900 flex items-center justify-between text-[10px]">
                          <div className="flex items-center gap-1.5 text-zinc-500">
                            {task.assignedTo === "Sinan" ? (
                              <span className="flex items-center gap-1 text-purple-400 font-medium">
                                <User className="w-3 h-3" /> Sinan
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-sky-400 font-medium">
                                <Bot className="w-3 h-3" /> Antigravity
                              </span>
                            )}
                          </div>

                          {/* 1-Click Steppers */}
                          <div className="flex items-center gap-1">
                            {prevCol && (
                              <button
                                onClick={() => moveTask(task.id, prevCol)}
                                title={`Geri Al: ${prevCol}`}
                                className="p-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white transition"
                              >
                                <ArrowLeft className="w-3 h-3" />
                              </button>
                            )}
                            {nextCol && (
                              <button
                                onClick={() => moveTask(task.id, nextCol)}
                                title={`İlerlet: ${nextCol}`}
                                className="p-1 rounded bg-zinc-900 hover:bg-luxury-gold hover:text-black border border-zinc-800 text-luxury-gold transition font-bold"
                              >
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* New Task Modal */}
      {isNewTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className="w-full max-w-lg bg-[#121214] border border-zinc-800 rounded-3xl shadow-2xl p-6 space-y-5 animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-2 text-luxury-gold font-serif text-lg">
                <Plus className="w-5 h-5" />
                <span>Yeni Görev Ekle (TODO)</span>
              </div>
              <button
                onClick={() => setIsNewTaskModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs uppercase font-mono tracking-wider text-zinc-400 mb-1">
                  Görev Başlığı *
                </label>
                <input
                  type="text"
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Örn: Sepet terk edenlere otomatik SMS hatırlatması"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-luxury-gold"
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-mono tracking-wider text-zinc-400 mb-1">
                  Açıklama & Detaylar
                </label>
                <textarea
                  rows={3}
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="Görevin kapsamı, beklenen davranış ve kabul kriterleri..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-luxury-gold resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase font-mono tracking-wider text-zinc-400 mb-1">
                    Kategori
                  </label>
                  <select
                    value={newTaskCategory}
                    onChange={(e) => setNewTaskCategory(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-luxury-gold"
                  >
                    <option value="Frontend">Frontend</option>
                    <option value="Backend">Backend</option>
                    <option value="CRM & RFM">CRM & RFM</option>
                    <option value="Ödeme">Ödeme</option>
                    <option value="UX & Tasarım">UX & Tasarım</option>
                    <option value="Stok & Ürün">Stok & Ürün</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase font-mono tracking-wider text-zinc-400 mb-1">
                    Öncelik
                  </label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-luxury-gold"
                  >
                    <option value="high">Yüksek Öncelik</option>
                    <option value="medium">Normal Öncelik</option>
                    <option value="low">Düşük Öncelik</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewTaskModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white text-xs font-semibold transition"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-luxury-gold hover:bg-[#d8a85c] text-black text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-luxury-gold/10"
                >
                  TODO Havuzuna Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

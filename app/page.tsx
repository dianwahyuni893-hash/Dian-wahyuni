'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UserPlus, 
  ListOrdered, 
  Search, 
  Trash2, 
  Edit3, 
  LogOut, 
  Save, 
  User, 
  GraduationCap, 
  BookOpen, 
  TrendingUp, 
  X, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle,
  HelpCircle,
  ChevronRight,
  Filter,
  BarChart2
} from 'lucide-react';

interface Student {
  id: string;
  name: string;
  className: string;
  absentNo: number;
  score: number;
}

const INITIAL_STUDENTS: Student[] = [
  { id: '1', name: 'Andi Wijaya', className: 'X RPL 1', absentNo: 3, score: 85 },
  { id: '2', name: 'Budi Santoso', className: 'X RPL 1', absentNo: 7, score: 92 },
  { id: '3', name: 'Citra Lestari', className: 'XI RPL 2', absentNo: 12, score: 78 },
  { id: '4', name: 'Diana Putri', className: 'XI RPL 2', absentNo: 15, score: 95 },
  { id: '5', name: 'Eko Prasetyo', className: 'XII TKJ 1', absentNo: 21, score: 62 },
];

export default function StudentPanelPage() {
  const [students, setStudents] = useState<Student[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('siswa_data_prototype');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          return INITIAL_STUDENTS;
        }
      }
    }
    return INITIAL_STUDENTS;
  });

  // Active highlighted action from menu
  const [activeMenu, setActiveMenu] = useState<'tambah' | 'lihat' | 'cari' | 'ubah' | 'hapus' | 'keluar' | null>('lihat');
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('Semua Kelas');

  // Notification state
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Form states (Double as edit and add form)
  const [formName, setFormName] = useState('');
  const [formClass, setFormClass] = useState('X RPL 1');
  const [formAbsentNo, setFormAbsentNo] = useState('');
  const [formScore, setFormScore] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Modal / simulation exit state
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [isLoggedOut, setIsLoggedOut] = useState(false);

  // Form validation errors
  const [validationErrors, setValidationErrors] = useState<{
    name?: string;
    absentNo?: string;
    score?: string;
  }>({});

  // Input elements reference for focusing
  const searchInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Save changes locally
  const saveToLocalStorage = (newStudents: Student[]) => {
    setStudents(newStudents);
    localStorage.setItem('siswa_data_prototype', JSON.stringify(newStudents));
  };

  // Trigger notification toast
  const triggerNotification = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Calculate statistics
  const totalSiswa = students.length;
  const ratingRataRata = totalSiswa > 0 
    ? (students.reduce((acc, curr) => acc + curr.score, 0) / totalSiswa).toFixed(1)
    : '0';
  const nilaiTertinggi = totalSiswa > 0 
    ? Math.max(...students.map(s => s.score))
    : 0;
  const nilaiTerendah = totalSiswa > 0 
    ? Math.min(...students.map(s => s.score))
    : 0;
  const kelulusanCount = students.filter(s => s.score >= 75).length;
  const persentaseKelulusan = totalSiswa > 0 
    ? Math.round((kelulusanCount / totalSiswa) * 100)
    : 0;

  // List of unique classes for filter
  const uniqueClasses = ['Semua Kelas', ...Array.from(new Set(students.map(s => s.className)))];

  // Filtered student list
  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.className.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.absentNo.toString() === searchQuery;
    const matchesClass = classFilter === 'Semua Kelas' || student.className === classFilter;
    return matchesSearch && matchesClass;
  });

  // Handle menu item action click
  const handleMenuClick = (menu: 'tambah' | 'lihat' | 'cari' | 'ubah' | 'hapus' | 'keluar') => {
    setActiveMenu(menu);
    
    if (menu === 'tambah') {
      // Clear forms for new entry
      setEditingId(null);
      setFormName('');
      setFormClass('X RPL 1');
      setFormAbsentNo('');
      setFormScore('');
      setValidationErrors({});
      // Scroll to form (on responsive/mobile)
      setTimeout(() => {
        nameInputRef.current?.focus();
        document.getElementById('input-form-card')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      triggerNotification('Menu Tambah Data Aktif. Silakan isi form di samping.', 'info');
    } else if (menu === 'cari') {
      setTimeout(() => {
        searchInputRef.current?.focus();
        document.getElementById('search-filter-card')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      triggerNotification('Menu Cari Data Aktif. Silakan gunakan kolom pencarian.', 'info');
    } else if (menu === 'lihat') {
      triggerNotification('Menampilkan seluruh data siswa.', 'info');
      document.getElementById('data-list-section')?.scrollIntoView({ behavior: 'smooth' });
    } else if (menu === 'ubah') {
      triggerNotification('Menu Ubah Data. Klik ikon pensil (Ubah) pada baris siswa untuk mengubah datanya.', 'info');
    } else if (menu === 'hapus') {
      triggerNotification('Menu Hapus Data. Klik ikon tong sampah (Hapus) pada baris siswa untuk menghapus data.', 'error');
    } else if (menu === 'keluar') {
      setIsExitModalOpen(true);
    }
  };

  // Reset form inputs
  const resetForm = () => {
    setFormName('');
    setFormClass('X RPL 1');
    setFormAbsentNo('');
    setFormScore('');
    setEditingId(null);
    setValidationErrors({});
  };

  // Handle Student Submission (Add & Edit)
  const handleSubmitSiswa = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate inputs
    const errors: typeof validationErrors = {};
    if (!formName.trim()) {
      errors.name = 'Nama siswa wajib diisi';
    } else if (formName.trim().length < 3) {
      errors.name = 'Nama minimal berisi 3 karakter';
    }

    const absentNum = parseInt(formAbsentNo, 10);
    if (isNaN(absentNum) || absentNum <= 0) {
      errors.absentNo = 'Nomor absen harus bilangan bulat positif';
    }

    const scoreNum = parseFloat(formScore);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) {
      errors.score = 'Nilai harus berkisar antara 0 - 100';
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      triggerNotification('Gagal menyimpan. Harap periksa kembali input Anda.', 'error');
      return;
    }

    setValidationErrors({});

    if (editingId) {
      // Edit mode
      const updated = students.map(s => {
        if (s.id === editingId) {
          return {
            ...s,
            name: formName.trim(),
            className: formClass,
            absentNo: absentNum,
            score: scoreNum,
          };
        }
        return s;
      });
      saveToLocalStorage(updated);
      triggerNotification(`Data siswa "${formName.trim()}" berhasil diperbarui!`, 'success');
      setEditingId(null);
      resetForm();
      setActiveMenu('lihat');
    } else {
      // Create mode
      const newStudent: Student = {
        id: Date.now().toString(),
        name: formName.trim(),
        className: formClass,
        absentNo: absentNum,
        score: scoreNum,
      };
      
      const updated = [newStudent, ...students];
      saveToLocalStorage(updated);
      triggerNotification(`Siswa baru "${newStudent.name}" berhasil ditambahkan!`, 'success');
      resetForm();
      setActiveMenu('lihat');
    }
  };

  // Trigger editing state for selected student
  const startEditing = (student: Student) => {
    setEditingId(student.id);
    setFormName(student.name);
    setFormClass(student.className);
    setFormAbsentNo(student.absentNo.toString());
    setFormScore(student.score.toString());
    setValidationErrors({});
    setActiveMenu('tambah'); // Toggles form focus view

    setTimeout(() => {
      nameInputRef.current?.focus();
      document.getElementById('input-form-card')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);

    triggerNotification(`Sedang mengubah data siswa: ${student.name}`, 'info');
  };

  // Perform Student Deletion
  const deleteStudent = (id: string, name: string) => {
    const isConfirm = window.confirm(`Apakah Anda yakin ingin menghapus data siswa "${name}"?`);
    if (isConfirm) {
      const remaining = students.filter(s => s.id !== id);
      saveToLocalStorage(remaining);
      triggerNotification(`Data siswa "${name}" berhasil dihapus.`, 'success');
    }
  };

  // Safe Exit / Reset Session
  const confirmExit = () => {
    setIsExitModalOpen(false);
    setIsLoggedOut(true);
  };

  // Re-start session
  const restartSession = () => {
    localStorage.removeItem('siswa_data_prototype');
    setStudents(INITIAL_STUDENTS);
    setIsLoggedOut(false);
    setActiveMenu('lihat');
    resetForm();
    setSearchQuery('');
    setClassFilter('Semua Kelas');
    triggerNotification('Sesi dimulai ulang dengan data bawaan.', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            id="toast-notification"
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-lg border text-sm font-medium backdrop-blur-md ${
              notification.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : notification.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}
          >
            {notification.type === 'success' && <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />}
            {notification.type === 'error' && <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />}
            {notification.type === 'info' && <BookOpen className="h-5 w-5 text-blue-600 shrink-0" />}
            <span>{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Screen LogOut Simulation Display */}
      <AnimatePresence>
        {isLoggedOut && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            id="logged-out-screen"
            className="fixed inset-0 bg-slate-900 z-50 flex flex-col items-center justify-center p-6 text-center"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="max-w-md bg-white p-8 rounded-2xl shadow-2xl border border-slate-100"
            >
              <div className="mx-auto w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 mb-6">
                <CheckCircle className="h-8 w-8" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-2">
                Keluar dari Prototype Sesi
              </h1>
              <p className="text-slate-500 mb-8 leading-relaxed text-sm">
                Sesi input data Anda telah berakhir dengan aman. Anda dapat memulai ulang sesi untuk memuat kembali dataset mula-mula.
              </p>
              <div className="flex flex-col gap-3">
                <button
                  id="restart-session-btn"
                  onClick={restartSession}
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-medium py-3 px-5 rounded-xl transition duration-150 inline-flex items-center justify-center gap-2 shadow-sm"
                >
                  <RefreshCw className="h-4 w-4" />
                  Mulai Sesi Baru
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Container */}
      <header id="portal-header" className="mb-8 border-b border-slate-200 pb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-md shadow-indigo-100">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
                Siswa Portal
              </h1>
              <p className="text-sm font-medium text-slate-500">
                Sistem Input & Manajemen Data Siswa Sederhana
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start md:self-center text-xs font-semibold bg-indigo-50/50 border border-indigo-100 text-indigo-700 px-3.5 py-2 rounded-lg font-mono">
            <span>MUTASI AKTIF: 2026-05-20</span>
          </div>
        </div>
      </header>

      {/* Statistics Cards Grid */}
      <div id="stats-dashboard-grid" className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
            <User className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Siswa</p>
            <p className="text-lg font-bold text-slate-900 leading-none mt-1 font-mono">{totalSiswa}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Rata-Rata Nilai</p>
            <p className="text-lg font-bold text-slate-900 leading-none mt-1 font-mono">{ratingRataRata}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-3 col-span-2 lg:col-span-1">
          <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Kelulusan (KKM ≥ 75)</p>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-lg font-bold text-slate-900 leading-none font-mono">{persentaseKelulusan}%</span>
              <span className="text-xs text-slate-500 font-mono">({kelulusanCount} siswa)</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg text-teal-600 bg-teal-50 flex items-center justify-center shrink-0">
            <BarChart2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Nilai Tertinggi</p>
            <p className="text-lg font-bold text-teal-700 leading-none mt-1 font-mono">{nilaiTertinggi}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg text-rose-600 bg-rose-50 flex items-center justify-center shrink-0">
            <BarChart2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Nilai Terendah</p>
            <p className="text-lg font-bold text-rose-700 leading-none mt-1 font-mono">{nilaiTerendah}</p>
          </div>
        </div>
      </div>

      {/* Main Structural Layout (Sidebar / Action Board Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Menu Utama Interface */}
        <section id="menu-section-container" className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <h2 className="text-sm font-semibold tracking-wide text-slate-700 uppercase">
              Tampilkan Menu
            </h2>
            <div className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>
          
          <nav className="flex flex-col gap-2">
            <button
              id="menu-btn-tambah"
              onClick={() => handleMenuClick('tambah')}
              className={`flex items-center justify-between w-full p-3.5 rounded-xl text-left text-sm font-medium transition duration-200 group ${
                editingId 
                  ? 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100/70' 
                  : activeMenu === 'tambah'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <UserPlus className={`h-4 w-4 shrink-0 ${activeMenu === 'tambah' ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
                <span>
                  {editingId ? 'Ubah Data Siswa (Aktif)' : '1. Tambah Data Siswa'}
                </span>
              </div>
              <ChevronRight className={`h-4 w-4 shrink-0 opacity-50 ${activeMenu === 'tambah' ? 'translate-x-0.5' : 'group-hover:translate-x-1'}`} />
            </button>

            <button
              id="menu-btn-lihat"
              onClick={() => handleMenuClick('lihat')}
              className={`flex items-center justify-between w-full p-3.5 rounded-xl text-left text-sm font-medium transition duration-200 group ${
                activeMenu === 'lihat'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <ListOrdered className={`h-4 w-4 shrink-0 ${activeMenu === 'lihat' ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
                <span>2. Lihat Data Siswa</span>
              </div>
              <ChevronRight className={`h-4 w-4 shrink-0 opacity-50 ${activeMenu === 'lihat' ? 'translate-x-0.5' : 'group-hover:translate-x-1'}`} />
            </button>

            <button
              id="menu-btn-cari"
              onClick={() => handleMenuClick('cari')}
              className={`flex items-center justify-between w-full p-3.5 rounded-xl text-left text-sm font-medium transition duration-200 group ${
                activeMenu === 'cari'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Search className={`h-4 w-4 shrink-0 ${activeMenu === 'cari' ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
                <span>3. Cari Data Siswa</span>
              </div>
              <ChevronRight className={`h-4 w-4 shrink-0 opacity-50 ${activeMenu === 'cari' ? 'translate-x-0.5' : 'group-hover:translate-x-1'}`} />
            </button>

            <button
              id="menu-btn-ubah"
              onClick={() => handleMenuClick('ubah')}
              className={`flex items-center justify-between w-full p-3.5 rounded-xl text-left text-sm font-medium transition duration-200 group ${
                activeMenu === 'ubah'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Edit3 className={`h-4 w-4 shrink-0 ${activeMenu === 'ubah' ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
                <span>4. Ubah Data Siswa</span>
              </div>
              <ChevronRight className={`h-4 w-4 shrink-0 opacity-50 ${activeMenu === 'ubah' ? 'translate-x-0.5' : 'group-hover:translate-x-1'}`} />
            </button>

            <button
              id="menu-btn-hapus"
              onClick={() => handleMenuClick('hapus')}
              className={`flex items-center justify-between w-full p-3.5 rounded-xl text-left text-sm font-medium transition duration-200 group ${
                activeMenu === 'hapus'
                  ? 'bg-rose-600 text-white shadow-sm shadow-rose-100'
                  : 'text-slate-600 hover:bg-rose-50/50 hover:text-rose-900 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Trash2 className={`h-4 w-4 shrink-0 ${activeMenu === 'hapus' ? 'text-white' : 'text-slate-400 group-hover:text-rose-600'}`} />
                <span>5. Hapus Data Siswa</span>
              </div>
              <ChevronRight className={`h-4 w-4 shrink-0 opacity-50 ${activeMenu === 'hapus' ? 'translate-x-0.5' : 'group-hover:translate-x-1'}`} />
            </button>

            <button
              id="menu-btn-keluar"
              onClick={() => handleMenuClick('keluar')}
              className="flex items-center justify-between w-full p-3.5 rounded-xl text-left text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition duration-200 group border border-transparent border-t border-slate-100 mt-2"
            >
              <div className="flex items-center gap-3">
                <LogOut className="h-4 w-4 text-slate-400 group-hover:text-slate-600 shrink-0" />
                <span>6. Keluar Sesi</span>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 opacity-50 group-hover:translate-x-1" />
            </button>
          </nav>

          {/* Guidelines / Help Card Inside Sidebar */}
          <div className="mt-6 bg-slate-50 border border-slate-200/60 rounded-xl p-4">
            <div className="flex gap-2.5 items-start">
              <HelpCircle className="h-4.5 w-4.5 text-indigo-500 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-600 leading-relaxed">
                <p className="font-semibold text-slate-800 mb-1">Panduan Penggunaan:</p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>Pilih menu di atas untuk melakukan aksi terarah.</li>
                  <li>Siswa dengan nilai <strong className="text-emerald-700">nilai &ge; 75</strong> akan ditandai lulus (KKM).</li>
                  <li>Pencarian mendukung filter nama, nomor absen, maupun kelas.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Workstations (Forms & Lists) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Workstation A: Form Input Siswa (Visible during Addition/Modification or focused) */}
          <section 
            id="input-form-card" 
            className={`bg-white border rounded-2xl shadow-xs transition-all duration-300 overflow-hidden ${
              activeMenu === 'tambah' 
                ? 'border-indigo-400 ring-2 ring-indigo-55/60' 
                : 'border-slate-200 opacity-95'
            }`}
          >
            <div className={`p-4 md:px-6 md:py-4 border-b flex items-center justify-between ${
              editingId ? 'bg-amber-50/50 border-amber-100' : 'bg-slate-50 border-slate-100'
            }`}>
              <div className="flex items-center gap-2">
                <UserPlus className={`h-5 w-5 ${editingId ? 'text-amber-600' : 'text-indigo-600'}`} />
                <h2 className="font-bold text-slate-800">
                  {editingId ? 'Ubah Data Siswa' : 'Form Input Data Siswa'}
                </h2>
              </div>
              {editingId && (
                <button 
                  onClick={resetForm}
                  className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 px-2 py-1 rounded"
                >
                  Batal
                </button>
              )}
            </div>

            <form onSubmit={handleSubmitSiswa} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Nama Siswa */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="form-student-name" className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                    Nama Siswa <span className="text-rose-500">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="form-student-name"
                    name="name"
                    type="text"
                    required
                    placeholder="Contoh: Andi Wijaya"
                    value={formName}
                    onChange={(e) => {
                      setFormName(e.target.value);
                      if (e.target.value.trim().length >= 3) {
                        setValidationErrors(prev => ({ ...prev, name: undefined }));
                      }
                    }}
                    className={`w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 hover:bg-white focus:bg-white transition-colors duration-150 outline-hidden ${
                      validationErrors.name 
                        ? 'border-rose-400 focus:border-rose-500 ring-1 ring-rose-50/50' 
                        : 'border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-50/80'
                    }`}
                  />
                  {validationErrors.name && (
                    <p className="text-xs text-rose-600 font-medium flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" /> {validationErrors.name}
                    </p>
                  )}
                </div>

                {/* Kelas */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="form-student-class" className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                    Kelas <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="form-student-class"
                    name="class"
                    value={formClass}
                    onChange={(e) => setFormClass(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50 hover:bg-white focus:bg-white transition-colors duration-150 outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-50/80"
                  >
                    <option value="X RPL 1">X RPL 1</option>
                    <option value="X RPL 2">X RPL 2</option>
                    <option value="XI RPL 1">XI RPL 1</option>
                    <option value="XI RPL 2">XI RPL 2</option>
                    <option value="XII RPL 1">XII RPL 1</option>
                    <option value="XII TKJ 1">XII TKJ 1</option>
                    <option value="XII TKJ 2">XII TKJ 2</option>
                  </select>
                </div>

                {/* Nomor Absen */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="form-student-absent" className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                    Nomor Absen <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="form-student-absent"
                    name="absentNo"
                    type="number"
                    min="1"
                    placeholder="Contoh: 14"
                    value={formAbsentNo}
                    onChange={(e) => {
                      setFormAbsentNo(e.target.value);
                      if (parseInt(e.target.value, 10) > 0) {
                        setValidationErrors(prev => ({ ...prev, absentNo: undefined }));
                      }
                    }}
                    className={`w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 hover:bg-white focus:bg-white transition-colors duration-150 outline-hidden ${
                      validationErrors.absentNo 
                        ? 'border-rose-400 focus:border-rose-500 ring-1 ring-rose-50/50' 
                        : 'border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-50/80'
                    }`}
                  />
                  {validationErrors.absentNo && (
                    <p className="text-xs text-rose-600 font-medium flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" /> {validationErrors.absentNo}
                    </p>
                  )}
                </div>

                {/* Nilai */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="form-student-score" className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                    Nilai Siswa (0 - 100) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="form-student-score"
                    name="score"
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    placeholder="Contoh: 85.5"
                    value={formScore}
                    onChange={(e) => {
                      setFormScore(e.target.value);
                      const f = parseFloat(e.target.value);
                      if (!isNaN(f) && f >= 0 && f <= 100) {
                        setValidationErrors(prev => ({ ...prev, score: undefined }));
                      }
                    }}
                    className={`w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 hover:bg-white focus:bg-white transition-colors duration-150 outline-hidden ${
                      validationErrors.score 
                        ? 'border-rose-400 focus:border-rose-500 ring-1 ring-rose-50/50' 
                        : 'border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-50/80'
                    }`}
                  />
                  {validationErrors.score && (
                    <p className="text-xs text-rose-600 font-medium flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" /> {validationErrors.score}
                    </p>
                  )}
                </div>

              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex justify-end">
                <button
                  id="submit-student-data-btn"
                  type="submit"
                  className={`px-5 py-2.5 rounded-xl font-semibold text-sm text-white shadow-sm transition duration-150 inline-flex items-center gap-2 cursor-pointer ${
                    editingId 
                      ? 'bg-amber-600 hover:bg-amber-700 active:bg-amber-800 shadow-amber-100' 
                      : 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800'
                  }`}
                >
                  <Save className="h-4.5 w-4.5" />
                  {editingId ? 'Simpan Perubahan' : 'Simpan Data'}
                </button>
              </div>
            </form>
          </section>

          {/* Workstation B: Search Dashboard & Filter Controls */}
          <section 
            id="search-filter-card" 
            className={`bg-white border rounded-2xl p-5 shadow-xs transition-all duration-300 ${
              activeMenu === 'cari' ? 'border-indigo-400 ring-2 ring-indigo-55/60' : 'border-slate-200'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                <input
                  ref={searchInputRef}
                  id="search-input-box"
                  type="text"
                  placeholder="Cari siswa berdasarkan nama, absen, atau kelas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-50/80 text-slate-800 placeholder-slate-400 bg-slate-50/50 hover:bg-slate-50 transition-all"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 hover:bg-slate-100 p-1 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Class filter helper */}
              <div className="flex items-center gap-2 self-start md:self-stretch min-w-[160px]">
                <Filter className="h-4 w-4 text-slate-400 shrink-0" />
                <select
                  id="class-filter-select"
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700 px-3 py-2 rounded-xl focus:outline-hidden focus:border-indigo-500"
                >
                  {uniqueClasses.map((cl, idx) => (
                    <option key={idx} value={cl}>
                      {cl}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Workstation C: Data List Section */}
          <section 
            id="data-list-section" 
            className={`bg-white border rounded-2xl overflow-hidden shadow-xs transition-all duration-300 ${
              activeMenu === 'lihat' ? 'ring-2 ring-indigo-55/60 border-indigo-400' : 'border-slate-200'
            }`}
          >
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ListOrdered className="h-5 w-5 text-indigo-600" />
                <h2 className="font-bold text-slate-800">
                  Lihat Data Siswa
                </h2>
              </div>
              <span className="text-xs font-semibold bg-slate-200/80 text-slate-600 px-2.5 py-1 rounded-full font-mono">
                {filteredStudents.length} dari {students.length} Siswa
              </span>
            </div>

            {/* Empty view state */}
            {filteredStudents.length === 0 ? (
              <div className="p-12 text-center flex flex-col items-center justify-center">
                <div id="no-data-illust" className="bg-slate-100 text-slate-400 p-4 rounded-full mb-4">
                  <User className="h-10 w-10 stroke-1" />
                </div>
                <h3 className="text-sm font-semibold text-slate-700 mb-1">
                  {students.length === 0 ? 'Belum Ada Data Siswa' : 'Data Siswa Tidak Ditemukan'}
                </h3>
                <p className="text-xs text-slate-400 max-w-sm mb-4 leading-relaxed">
                  {students.length === 0 
                    ? 'Silakan isi formulir di atas untuk mendaftarkan data siswa baru.' 
                    : 'Tidak ada data siswa yang cocok dengan filter pencarian Anda.'}
                </p>
                {students.length > 0 && (
                  <button 
                    onClick={() => { setSearchQuery(''); setClassFilter('Semua Kelas'); }}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition"
                  >
                    Reset Filter Pencarian
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table id="students-table-content" className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-bold text-slate-500 uppercase tracking-wider">
                      <th className="px-6 py-3 font-mono">No. Absen</th>
                      <th className="px-6 py-3">Nama Siswa</th>
                      <th className="px-6 py-3">Kelas</th>
                      <th className="px-6 py-3 text-center">Nilai</th>
                      <th className="px-6 py-3 text-center">Status (KKM &ge; 75)</th>
                      <th className="px-6 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <AnimatePresence initial={false}>
                      {filteredStudents.map((student) => {
                        const isPassing = student.score >= 75;
                        const isTargetEditing = editingId === student.id;

                        return (
                          <motion.tr
                            key={student.id}
                            id={`student-row-${student.id}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className={`group hover:bg-slate-50/60 transition-colors duration-150 ${
                              isTargetEditing ? 'bg-amber-50/30' : ''
                            }`}
                          >
                            {/* Absent Number */}
                            <td className="px-6 py-4 whitespace-nowrap font-mono text-slate-500">
                              {student.absentNo < 10 ? `0${student.absentNo}` : student.absentNo}
                            </td>

                            {/* Name */}
                            <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">
                              <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full shrink-0 ${isPassing ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                                <span className={isTargetEditing ? 'text-amber-800 font-semibold' : ''}>
                                  {student.name}
                                </span>
                              </div>
                            </td>

                            {/* Class */}
                            <td className="px-6 py-4 whitespace-nowrap text-slate-600 font-medium">
                              {student.className}
                            </td>

                            {/* Score */}
                            <td className="px-6 py-4 whitespace-nowrap text-center font-mono font-bold text-slate-800">
                              {student.score}
                            </td>

                            {/* Pass Indicators */}
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                                isPassing 
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                  : 'bg-rose-50 text-rose-700 border border-rose-100'
                              }`}>
                                {isPassing ? 'LULUS' : 'TIDAK LULUS'}
                              </span>
                            </td>

                            {/* Action Buttons */}
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end gap-2.5">
                                <button
                                  id={`btn-edit-${student.id}`}
                                  title="Ubah Data"
                                  onClick={() => startEditing(student)}
                                  className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                                    isTargetEditing
                                      ? 'bg-amber-100 text-amber-800 border-amber-300'
                                      : 'bg-white hover:bg-indigo-50 hover:text-indigo-600 border-slate-200 text-slate-400'
                                  }`}
                                >
                                  <Edit3 className="h-4 w-4" />
                                </button>
                                <button
                                  id={`btn-delete-${student.id}`}
                                  title="Hapus Data"
                                  onClick={() => deleteStudent(student.id, student.name)}
                                  className="p-1.5 rounded-lg bg-white hover:bg-rose-55 hover:text-rose-600 border border-slate-200 text-slate-400 transition-all cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </motion.tr>
                        );
                      })}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            )}
          </section>

        </div>

      </div>

      {/* Exit Simulation Modal */}
      <AnimatePresence>
        {isExitModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            id="exit-modal-backdrop"
            className="fixed inset-0 bg-black/45 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              id="exit-modal-content"
              className="bg-white max-w-sm w-full p-6 rounded-2xl shadow-xl border border-slate-100 text-center"
            >
              <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 mb-4">
                <LogOut className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">
                Keluar dari Sesi Panel?
              </h3>
              <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                Apakah Anda benar-benar ingin keluar? Tindakan ini akan mengakhiri sesi prototype Anda saat ini.
              </p>
              <div className="flex gap-3">
                <button
                  id="cancel-exit-btn"
                  onClick={() => setIsExitModalOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-250 text-slate-700 font-semibold py-2 px-4 rounded-xl text-xs transition active:scale-98 cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  id="confirm-exit-btn"
                  onClick={confirmExit}
                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold py-2 px-4 rounded-xl text-xs transition active:scale-98 cursor-pointer"
                >
                  Ya, Keluar Sesi
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Footer Design */}
      <footer id="developer-credits" className="mt-12 text-center text-xs font-medium text-slate-400 font-mono tracking-wider">
        <span>DATA INPUT SISWA PROTOTYPE • REVISI 2026.05.20</span>
      </footer>
    </div>
  );
}

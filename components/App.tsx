import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Kanban as KanbanIcon, 
  Banknote, 
  Activity, 
  LogOut, 
  Loader2,
  Calendar as CalendarIcon, 
  ClipboardList,
  Menu,
  X
} from 'lucide-react';
import { Session } from '@supabase/supabase-js';

import { supabase } from '../supabaseClient';
import { Client, Stage, View, Transaction } from '../types';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { Kanban } from './components/Kanban';
import { ClientList } from './components/ClientList';
import { MedicalRecordsPage } from './components/MedicalRecordsPage';
import { initGoogleCalendar, createCalendarEvent } from './services/googleCalendarService';
import { 
  ArrowRight, ShieldCheck, Users, Euro, CheckCircle2, Smartphone, TrendingUp,
  Plus, Calendar as CalendarIconLucide, ChevronDown, CheckCircle2 as CheckCircle2Lucide, Bell,
  ChevronLeft, ChevronRight, PlusCircle
} from 'lucide-react';

declare global {
    interface Window {
        gapi: any;
        google: any;
    }
}

const LandingPage = ({ onLoginClick }: { onLoginClick: () => void }) => {
  return (
    <div className="min-h-screen bg-[#0f172a] text-white font-sans overflow-x-hidden selection:bg-cyan-500 selection:text-white relative">
      <style>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
          100% { transform: translateY(0px); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-float-delayed {
          animation: float 6s ease-in-out infinite;
          animation-delay: 3s;
        }
      `}</style>
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
         <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px]" />
         <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-600/20 rounded-full blur-[120px]" />
         <div className="absolute top-[40%] left-[40%] w-[20%] h-[20%] bg-blue-600/10 rounded-full blur-[100px]" />
      </div>
      <nav className="relative z-50 max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-cyan-400 to-blue-600 p-2.5 rounded-xl shadow-lg shadow-cyan-500/20">
            <Activity className="text-white" size={24} />
          </div>
          <span className="font-bold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            PlasticSurg
          </span>
        </div>
        <button
          onClick={onLoginClick}
          className="group relative px-6 py-2.5 rounded-full bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-white/10 transition-all duration-300 backdrop-blur-md overflow-hidden"
        >
          <span className="relative z-10 text-sm font-medium tracking-wide group-hover:text-cyan-400 transition-colors">Σύνδεση</span>
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/0 via-cyan-500/10 to-cyan-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
        </button>
      </nav>
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-10 lg:pt-20 pb-32">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-900/30 border border-cyan-500/30 text-cyan-400 text-xs font-semibold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" /> CRM Επομενης Γενιας
            </div>
            <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
              Διαχειριστείτε το <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600">Μέλλον της Κλινικής</span>
            </h1>
            <p className="text-lg text-gray-400 leading-relaxed max-w-xl border-l-2 border-white/10 pl-6">
              Ανακαλύψτε το σύμπαν της ολοκληρωμένης διαχείρισης ασθενών. AI αναλύσεις, οικονομικός έλεγχος και ταχύτητα πωλήσεων — όλα σε ένα υπερσύγχρονο dashboard.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <button onClick={onLoginClick} className="relative px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-bold text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-105 transition-all duration-300 flex items-center gap-2 group">
                Είσοδος στην Εφαρμογή <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
              </button>
              <button onClick={onLoginClick} className="px-8 py-4 rounded-xl font-semibold text-white border border-white/10 hover:bg-white/5 transition-all flex items-center gap-2 group">
                 <ShieldCheck size={20} className="text-gray-400 group-hover:text-white transition-colors" /> Ασφαλής Πρόσβαση
              </button>
            </div>
            <div className="grid grid-cols-3 gap-8 pt-8 border-t border-white/5">
                <div><h4 className="text-3xl font-bold text-white">98<span className="text-cyan-500">%</span></h4><p className="text-xs text-gray-500 mt-1 uppercase tracking-wider">Ικανοποιηση</p></div>
                <div><h4 className="text-3xl font-bold text-white">2.5<span className="text-purple-500">x</span></h4><p className="text-xs text-gray-500 mt-1 uppercase tracking-wider">Αυξηση Εσοδων</p></div>
                <div><h4 className="text-3xl font-bold text-white">24<span className="text-blue-500">/7</span></h4><p className="text-xs text-gray-500 mt-1 uppercase tracking-wider">Διαθεσιμοτητα</p></div>
            </div>
          </div>
          <div className="relative perspective-[2000px] group hidden lg:block">
            <div className="absolute -top-12 -right-12 z-0 w-64 h-64 bg-cyan-500/20 rounded-full blur-[80px] animate-pulse" />
            <div className="relative z-10 [transform:rotateY(-12deg)_rotateX(5deg)] hover:[transform:rotateY(-8deg)_rotateX(2deg)] transition-transform duration-700 ease-out [transform-style:preserve-3d]">
                <div className="bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
                    <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
                        <div className="flex gap-2"><div className="w-3 h-3 rounded-full bg-red-500/80" /><div className="w-3 h-3 rounded-full bg-yellow-500/80" /><div className="w-3 h-3 rounded-full bg-green-500/80" /></div>
                        <div className="h-2 w-20 bg-white/10 rounded-full" />
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                       <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                          <div className="flex justify-between items-start mb-4"><div className="p-2 bg-cyan-500/20 rounded-lg text-cyan-400"><Users size={16}/></div><span className="text-green-400 text-xs font-bold">+12%</span></div>
                          <div className="h-6 w-16 bg-white/20 rounded mb-2" /><div className="h-3 w-24 bg-white/10 rounded" />
                       </div>
                       <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                           <div className="flex justify-between items-start mb-4"><div className="p-2 bg-purple-500/20 rounded-lg text-purple-400"><Euro size={16}/></div><span className="text-green-400 text-xs font-bold">+8%</span></div>
                          <div className="h-6 w-16 bg-white/20 rounded mb-2" /><div className="h-3 w-24 bg-white/10 rounded" />
                       </div>
                    </div>
                    <div className="bg-white/5 rounded-xl border border-white/5 p-4 space-y-3">
                        <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500" /><div className="flex-1 space-y-1"><div className="h-2 w-32 bg-white/20 rounded" /><div className="h-2 w-20 bg-white/10 rounded" /></div><div className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs">Ενεργός</div>
                        </div>
                         <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-400 to-pink-500" /><div className="flex-1 space-y-1"><div className="h-2 w-28 bg-white/20 rounded" /><div className="h-2 w-16 bg-white/10 rounded" /></div><div className="px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs">Αναμονή</div>
                        </div>
                    </div>
                </div>
                <div className="absolute -right-8 top-20 bg-gray-800/90 backdrop-blur-md border border-white/10 p-4 rounded-xl shadow-xl [transform:translateZ(40px)] animate-float">
                   <div className="flex items-center gap-3"><div className="p-2 bg-green-500/20 rounded-lg text-green-400"><CheckCircle2 size={18} /></div><div><p className="text-[10px] text-gray-400 uppercase tracking-wide">Νέος Ασθενής</p><p className="text-sm font-bold text-white">Εγγραφή</p></div></div>
                </div>
                <div className="absolute -left-8 bottom-20 bg-gray-800/90 backdrop-blur-md border border-white/10 p-4 rounded-xl shadow-xl [transform:translateZ(60px)] animate-float-delayed">
                   <div className="flex items-center gap-3"><div className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><Smartphone size={18} /></div><div><p className="text-[10px] text-gray-400 uppercase tracking-wide">Επίσκεψη</p><p className="text-sm font-bold text-white">Επιβεβαιώθηκε</p></div></div>
                </div>
            </div>
          </div>
        </div>
        <div className="mt-10 lg:mt-20 grid md:grid-cols-3 gap-6">
           {[
             { title: "Έξυπνος Προγραμματισμός", desc: "Αυτοματοποιημένες υπενθυμίσεις & follow-ups που δεν χάνουν ποτέ ραντεβού.", icon: CalendarIcon },
             { title: "Οικονομική Ανάλυση", desc: "Παρακολουθήστε έσοδα και προβλέψεις σε πραγματικό χρόνο.", icon: TrendingUp },
             { title: "Πορεία Ασθενούς", desc: "Οπτικό Kanban pipeline για την παρακολούθηση κάθε ευκαιρίας.", icon: KanbanIcon },
           ].map((feature, idx) => (
             <div key={idx} className="group p-6 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-cyan-500/30 transition-all duration-300">
                <div className="mb-4 inline-block p-3 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 group-hover:scale-110 transition-transform shadow-lg"><feature.icon className="text-cyan-400" size={24} /></div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{feature.desc}</p>
             </div>
           ))}
        </div>
      </div>
      <footer className="relative z-10 border-t border-white/5 py-8 text-center text-gray-500 text-sm bg-black/20 backdrop-blur-lg">
         <p>&copy; {new Date().getFullYear()} PlasticSurg CRM. Με επιφύλαξη παντός δικαιώματος.</p>
      </footer>
    </div>
  );
};

const AddAppointmentModal: React.FC<any> = ({ isOpen, onClose, clients, onAddAppointment, googleCalendars }) => {
  const [selectedClientId, setSelectedClientId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('10:00');
  const [type, setType] = useState<'consultation' | 'followup'>('consultation');
  const [description, setDescription] = useState('');
  const [syncGoogle, setSyncGoogle] = useState(false);
  const [selectedCalendarId, setSelectedCalendarId] = useState('primary');
  const [useReminders, setUseReminders] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId) return;
    setLoading(true);
    try {
        await onAddAppointment(selectedClientId, date, type, time, description, syncGoogle, selectedCalendarId, useReminders);
        onClose();
        setSelectedClientId(''); setDescription(''); setSyncGoogle(false); setUseReminders(true);
    } catch (error) {
        console.error("Failed to add appointment", error);
        alert("Προέκυψε σφάλμα κατά την αποθήκευση του ραντεβού.");
    } finally {
        setLoading(false);
    }
  };

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
       <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in">
          <div className="bg-teal-600 p-4">
             <h2 className="text-lg font-bold text-white flex items-center gap-2"><CalendarIconLucide size={20} /> Προσθήκη Ραντεβού</h2>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ασθενής</label>
                <div className="relative">
                   <select required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 appearance-none bg-white" value={selectedClientId} onChange={e => setSelectedClientId(e.target.value)}>
                      <option value="">Επιλέξτε Ασθενή...</option>
                      {clients.map((c: any) => <option key={c.id} value={c.id}>{c.name} - {c.procedureInterest}</option>)}
                   </select>
                   <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16}/>
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Ημερομηνία</label><input type="date" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" value={date} onChange={e => setDate(e.target.value)}/></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Ώρα</label><input type="time" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" value={time} onChange={e => setTime(e.target.value)}/></div>
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Τύπος Ραντεβού</label>
                <div className="flex gap-4">
                   <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="type" value="consultation" checked={type === 'consultation'} onChange={() => setType('consultation')} className="text-teal-600 focus:ring-teal-500"/><span className="text-sm text-gray-700">Επίσκεψη</span></label>
                   <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="type" value="followup" checked={type === 'followup'} onChange={() => setType('followup')} className="text-teal-600 focus:ring-teal-500"/><span className="text-sm text-gray-700">Follow-up</span></label>
                </div>
             </div>
             <div><label className="block text-sm font-medium text-gray-700 mb-1">Σημειώσεις</label><textarea rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" value={description} onChange={e => setDescription(e.target.value)} placeholder="Προαιρετική περιγραφή..."/></div>
             <div className="pt-2 border-t border-gray-100">
                <label className="flex items-center gap-2 cursor-pointer mb-2"><input type="checkbox" checked={syncGoogle} onChange={e => setSyncGoogle(e.target.checked)} className="rounded text-teal-600 focus:ring-teal-500"/><span className="text-sm font-medium text-gray-700 flex items-center gap-1">Συγχρονισμός με Google Calendar {syncGoogle && <CheckCircle2Lucide size={14} className="text-green-500" />}</span></label>
                {syncGoogle && (
                   <div className="ml-6 animate-fade-in space-y-2">
                      <div><label className="block text-xs text-gray-500 mb-1">Επιλογή Ημερολογίου</label><select className="w-full text-sm px-2 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white" value={selectedCalendarId} onChange={e => setSelectedCalendarId(e.target.value)}>{googleCalendars && googleCalendars.length > 0 ? (googleCalendars.map((cal: any) => <option key={cal.id} value={cal.id}>{cal.summary}</option>)) : (<option value="primary">Primary</option>)}</select></div>
                      <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={useReminders} onChange={e => setUseReminders(e.target.checked)} className="rounded text-teal-600 focus:ring-teal-500"/><span className="text-xs text-gray-600 flex items-center gap-1"><Bell size={12} /> Ενεργοποίηση ειδοποιήσεων (Reminders)</span></label>
                   </div>
                )}
             </div>
             <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg">Ακύρωση</button>
                <button type="submit" disabled={loading} className="px-4 py-2 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 shadow-sm flex items-center gap-2">{loading && <Loader2 size={16} className="animate-spin" />} Αποθήκευση</button>
             </div>
          </form>
       </div>
    </div>
  );
};

const CalendarView: React.FC<any> = ({ clients, onUpdateClient }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [googleEvents, setGoogleEvents] = useState<any[]>([]);
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [calendars, setCalendars] = useState<any[]>([]);
  const [selectedCalendarIds, setSelectedCalendarIds] = useState<string[]>(['primary']);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  useEffect(() => {
    if (window.gapi && window.gapi.client && window.gapi.client.getToken() !== null) {
        setIsGoogleConnected(true);
    }
  }, []);
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => { let day = new Date(year, month, 1).getDay(); return day === 0 ? 6 : day - 1; };
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const monthNames = ["Ιανουάριος", "Φεβρουάριος", "Μάρτιος", "Απρίλιος", "Μάιος", "Ιούνιος", "Ιούλιος", "Αύγουστος", "Σεπτέμβριος", "Οκτώβριος", "Νοέμβριος", "Δεκέμβριος"];
  const dayNames = ["Δευ", "Τρι", "Τετ", "Πεμ", "Παρ", "Σαβ", "Κυρ"];
  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] animate-fade-in overflow-hidden">
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col min-h-0">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2 sm:gap-4">
              <h2 className="text-lg sm:text-xl font-bold text-gray-800 flex items-center gap-2"><CalendarIconLucide size={24} className="text-teal-600" /> <span className="hidden sm:inline">Ημερολόγιο</span></h2>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-full"><ChevronLeft size={20} /></button>
            <span className="text-sm sm:text-lg font-semibold w-24 sm:w-32 text-center">{monthNames[month]} {year}</span>
            <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-full"><ChevronRight size={20} /></button>
          </div>
        </div>
        <div className="grid grid-cols-7 border-b border-gray-200 shrink-0">
          {dayNames.map((day, idx) => <div key={idx} className="py-2 text-center text-xs sm:text-sm font-semibold text-gray-500 bg-gray-50 border-r last:border-r-0 border-gray-100">{day}</div>)}
        </div>
        <div className="grid grid-cols-7 flex-1 overflow-y-auto">
          {Array.from({ length: firstDay }).map((_, idx) => <div key={`empty-${idx}`} className="bg-gray-50/50 border-b border-r border-gray-100" />)}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const date = new Date(year, month, day);
            const isSelected = selectedDate.toDateString() === date.toDateString();
            return (
              <div key={day} onClick={() => setSelectedDate(date)} className={`min-h-[60px] sm:min-h-[100px] p-1 sm:p-2 border-b border-r border-gray-100 cursor-pointer ${isSelected ? 'bg-teal-50 ring-inset ring-2 ring-teal-500' : ''}`}>
                 <span className={`text-xs sm:text-sm font-medium inline-flex w-6 h-6 sm:w-7 sm:h-7 items-center justify-center rounded-full ${new Date().toDateString() === date.toDateString() ? 'bg-teal-600 text-white' : ''}`}>{day}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="w-full lg:w-80 flex flex-col gap-6 shrink-0 h-1/3 lg:h-full">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col flex-1">
              <h3 className="text-lg font-bold text-gray-800 mb-1">{selectedDate.toLocaleDateString('el-GR', { weekday: 'long' })}</h3>
              <p className="text-gray-500 mb-6 border-b border-gray-100 pb-4">{selectedDate.toLocaleDateString('el-GR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar">
                 <div className="text-center text-gray-400 py-4"><p>Επιλέξτε ημερομηνία</p></div>
              </div>
              <button onClick={() => setIsAddModalOpen(true)} className="mt-4 w-full py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium shadow-sm flex items-center justify-center gap-2"><Plus size={16} /> Προσθήκη</button>
          </div>
      </div>
      <AddAppointmentModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} clients={clients} googleCalendars={calendars} onAddAppointment={() => {}} />
    </div>
  );
};

const AddClientModal: React.FC<any> = ({ isOpen, onClose, onAdd }) => {
  const [newClient, setNewClient] = useState<Partial<Client>>({ name: '', phone: '', email: '', procedureInterest: '', totalValue: 0, notes: '', stage: Stage.NEW, consultationDate: '', followUpDate: '' });
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({ stage: newClient.stage || Stage.NEW, transactions: [], name: newClient.name?.trim() || 'Ανώνυμος', phone: newClient.phone, email: newClient.email || '', procedureInterest: newClient.procedureInterest || 'Γενικό Ενδιαφέρον', totalValue: newClient.totalValue || 0, notes: newClient.notes || '', consultationDate: newClient.consultationDate, followUpDate: newClient.followUpDate, ...newClient as any });
    onClose(); setNewClient({ name: '', phone: '', email: '', procedureInterest: '', totalValue: 0, notes: '', stage: Stage.NEW, consultationDate: '', followUpDate: '' });
  };
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-fade-in flex flex-col max-h-[90vh]">
        <div className="bg-gradient-to-r from-teal-600 to-emerald-600 p-6 flex justify-between items-start shrink-0">
           <div><h2 className="text-xl font-bold text-white flex items-center gap-2"><PlusCircle size={24} className="text-teal-100" /> Προσθήκη Νέου Πελάτη</h2></div>
           <button onClick={onClose} className="text-teal-100 hover:text-white"><X size={24} /></button>
        </div>
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="space-y-6">
                 <div><label className="block text-xs font-bold text-teal-700 mb-1.5">Κινητό Τηλέφωνο *</label><input required type="tel" className="w-full px-4 py-2.5 border-2 border-teal-100 rounded-lg" value={newClient.phone} onChange={e => setNewClient({...newClient, phone: e.target.value})} /></div>
                 <div><label className="block text-xs font-medium text-gray-500 mb-1.5">Ονοματεπώνυμο</label><input type="text" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg" value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} /></div>
                 <div><label className="block text-xs font-medium text-gray-500 mb-1.5">Email</label><input type="email" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg" value={newClient.email} onChange={e => setNewClient({...newClient, email: e.target.value})} /></div>
             </div>
             <div className="space-y-6">
                 <div><label className="block text-xs font-medium text-gray-500 mb-1.5">Ενδιαφέρεται για</label><select className="w-full px-4 py-2.5 border border-gray-200 rounded-lg bg-white" value={newClient.procedureInterest} onChange={e => setNewClient({...newClient, procedureInterest: e.target.value})}><option value="">Επιλέξτε...</option><option value="Ρινοπλαστική">Ρινοπλαστική</option></select></div>
                 <div><label className="block text-xs font-medium text-gray-500 mb-1.5">Αξία (€)</label><input type="number" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg" value={newClient.totalValue} onChange={e => setNewClient({...newClient, totalValue: Number(e.target.value)})} /></div>
             </div>
             <div className="md:col-span-2 pt-4 flex justify-end gap-3"><button type="button" onClick={onClose} className="px-5 py-2.5 text-gray-600 font-medium">Ακύρωση</button><button type="submit" className="px-6 py-2.5 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700">Αποθήκευση</button></div>
        </form>
      </div>
    </div>
  );
};

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [view, setView] = useState<View>('dashboard');
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    initGoogleCalendar((isInited) => console.log("Google API Initialized:", isInited));
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchClients();
      else setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchClients();
      else setClients([]);
    });
    return () => subscription.unsubscribe();
  }, []);

  const fetchClients = async () => {
    try {
      const { data, error } = await supabase.from('clients').select(`*, transactions (*)`).order('created_at', { ascending: false });
      if (error) throw error;
      const mappedClients: Client[] = (data || []).map((d: any) => ({
          id: d.id, user_id: d.user_id, name: d.name, phone: d.phone, email: d.email, stage: d.stage, procedureInterest: d.procedure_interest || d.procedureInterest,
          notes: d.notes, totalValue: d.total_value || d.totalValue || 0, createdAt: d.created_at || d.createdAt,
          consultationDate: d.consultation_date || d.consultationDate, followUpDate: d.follow_up_date || d.followUpDate,
          medicalRecord: d.medical_record || { history: '', allergies: '', medications: '', observations: '', treatmentPlan: '', postOpInstructions: '', notes: [] },
          transactions: (d.transactions || []).map((t: any) => ({ id: t.id, clientId: t.client_id || t.clientId, date: t.date, amount: t.amount, description: t.description }))
      }));
      setClients(mappedClients);
    } catch (error) { console.error('Error fetching clients:', error); } finally { setLoading(false); }
  };

  const addClient = async (client: Client) => {
     const dbPayload = { name: client.name, phone: client.phone, email: client.email, stage: client.stage, procedure_interest: client.procedureInterest, total_value: client.totalValue, notes: client.notes, consultation_date: client.consultationDate || null, follow_up_date: client.followUpDate || null, medical_record: { history: '', allergies: '', medications: '', observations: '', treatmentPlan: '', postOpInstructions: '', notes: [] } };
     const { error } = await supabase.from('clients').insert([dbPayload]);
     if (error) console.error(error); else fetchClients();
  };

  const updateClient = async (client: Client) => {
     setClients((prev) => prev.map((c) => (c.id === client.id ? client : c)));
     const dbPayload = { name: client.name, phone: client.phone, email: client.email, stage: client.stage, procedure_interest: client.procedureInterest, total_value: client.totalValue, notes: client.notes, consultation_date: client.consultationDate || null, follow_up_date: client.followUpDate || null, medical_record: client.medicalRecord };
     const { error } = await supabase.from('clients').update(dbPayload).eq('id', client.id);
     if (error) { console.error("Update failed", error); fetchClients(); }
  };

  const deleteClient = async (id: string) => {
      setClients(prev => prev.filter(c => c.id !== id));
      await supabase.from('transactions').delete().eq('client_id', id);
      const { error } = await supabase.from('clients').delete().eq('id', id);
      if (error) fetchClients();
  };
  
  const mergeClients = async (master: Client, sourceIds: string[]) => {
      await updateClient(master);
      await supabase.from('transactions').update({ client_id: master.id }).in('client_id', sourceIds);
      await supabase.from('clients').delete().in('id', sourceIds);
      fetchClients();
  };

  const updateClientStage = async (id: string, stage: Stage) => {
      setClients(prev => prev.map(c => c.id === id ? { ...c, stage } : c));
      await supabase.from('clients').update({ stage }).eq('id', id);
  };

  const saveTransaction = async (transaction: Transaction) => {
      const payload = { client_id: transaction.clientId, amount: transaction.amount, description: transaction.description, date: transaction.date };
      if (transaction.id) await supabase.from('transactions').update(payload).eq('id', transaction.id);
      else await supabase.from('transactions').insert([payload]);
      fetchClients();
  };
  
  const deleteTransaction = async (id: string) => { await supabase.from('transactions').delete().eq('id', id); fetchClients(); };
  const bulkAddClients = async (newClients: Partial<Client>[]) => { 
      const cleaned = newClients.map(c => ({ name: c.name, phone: c.phone, email: c.email, stage: Stage.NEW, procedure_interest: c.procedureInterest, total_value: c.totalValue, notes: c.notes, medical_record: { history: '', allergies: '', medications: '', observations: '', treatmentPlan: '', postOpInstructions: '', notes: [] } }));
      await supabase.from('clients').insert(cleaned);
      fetchClients(); 
  };

  if (loading) return <div className="h-screen w-full flex items-center justify-center bg-gray-50"><Loader2 className="animate-spin text-teal-600" size={48} /></div>;
  if (!session) { if (showAuth) return <Auth />; return <LandingPage onLoginClick={() => setShowAuth(true)} />; }

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-gray-900 overflow-hidden">
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-[#0f172a] text-gray-400 flex flex-col transition-transform duration-300 transform
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:static lg:translate-x-0 lg:flex
      `}>
        <div className="h-20 flex items-center justify-center lg:justify-start px-6 border-b border-gray-800 shrink-0">
          <div className="bg-gradient-to-tr from-cyan-400 to-blue-600 p-2 rounded-lg"><Activity className="text-white" size={24} /></div>
          <span className="ml-3 font-bold text-xl text-white tracking-tight">PlasticSurg</span>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden ml-auto text-gray-500 hover:text-white"><X size={24} /></button>
        </div>
        <nav className="flex-1 py-8 space-y-2 px-4 overflow-y-auto">
           {[
             { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
             { id: 'kanban', label: 'Διαχείριση Ροής', icon: KanbanIcon },
             { id: 'calendar', label: 'Ημερολόγιο', icon: CalendarIcon },
             { id: 'accounting', label: 'Πελατολόγιο', icon: Banknote },
             { id: 'medical', label: 'Ιατρικός Φάκελος', icon: ClipboardList },
           ].map((item) => (
             <button key={item.id} onClick={() => { setView(item.id as View); setIsSidebarOpen(false); }} className={`w-full flex items-center p-3 rounded-xl transition-all duration-200 group ${view === item.id ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-lg shadow-teal-900/20' : 'hover:bg-white/5 hover:text-gray-200'}`}>
               <item.icon size={22} className={view === item.id ? 'text-white' : 'group-hover:text-cyan-400 transition-colors'} />
               <span className="ml-3 font-medium">{item.label}</span>
             </button>
           ))}
        </nav>
        <div className="p-4 border-t border-gray-800 shrink-0">
           <button onClick={() => supabase.auth.signOut()} className="w-full flex items-center justify-start p-3 rounded-xl hover:bg-red-500/10 hover:text-red-400 transition-colors text-gray-500">
             <LogOut size={20} /><span className="ml-3 font-medium">Αποσύνδεση</span>
           </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="lg:hidden h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 shrink-0">
           <div className="flex items-center gap-3">
              <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                  <Menu size={24} />
              </button>
              <span className="font-bold text-lg text-gray-800">PlasticSurg</span>
           </div>
           <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold text-xs border border-white shadow-sm">DR</div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
           <div className="hidden lg:flex justify-between items-center mb-8">
              <div>
                 <h1 className="text-2xl font-bold text-gray-800">{view === 'dashboard' && 'Επισκόπηση Κλινικής'}{view === 'kanban' && 'Διαχείριση Ροής (Pipeline)'}{view === 'calendar' && 'Ημερολόγιο Ραντεβού'}{view === 'accounting' && 'Λίστα Ασθενών & Ταμείο'}{view === 'medical' && 'Ιατρικός Φάκελος & Ιστορικό'}</h1>
                 <p className="text-sm text-gray-500 mt-1">Καλωσήρθατε, Dr. {session.user.email}</p>
              </div>
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold border-2 border-white shadow-sm">DR</div>
              </div>
           </div>

           {view === 'dashboard' && <Dashboard clients={clients} />}
           {view === 'kanban' && <Kanban clients={clients} updateClientStage={updateClientStage} onOpenAddModal={() => setIsAddModalOpen(true)} onUpdateClient={updateClient} onSaveTransaction={saveTransaction} onDeleteTransaction={deleteTransaction} />}
           {view === 'calendar' && <CalendarView clients={clients} onUpdateClient={updateClient} />}
           {view === 'accounting' && <ClientList clients={clients} onUpdateClient={updateClient} onSaveTransaction={saveTransaction} onDeleteTransaction={deleteTransaction} onBulkAddClients={bulkAddClients} onAddClient={addClient} onDeleteClient={deleteClient} onMergeClients={mergeClients} />}
           {view === 'medical' && <MedicalRecordsPage clients={clients} onUpdateClient={updateClient} />}
        </main>
      </div>
      <AddClientModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onAdd={addClient} />
    </div>
  );
}
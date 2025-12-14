
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Client, MedicalRecord, ClinicalNote } from '../types';
import { RichTextEditor } from './RichTextEditor';
import {
    History,
    AlertCircle,
    Pill,
    Stethoscope,
    Scissors,
    StickyNote,
    FileHeart,
    Syringe,
    PlusCircle,
    ClipboardList,
    Save,
    CheckCircle2,
    AlertTriangle,
    Loader2,
    Calendar,
    Search,
    X,
    Sparkles,
    ChevronRight,
    Activity,
    FileText,
    Cloud,
    CloudOff
} from 'lucide-react';

interface MedicalRecordEditorProps {
    client: Client;
    onUpdateClient: (client: Client) => void;
    showPageHeader?: boolean;
}

// Helper to parse simple markdown for display
const renderMarkdown = (text: string) => {
    if (!text) return null;
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return (
        <div className="text-sm text-gray-800 font-sans leading-relaxed whitespace-pre-wrap">
            {parts.map((part, i) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={i}>{part.slice(2, -2)}</strong>;
                }
                return part;
            })}
        </div>
    );
};

const DEFAULT_RECORD: MedicalRecord = {
    history: '',
    allergies: '',
    medications: '',
    observations: '',
    treatmentPlan: '',
    postOpInstructions: '',
    notes: []
};

type NoteCategory = 'general' | 'procedure' | 'post_op' | 'consultation';

const CATEGORY_CONFIG: Record<NoteCategory, { label: string, color: string, activeColor: string, borderColor: string, icon: any, ringColor: string }> = {
    general: {
        label: 'Γενικά',
        color: 'bg-gray-100 text-gray-600',
        activeColor: 'bg-gray-600 text-white',
        borderColor: 'border-gray-300',
        ringColor: 'focus:ring-gray-200',
        icon: StickyNote
    },
    consultation: {
        label: 'Επίσκεψη',
        color: 'bg-teal-50 text-teal-700',
        activeColor: 'bg-teal-600 text-white',
        borderColor: 'border-teal-300',
        ringColor: 'focus:ring-teal-200',
        icon: FileHeart
    },
    procedure: {
        label: 'Επέμβαση',
        color: 'bg-blue-50 text-blue-700',
        activeColor: 'bg-blue-600 text-white',
        borderColor: 'border-blue-300',
        ringColor: 'focus:ring-blue-200',
        icon: Syringe
    },
    post_op: {
        label: 'Μετεγχειρητικά',
        color: 'bg-amber-50 text-amber-700',
        activeColor: 'bg-amber-600 text-white',
        borderColor: 'border-amber-300',
        ringColor: 'focus:ring-amber-200',
        icon: Scissors
    },
};

export const MedicalRecordEditor: React.FC<MedicalRecordEditorProps> = ({ client, onUpdateClient, showPageHeader = false }) => {
    // We use a ref to track if the initial load has happened to avoid overwriting local state with stale props during typing
    const [localRecord, setLocalRecord] = useState<MedicalRecord>(client.medicalRecord || DEFAULT_RECORD);

    // Layout State
    const [activeTab, setActiveTab] = useState<'profile' | 'treatment'>('profile');

    // Note Creation State
    const [noteContent, setNoteContent] = useState('');
    const [noteCategory, setNoteCategory] = useState<NoteCategory>('general');

    // Persistence State
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Filter/Search State
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState<NoteCategory | 'all'>('all');

    // Sync prop changes ONLY if we are not currently editing/saving to avoid cursor jumps
    // Ideally, we trust local state more while the modal is open.
    useEffect(() => {
        // Only update from props if the ID changed (new client selected)
        setLocalRecord(client.medicalRecord || DEFAULT_RECORD);
        setHasUnsavedChanges(false);
    }, [client.id]); // Strict dependency on ID only

    const updateField = useCallback((field: keyof MedicalRecord, value: any) => {
        setLocalRecord(prev => ({ ...prev, [field]: value }));
        setHasUnsavedChanges(true);
    }, []);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await onUpdateClient({ ...client, medicalRecord: localRecord });
            setHasUnsavedChanges(false);
        } catch (error) {
            console.error("Failed to save:", error);
            alert("Σφάλμα κατά την αποθήκευση.");
        } finally {
            setIsSaving(false);
        }
    };

    const generateId = () => {
        if (typeof crypto !== 'undefined' && crypto.randomUUID) {
            return crypto.randomUUID();
        }
        return Math.random().toString(36).substring(2, 15);
    };

    const addClinicalNote = async () => {
        if (!noteContent.trim()) return;

        const newNote: ClinicalNote = {
            id: generateId(),
            date: new Date().toISOString(),
            content: noteContent,
            type: noteCategory as any,
            author: 'Dr.'
        };

        const updatedRecord = {
            ...localRecord,
            notes: [newNote, ...(localRecord.notes || [])]
        };

        setLocalRecord(updatedRecord);
        setNoteContent('');
        setHasUnsavedChanges(true);
    };

    const insertTemplate = (template: string) => {
        setNoteContent(prev => prev + (prev ? '\n' : '') + template);
        // Focus textarea if possible (ref handling would be needed here but simple state update is fine)
    };

    // Filter Logic
    const filteredNotes = (localRecord.notes || []).filter(note => {
        const matchesSearch = note.content.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory === 'all' || note.type === filterCategory;
        return matchesSearch && matchesCategory;
    });

    // Group Notes by Date
    const groupedNotes = filteredNotes.reduce((acc, note) => {
        const date = new Date(note.date);
        const today = new Date();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        let key = date.toLocaleDateString('el-GR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

        if (date.toDateString() === today.toDateString()) key = 'Σήμερα';
        else if (date.toDateString() === yesterday.toDateString()) key = 'Χθες';

        if (!acc[key]) acc[key] = [];
        acc[key].push(note);
        return acc;
    }, {} as Record<string, ClinicalNote[]>);

    const SaveButton = () => (
        <button
            onClick={handleSave}
            disabled={!hasUnsavedChanges || isSaving}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all shadow-sm
              ${hasUnsavedChanges
                    ? 'bg-teal-600 text-white hover:bg-teal-700 shadow-teal-200'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }
          `}
        >
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {isSaving ? 'Αποθήκευση...' : 'Αποθήκευση'}
        </button>
    );

    return (
        <div className="flex flex-col h-full bg-gray-50 overflow-hidden">

            {/* 1. Header Section (Only shown if page header enabled) */}
            {showPageHeader && (
                <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0 shadow-sm z-20">
                    <div className="flex items-center gap-4">
                        <div className="bg-teal-100 p-2.5 rounded-full text-teal-700 shrink-0">
                            <Activity size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 line-clamp-1">{client.name}</h2>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <span className="truncate max-w-[150px]">{client.procedureInterest}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
                        <SaveButton />
                    </div>
                </div>
            )}

            {/* 2. Main Content Area */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">

                {/* LEFT COLUMN: THE CHART */}
                <div className="flex-1 flex flex-col min-w-0 p-4 sm:p-6 gap-6 overflow-y-auto custom-scrollbar">

                    {/* Internal Status for when header is hidden (modal mode) */}
                    {!showPageHeader && (
                        <div className="flex justify-between items-center lg:hidden pb-2 border-b border-gray-200">
                            <span className="text-sm font-bold text-gray-500 uppercase">Φάκελος Ασθενούς</span>
                            <SaveButton />
                        </div>
                    )}

                    {/* Safety Banner (Always Visible) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 shrink-0">
                        <div className="bg-red-50/50 rounded-xl border border-red-100 p-1">
                            <RichTextEditor
                                label="Αλλεργίες & Αντενδείξεις"
                                icon={AlertTriangle}
                                iconColor="text-red-500"
                                value={localRecord.allergies || ''}
                                onChange={(val) => updateField('allergies', val)}
                                placeholder="Δεν έχουν καταγραφεί αλλεργίες."
                                minHeight="80px"
                                className="border-0 bg-transparent shadow-none"
                            />
                        </div>
                        <div className="bg-blue-50/50 rounded-xl border border-blue-100 p-1">
                            <RichTextEditor
                                label="Φαρμακευτική Αγωγή"
                                icon={Pill}
                                iconColor="text-blue-500"
                                value={localRecord.medications || ''}
                                onChange={(val) => updateField('medications', val)}
                                placeholder="Δεν λαμβάνει αγωγή."
                                minHeight="80px"
                                className="border-0 bg-transparent shadow-none"
                            />
                        </div>
                    </div>

                    {/* Tabbed Document Area */}
                    <div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[500px]">
                        {/* Tabs Header */}
                        <div className="flex border-b border-gray-100 bg-gray-50/50">
                            <button
                                onClick={() => setActiveTab('profile')}
                                className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-all relative ${activeTab === 'profile'
                                        ? 'text-teal-700 bg-white'
                                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
                                    }`}
                            >
                                <History size={16} />
                                <span className="hidden sm:inline">Ιστορικό</span>
                                {activeTab === 'profile' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-500"></div>}
                            </button>
                            <div className="w-px bg-gray-200"></div>
                            <button
                                onClick={() => setActiveTab('treatment')}
                                className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-all relative ${activeTab === 'treatment'
                                        ? 'text-teal-700 bg-white'
                                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
                                    }`}
                            >
                                <Stethoscope size={16} />
                                <span className="hidden sm:inline">Θεραπεία</span>
                                {activeTab === 'treatment' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-500"></div>}
                            </button>
                        </div>

                        {/* Tabs Content */}
                        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-white space-y-8">
                            {activeTab === 'profile' && (
                                <div className="space-y-8 animate-fade-in">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-gray-800 font-bold text-lg border-b border-gray-100 pb-2 mb-4">
                                            <div className="p-1.5 bg-gray-100 rounded-lg"><History size={20} /></div>
                                            Ιστορικό & Επεμβάσεις
                                        </div>
                                        <RichTextEditor
                                            value={localRecord.history || ''}
                                            onChange={(val) => updateField('history', val)}
                                            placeholder="Καταγράψτε το πλήρες ιατρικό ιστορικό, προηγούμενες επεμβάσεις..."
                                            minHeight="250px"
                                            className="text-base"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-gray-800 font-bold text-lg border-b border-gray-100 pb-2 mb-4">
                                            <div className="p-1.5 bg-gray-100 rounded-lg"><FileText size={20} /></div>
                                            Γενικές Παρατηρήσεις
                                        </div>
                                        <RichTextEditor
                                            value={localRecord.observations || ''}
                                            onChange={(val) => updateField('observations', val)}
                                            placeholder="Σημειώσεις κλινικής εξέτασης..."
                                            minHeight="200px"
                                            className="text-base"
                                        />
                                    </div>
                                </div>
                            )}

                            {activeTab === 'treatment' && (
                                <div className="space-y-8 animate-fade-in">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-teal-800 font-bold text-lg border-b border-teal-50 pb-2 mb-4">
                                            <div className="p-1.5 bg-teal-50 text-teal-700 rounded-lg"><Stethoscope size={20} /></div>
                                            Σχέδιο Θεραπείας
                                        </div>
                                        <RichTextEditor
                                            value={localRecord.treatmentPlan || ''}
                                            onChange={(val) => updateField('treatmentPlan', val)}
                                            placeholder="Περιγραφή πλάνου θεραπείας..."
                                            minHeight="250px"
                                            className="text-base"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-amber-800 font-bold text-lg border-b border-amber-50 pb-2 mb-4">
                                            <div className="p-1.5 bg-amber-50 text-amber-700 rounded-lg"><Scissors size={20} /></div>
                                            Μετεγχειρητικές Οδηγίες
                                        </div>
                                        <RichTextEditor
                                            value={localRecord.postOpInstructions || ''}
                                            onChange={(val) => updateField('postOpInstructions', val)}
                                            placeholder="Οδηγίες για τον ασθενή..."
                                            minHeight="200px"
                                            className="text-base"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: TIMELINE (Responsive Width) */}
                <div className="w-full lg:w-[400px] bg-white border-t lg:border-t-0 lg:border-l border-gray-200 flex flex-col shrink-0 z-10 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)] h-1/2 lg:h-auto">

                    {/* Timeline Header */}
                    <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                            <ClipboardList className="text-teal-600" size={18} />
                            Timeline
                        </h3>
                        <div className="flex items-center gap-2">
                            {/* Desktop Save Status Indicator */}
                            <div className="hidden lg:block">
                                <SaveButton />
                            </div>
                            <span className="text-xs text-gray-500 font-medium px-2 py-0.5 bg-white border border-gray-200 rounded-full">
                                {localRecord.notes?.length || 0}
                            </span>
                        </div>
                    </div>

                    {/* New Note Input Area */}
                    <div className="p-4 border-b border-gray-100 bg-white">
                        <div className="flex gap-2 mb-3 overflow-x-auto no-scrollbar pb-1">
                            {(Object.keys(CATEGORY_CONFIG) as NoteCategory[]).map((cat) => {
                                const config = CATEGORY_CONFIG[cat];
                                const Icon = config.icon;
                                const isActive = noteCategory === cat;
                                return (
                                    <button
                                        key={cat}
                                        onClick={() => setNoteCategory(cat)}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap border
                                        ${isActive
                                                ? `${config.activeColor} border-transparent shadow-sm ring-2 ring-offset-1 ${config.ringColor.replace('focus:', '')}`
                                                : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                                            }
                                    `}
                                    >
                                        <Icon size={14} />
                                        {config.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="relative group">
                            <textarea
                                className={`w-full p-3 pr-10 text-sm border rounded-xl focus:outline-none focus:ring-2 resize-none transition-all
                                ${CATEGORY_CONFIG[noteCategory].borderColor}
                                ${CATEGORY_CONFIG[noteCategory].ringColor}
                                bg-gray-50 focus:bg-white
                           `}
                                rows={3}
                                placeholder={`Νέα σημείωση (${CATEGORY_CONFIG[noteCategory].label})...`}
                                value={noteContent}
                                onChange={(e) => setNoteContent(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && e.ctrlKey) {
                                        addClinicalNote();
                                    }
                                }}
                            />
                            <button
                                onClick={addClinicalNote}
                                disabled={!noteContent.trim()}
                                className={`absolute bottom-3 right-3 p-1.5 rounded-lg text-white transition-all shadow-sm
                                ${!noteContent.trim() ? 'bg-gray-300 cursor-not-allowed' : CATEGORY_CONFIG[noteCategory].activeColor}
                            `}
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>

                        {/* Quick Templates */}
                        <div className="mt-3 flex items-center gap-2">
                            <Sparkles size={12} className="text-teal-500" />
                            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 flex-1">
                                <button onClick={() => { setNoteCategory('consultation'); insertTemplate('**Consultation**\n- Findings: \n- Plan: '); }} className="text-[10px] text-teal-600 hover:bg-teal-50 px-2 py-0.5 rounded transition-colors whitespace-nowrap font-medium border border-transparent hover:border-teal-100">Consultation</button>
                                <button onClick={() => { setNoteCategory('procedure'); insertTemplate('**Botox**\n- Units: \n- Area: '); }} className="text-[10px] text-blue-600 hover:bg-blue-50 px-2 py-0.5 rounded transition-colors whitespace-nowrap font-medium border border-transparent hover:border-blue-100">Botox</button>
                                <button onClick={() => { setNoteCategory('post_op'); insertTemplate('**Check-up**\n- Healing: Normal'); }} className="text-[10px] text-amber-600 hover:bg-amber-50 px-2 py-0.5 rounded transition-colors whitespace-nowrap font-medium border border-transparent hover:border-amber-100">Post-Op</button>
                            </div>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 relative">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                        <input
                            type="text"
                            placeholder="Αναζήτηση..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-gray-200 rounded-md focus:outline-none focus:border-teal-400 placeholder-gray-400"
                        />
                    </div>

                    {/* Notes List */}
                    <div className="flex-1 overflow-y-auto bg-gray-50/50 p-4 custom-scrollbar">
                        {Object.keys(groupedNotes).length > 0 ? (
                            Object.entries(groupedNotes).map(([dateLabel, notes]) => (
                                <div key={dateLabel} className="mb-6 last:mb-0">
                                    <div className="sticky top-0 z-10 flex justify-center mb-3">
                                        <span className="bg-gray-200/80 backdrop-blur-sm text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide border border-white">
                                            {dateLabel}
                                        </span>
                                    </div>
                                    <div className="space-y-3">
                                        {(notes as ClinicalNote[]).map(note => {
                                            const category = CATEGORY_CONFIG[note.type as NoteCategory] ? (note.type as NoteCategory) : 'general';
                                            const config = CATEGORY_CONFIG[category];
                                            const Icon = config.icon;

                                            return (
                                                <div key={note.id} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <div className="flex items-center gap-2">
                                                            <div className={`p-1 rounded-md ${config.color}`}>
                                                                <Icon size={12} />
                                                            </div>
                                                            <span className={`text-[10px] font-bold uppercase ${config.color.split(' ')[1]}`}>
                                                                {config.label}
                                                            </span>
                                                        </div>
                                                        <span className="text-[10px] text-gray-400 font-mono">
                                                            {new Date(note.date).toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                    <div className="text-sm text-gray-700 leading-relaxed pl-1">
                                                        {renderMarkdown(note.content)}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-60">
                                <Search size={32} className="mb-2" />
                                <p className="text-sm font-medium">No notes found</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

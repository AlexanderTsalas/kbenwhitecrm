
import React, { useState, DragEvent, useMemo, useEffect } from 'react';
import { Client, Stage, Transaction } from '../types';
import { MoreHorizontal, Phone, Mail, X, Plus, Search, AlertCircle, Calendar, MessageCircle, Check, ArrowDown, ChevronDown, Trash2 } from 'lucide-react';
import { ClientDetailsModal } from './ClientDetailsModal';

interface KanbanProps {
    clients: Client[];
    updateClientStage: (id: string, newStage: Stage) => void;
    onOpenAddModal?: () => void;
    // Props for Details Modal
    onUpdateClient: (client: Client) => void;
    onSaveTransaction: (transaction: Transaction) => Promise<void>;
    onDeleteTransaction: (transactionId: string) => Promise<void>;
}

const STAGE_CONFIG = {
    [Stage.NEW]: { title: 'Νέος', color: 'border-t-blue-500', bg: 'bg-blue-50/50', badge: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
    [Stage.APPOINTMENT]: { title: 'Ραντεβού', color: 'border-t-purple-500', bg: 'bg-purple-50/50', badge: 'bg-purple-100 text-purple-700', dot: 'bg-purple-500' },
    [Stage.IN_PROGRESS]: { title: 'Προχωράει', color: 'border-t-amber-500', bg: 'bg-amber-50/50', badge: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
    [Stage.CLOSED]: { title: 'Έκλεισε', color: 'border-t-emerald-500', bg: 'bg-emerald-50/50', badge: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
    [Stage.NOT_INTERESTED]: { title: 'Δεν ενδιαφέρεται', color: 'border-t-red-500', bg: 'bg-red-50/50', badge: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
};

export const Kanban: React.FC<KanbanProps> = ({
    clients,
    updateClientStage,
    onOpenAddModal,
    onUpdateClient,
    onSaveTransaction,
    onDeleteTransaction,
    onDeleteClient,
    onClearStage
}) => {
    const [draggedClientId, setDraggedClientId] = useState<string | null>(null);
    const [dragOverStage, setDragOverStage] = useState<Stage | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Dropdown Menu State
    const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

    // Modal State
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = () => setActiveMenuId(null);
        window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, []);

    // Helper: Check if overdue
    const isOverdue = (client: Client) => {
        if (client.stage === Stage.CLOSED || client.stage === Stage.NOT_INTERESTED) return false;
        const today = new Date().toISOString().split('T')[0];
        if (client.consultationDate && client.consultationDate < today) return true;
        if (client.followUpDate && client.followUpDate < today) return true;
        return false;
    };

    // Helper: Sanitize phone for links
    const sanitizePhone = (phone: string) => {
        return phone.replace(/[^0-9]/g, '');
    };

    // Drag and Drop Handlers
    const onDragStart = (e: DragEvent, clientId: string) => {
        setDraggedClientId(clientId);
        setIsDragging(true);
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", clientId); // For compatibility

        // Create a custom drag image if needed, or rely on browser default
    };

    const onDragEnd = () => {
        setDraggedClientId(null);
        setIsDragging(false);
        setDragOverStage(null);
    };

    const onDragOver = (e: DragEvent, stage: Stage) => {
        e.preventDefault();
        if (dragOverStage !== stage) {
            setDragOverStage(stage);
        }
    };

    const onDragLeave = (e: DragEvent) => {
        // Optional: Logic to clear dragOverStage if leaving the column entirely
        // kept simple for now to avoid flickering
    };

    const onDrop = (e: DragEvent, stage: Stage) => {
        e.preventDefault();
        setDragOverStage(null);
        setIsDragging(false);
        if (draggedClientId) {
            updateClientStage(draggedClientId, stage);
            setDraggedClientId(null);
        }
    };

    const handleCardClick = (client: Client) => {
        setSelectedClient(client);
        setIsDetailsModalOpen(true);
    };

    const handleMenuToggle = (e: React.MouseEvent, clientId: string) => {
        e.stopPropagation();
        setActiveMenuId(activeMenuId === clientId ? null : clientId);
    };

    // Filter clients
    const filteredClients = useMemo(() => {
        return clients.filter(c =>
            c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.procedureInterest.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.email.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [clients, searchTerm]);

    // Calculate Column Totals
    const columnTotals = useMemo(() => {
        const totals: Record<string, number> = {};
        Object.values(Stage).forEach(stage => {
            totals[stage] = clients
                .filter(c => c.stage === stage)
                .reduce((sum, c) => sum + (c.totalValue || 0), 0);
        });
        return totals;
    }, [clients]);

    return (
        <div className="flex flex-col h-full animate-fade-in">

            {/* Kanban Toolbar */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4 shrink-0">
                <div className="relative w-full max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Αναζήτηση στο Pipeline..."
                        className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar pb-1">
                    <div className="flex items-center gap-2 text-xs text-gray-500 bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm whitespace-nowrap">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        Overdue Task
                    </div>
                    {onOpenAddModal && (
                        <button
                            onClick={onOpenAddModal}
                            className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 shadow-sm font-medium text-sm transition-colors whitespace-nowrap"
                        >
                            <Plus size={16} /> Νέος Πελάτης
                        </button>
                    )}
                </div>
            </div>

            {/* Board */}
            <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-6 h-full items-stretch snap-x snap-mandatory">
                {Object.values(Stage).map((stage) => {
                    const stageClients = filteredClients.filter((c) => c.stage === stage);
                    const config = STAGE_CONFIG[stage];
                    const isDragOver = dragOverStage === stage;

                    return (
                        <div
                            key={stage}
                            className={`snap-center flex-shrink-0 w-[85vw] sm:w-80 flex flex-col rounded-xl max-h-full transition-all duration-300
                  ${isDragOver ? 'bg-teal-50 ring-2 ring-teal-400 ring-opacity-50 scale-[1.01] shadow-lg' : 'bg-gray-100/80'}
                  ${isDragging && !isDragOver ? 'opacity-60 scale-95 grayscale-[0.5]' : 'opacity-100'}
              `}
                            onDragOver={(e) => onDragOver(e, stage)}
                            onDragLeave={onDragLeave}
                            onDrop={(e) => onDrop(e, stage)}
                        >
                            {/* Column Header */}
                            <div className={`p-3 rounded-t-xl bg-white border-t-4 shadow-sm border-b border-gray-200 ${config?.color || 'border-t-gray-500'} shrink-0`}>
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                        {config?.title || stage}
                                        {stage === Stage.NOT_INTERESTED && (
                                            <button
                                                onClick={() => {
                                                    if (confirm('ΠΡΟΣΟΧΗ: Είστε σίγουροι; Αυτή η ενέργεια θα διαγράψει ΟΛΟΥΣ τους πελάτες σε αυτή τη λίστα οριστικά.')) {
                                                        onClearStage(stage);
                                                    }
                                                }}
                                                className="ml-2 p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                                                title="Διαγραφή Όλων"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </h3>
                                    <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs font-medium">
                                        {stageClients.length}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center text-xs text-gray-500">
                                    <span>Προσδοκώμενα:</span>
                                    <span className="font-semibold text-gray-700">€{columnTotals[stage].toLocaleString()}</span>
                                </div>
                            </div>

                            {/* Cards Container */}
                            <div
                                className={`p-2 flex-1 overflow-y-auto space-y-3 kanban-col custom-scrollbar min-h-[150px] transition-all duration-300
                    ${isDragging ? 'pb-40' : 'pb-2'} 
                `}
                            >
                                {stageClients.map((client) => {
                                    const overdue = isOverdue(client);
                                    const cleanPhone = sanitizePhone(client.phone);

                                    return (
                                        <div
                                            key={client.id}
                                            draggable
                                            onDragStart={(e) => onDragStart(e, client.id)}
                                            onDragEnd={onDragEnd}
                                            onClick={() => handleCardClick(client)}
                                            className={`bg-white p-3 rounded-lg shadow-sm border cursor-grab active:cursor-grabbing hover:shadow-md transition-all group relative
                            ${overdue ? 'border-red-300 ring-1 ring-red-100' : 'border-gray-200 hover:border-teal-300'}
                            ${draggedClientId === client.id ? 'opacity-40 rotate-2' : 'opacity-100'}
                        `}
                                        >
                                            {/* Overdue Badge */}
                                            {overdue && (
                                                <div className="absolute -top-2 -right-2 bg-red-100 text-red-600 p-1 rounded-full shadow-sm border border-red-200 z-10" title="Εκπρόθεσμη Ενέργεια">
                                                    <AlertCircle size={14} />
                                                </div>
                                            )}

                                            <div className="flex justify-between items-start mb-2">
                                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide truncate max-w-[150px] ${config?.badge || 'bg-gray-100 text-gray-700'}`}>
                                                    {client.procedureInterest}
                                                </span>
                                                <div className="relative z-20 flex items-center gap-1">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            if (confirm('Είστε σίγουροι ότι θέλετε να διαγράψετε αυτόν τον πελάτη;')) {
                                                                onDeleteClient(client.id);
                                                            }
                                                        }}
                                                        className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                                                        title="Διαγραφή Πελάτη"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                    <button
                                                        onClick={(e) => handleMenuToggle(e, client.id)}
                                                        className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wide transition-all border
                                        ${activeMenuId === client.id
                                                                ? 'bg-teal-600 text-white border-teal-600 shadow-md'
                                                                : 'bg-white text-gray-400 border-gray-100 hover:border-teal-300 hover:text-teal-600 shadow-sm'
                                                            }`}
                                                        title="Αλλαγή Σταδίου"
                                                    >
                                                        Σταδιο <ChevronDown size={12} />
                                                    </button>
                                                    {/* Quick Move Menu */}
                                                    {activeMenuId === client.id && (
                                                        <div className="absolute right-0 top-8 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-50 animate-fade-in overflow-hidden">
                                                            <div className="bg-gray-50 px-3 py-2 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                                                Μετακίνηση σε
                                                            </div>
                                                            {Object.values(Stage).map((s) => (
                                                                <button
                                                                    key={s}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        updateClientStage(client.id, s);
                                                                        setActiveMenuId(null);
                                                                    }}
                                                                    disabled={client.stage === s}
                                                                    className={`w-full text-left px-3 py-2.5 text-sm flex items-center gap-2 transition-colors
                                                    ${client.stage === s ? 'bg-gray-50 text-gray-400 cursor-default' : 'hover:bg-teal-50 text-gray-700 hover:text-teal-700'}
                                                `}
                                                                >
                                                                    <div className={`w-2 h-2 rounded-full ${STAGE_CONFIG[s].dot}`} />
                                                                    <span className="flex-1">{STAGE_CONFIG[s].title}</span>
                                                                    {client.stage === s && <Check size={14} className="ml-auto" />}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <h4 className="font-bold text-gray-800 mb-0.5 leading-tight">{client.name}</h4>
                                            {/* Dates Mini-Display */}
                                            <div className="flex items-center gap-2 mt-1 mb-2">
                                                {client.consultationDate && (
                                                    <div className={`flex items-center gap-1 text-[10px] ${overdue && new Date(client.consultationDate) < new Date() ? 'text-red-600 font-bold' : 'text-gray-400'}`}>
                                                        <Calendar size={10} /> {new Date(client.consultationDate).toLocaleDateString('el-GR', { day: '2-digit', month: '2-digit' })}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-50">
                                                <div className="font-bold text-gray-700 text-sm flex items-center gap-0.5">
                                                    <span className="text-xs font-normal text-gray-400">€</span>
                                                    {client.totalValue.toLocaleString()}
                                                </div>
                                                <div className="flex gap-1.5" onClick={e => e.stopPropagation()}>
                                                    {/* WhatsApp */}
                                                    <a
                                                        href={`https://wa.me/${cleanPhone}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-1.5 text-green-600 bg-green-50 hover:bg-green-100 rounded-md transition-colors"
                                                        title="WhatsApp"
                                                    >
                                                        <MessageCircle size={14} />
                                                    </a>
                                                    {/* Viber */}
                                                    <a
                                                        href={`viber://chat?number=${cleanPhone}`}
                                                        className="p-1.5 text-purple-600 bg-purple-50 hover:bg-purple-100 rounded-md transition-colors"
                                                        title="Viber"
                                                    >
                                                        <Phone size={14} />
                                                    </a>
                                                    {/* Email */}
                                                    <a
                                                        href={`mailto:${client.email}`}
                                                        className="p-1.5 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
                                                        title="Αποστολή Email"
                                                    >
                                                        <Mail size={14} />
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}

                                {/* Visual Drop Zone Indicator (Only when dragging) */}
                                {isDragging && isDragOver && (
                                    <div className="h-32 rounded-xl border-2 border-dashed border-teal-400 bg-teal-50/50 flex flex-col items-center justify-center text-teal-600 font-bold animate-pulse transition-all">
                                        <ArrowDown size={24} className="mb-2 animate-bounce" />
                                        Αφήστε εδώ
                                    </div>
                                )}

                                {/* Empty State / Drop Placeholder */}
                                {stageClients.length === 0 && !isDragOver && (
                                    <div className={`h-32 border-2 border-dashed rounded-lg flex items-center justify-center text-gray-400 text-xs transition-colors
                      ${isDragging ? 'border-teal-200 bg-teal-50/20' : 'border-gray-200 bg-gray-50/30'}
                  `}>
                                        <span>{isDragging ? 'Σύρετε εδώ' : 'Κενό Στάδιο'}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Details Modal */}
            {selectedClient && (
                <ClientDetailsModal
                    client={selectedClient}
                    isOpen={isDetailsModalOpen}
                    onClose={() => setIsDetailsModalOpen(false)}
                    onUpdateClient={(c) => {
                        onUpdateClient(c);
                        setSelectedClient(c);
                    }}
                    onSaveTransaction={onSaveTransaction}
                    onDeleteTransaction={onDeleteTransaction}
                />
            )}
        </div>
    );
};

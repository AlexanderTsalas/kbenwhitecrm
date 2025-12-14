import React, { useState, useEffect, useRef } from 'react';
import { Client, Stage, Transaction } from '../types';
import { Plus, Search, CreditCard, X, Trash2, Edit2, Save, Calendar, Download, FileText, FileDown, Printer, FileSpreadsheet, ChevronDown, Upload, Copy, AlertCircle, Merge, Clock, ArrowRight, CheckCircle2, AlertTriangle, Users, Wallet, Loader2 } from 'lucide-react';
import { ClientDetailsModal } from './ClientDetailsModal';

interface ClientListProps {
  clients: Client[];
  onOpenAddModal: () => void;
  onUpdateClient: (client: Client) => void;
  // Transaction Handlers
  onSaveTransaction: (transaction: Transaction) => Promise<void>;
  onDeleteTransaction: (transactionId: string) => Promise<void>;
  onBulkAddClients?: (clients: Partial<Client>[]) => Promise<void>;
  onDeleteClient: (clientId: string) => Promise<void>;
  onMergeClients?: (master: Client, sourceIds: string[]) => Promise<void>;
}

export const ClientList: React.FC<ClientListProps> = ({ clients, onOpenAddModal, onUpdateClient, onSaveTransaction, onDeleteTransaction, onBulkAddClients, onDeleteClient, onMergeClients }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Export Menu State
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);

  // File Input Ref for Import
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Inline Editing State
  const [editingCell, setEditingCell] = useState<{ clientId: string, field: keyof Client } | null>(null);
  const [editValue, setEditValue] = useState('');

  // Accounting/Details Modal State
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  // Duplicate Handling State
  const [potentialDuplicates, setPotentialDuplicates] = useState<Client[][]>([]);
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);

  // Merge UI Specific State
  const [selectedMergeGroup, setSelectedMergeGroup] = useState<Client[] | null>(null);
  const [selectedMasterId, setSelectedMasterId] = useState<string | null>(null);
  const [showMergeConfirmation, setShowMergeConfirmation] = useState(false);
  const [isMerging, setIsMerging] = useState(false);

  // Update selectedClient when props change (e.g. after a DB update)
  useEffect(() => {
    if (selectedClient) {
      const updated = clients.find(c => c.id === selectedClient.id);
      if (updated) setSelectedClient(updated);
    }
  }, [clients]);

  // Check Duplicates
  useEffect(() => {
    if (!clients.length) return;
    const groups: Record<string, Client[]> = {};
    clients.forEach(c => {
      // Key by phone or email if present
      if (c.phone && c.phone.trim().length > 5) {
        const key = `phone:${c.phone.replace(/\s/g, '')}`;
        if (!groups[key]) groups[key] = [];
        groups[key].push(c);
      }
      if (c.email && c.email.trim().length > 5) {
        const key = `email:${c.email.toLowerCase()}`;
        if (!groups[key]) groups[key] = [];
        groups[key].push(c);
      }
    });

    // Filter groups with > 1 client
    const duplicates = Object.values(groups).filter(g => g.length > 1);
    // Remove subsets/duplicates of groups (basic check)
    const uniqueGroups: Client[][] = [];
    const seenIds = new Set();

    duplicates.forEach(group => {
      // Create a unique key for the group based on sorted IDs
      const groupIds = group.map(c => c.id).sort().join(',');
      if (!seenIds.has(groupIds)) {
        seenIds.add(groupIds);
        uniqueGroups.push(group);
      }
    });

    setPotentialDuplicates(uniqueGroups);
  }, [clients]);

  // Filter Logic
  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.procedureInterest.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Helper for totals
  const getPaidAmount = (client: Client) => {
    return client.transactions?.reduce((sum, t) => sum + t.amount, 0) || 0;
  };

  // --- Handlers for Duplicate Merge ---
  const handleMergeSelection = (group: Client[]) => {
    setSelectedMergeGroup(group);
    // Default master is the one with the most transactions or oldest creation, 
    // simple heuristic: pick the first one with transactions, or just the first.
    const bestCandidate = group.reduce((prev, curr) => {
      return (prev.transactions?.length || 0) > (curr.transactions?.length || 0) ? prev : curr;
    });
    setSelectedMasterId(bestCandidate.id);
    setShowMergeConfirmation(false);
  };

  const executeMerge = async () => {
    if (!selectedMergeGroup || !selectedMasterId) {
      console.error("Missing selection info");
      return;
    }
    if (!onMergeClients) {
      alert("Η λειτουργία συγχώνευσης δεν είναι διαθέσιμη αυτή τη στιγμή.");
      return;
    }

    const master = selectedMergeGroup.find(c => c.id === selectedMasterId);
    const duplicates = selectedMergeGroup.filter(c => c.id !== selectedMasterId);

    if (!master) return;

    setIsMerging(true);
    try {
      // 1. Calculate New Totals locally
      const totalValueToAdd = duplicates.reduce((sum, c) => sum + (c.totalValue || 0), 0);
      const newTotalValue = (master.totalValue || 0) + totalValueToAdd;

      // 2. Prepare merged Medical Record
      let mergedMedicalRecord = master.medicalRecord ? { ...master.medicalRecord } : { history: '', allergies: '', medications: '', observations: '', treatmentPlan: '', postOpInstructions: '', notes: [] };
      const dateStr = new Date().toLocaleDateString('el-GR');

      duplicates.forEach(source => {
        if (source.medicalRecord) {
          const appendText = (current: string, incoming: string, label: string) => {
            if (!incoming) return current;
            return (current || '') + `\n\n--- Συγχώνευση από ${source.name} (${dateStr}) ---\n**${label}:**\n${incoming}`;
          };

          mergedMedicalRecord.history = appendText(mergedMedicalRecord.history || '', source.medicalRecord.history, 'Ιστορικό');
          mergedMedicalRecord.allergies = appendText(mergedMedicalRecord.allergies || '', source.medicalRecord.allergies, 'Αλλεργίες');
          mergedMedicalRecord.medications = appendText(mergedMedicalRecord.medications || '', source.medicalRecord.medications, 'Φάρμακα');
          mergedMedicalRecord.observations = appendText(mergedMedicalRecord.observations || '', source.medicalRecord.observations, 'Παρατηρήσεις');
          mergedMedicalRecord.treatmentPlan = appendText(mergedMedicalRecord.treatmentPlan || '', source.medicalRecord.treatmentPlan, 'Πλάνο');

          // Concatenate notes
          if (source.medicalRecord.notes && source.medicalRecord.notes.length > 0) {
            mergedMedicalRecord.notes = [
              ...(mergedMedicalRecord.notes || []),
              ...source.medicalRecord.notes.map(n => ({ ...n, content: `[Merged]: ${n.content}` }))
            ];
          }
        }
      });

      // 3. Construct Updated Master Object
      const updatedMaster = {
        ...master,
        totalValue: newTotalValue,
        medicalRecord: mergedMedicalRecord
      };

      // 4. Call efficient batch merge
      await onMergeClients(updatedMaster, duplicates.map(d => d.id));

      // 5. Cleanup
      setShowMergeConfirmation(false);
      setSelectedMergeGroup(null);
      setSelectedMasterId(null);

      if (potentialDuplicates.length <= 1) {
        setIsMergeModalOpen(false);
      }
    } catch (error) {
      console.error("Merge failed", error);
      alert("Η συγχώνευση απέτυχε. Παρακαλώ δοκιμάστε ξανά.");
    } finally {
      setIsMerging(false);
    }
  };

  // --- Handlers for Import ---
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onBulkAddClients) return;

    try {
      const text = await file.text();
      const rows = text.split('\n').map(row => row.trim()).filter(row => row.length > 0);
      const parsedClients: Partial<Client>[] = [];

      const parseLine = (line: string) => {
        const parts = [];
        let current = '';
        let inQuote = false;
        for (let i = 0; i < line.length; i++) {
          const c = line[i];
          if (c === '"') {
            if (inQuote && line[i + 1] === '"') {
              current += '"';
              i++;
            } else {
              inQuote = !inQuote;
            }
          } else if (c === ',' && !inQuote) {
            parts.push(current.trim());
            current = '';
          } else {
            current += c;
          }
        }
        parts.push(current.trim());
        return parts;
      };

      for (let i = 1; i < rows.length; i++) {
        const cols = parseLine(rows[i]);
        if (cols.length >= 3) {
          parsedClients.push({
            name: cols[0] || 'Unknown',
            phone: cols[1] || '',
            email: cols[2] || '',
            procedureInterest: cols[3] || 'Γενικό Ενδιαφέρον',
            totalValue: Number(cols[4]) || 0,
            notes: cols[5] || '',
            stage: Stage.NEW,
            transactions: []
          });
        }
      }

      if (parsedClients.length > 0) {
        await onBulkAddClients(parsedClients);
        alert(`Επιτυχής εισαγωγή ${parsedClients.length} πελατών.`);
      } else {
        alert('Δεν βρέθηκαν έγκυρα δεδομένα στο αρχείο CSV.');
      }
    } catch (error: any) {
      console.error('Import error:', error);
      alert(`Σφάλμα κατά την εισαγωγή του αρχείου: ${error.message || 'Unknown error'}`);
    }

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // --- Handlers for Inline Editing ---
  const startEditing = (client: Client, field: keyof Client, value: string) => {
    setEditingCell({ clientId: client.id, field });
    setEditValue(value);
  };

  const cancelEditing = () => {
    setEditingCell(null);
    setEditValue('');
  };

  const saveEditing = () => {
    if (!editingCell) return;

    const clientToUpdate = clients.find(c => c.id === editingCell.clientId);
    if (clientToUpdate) {
      const updatedClient = { ...clientToUpdate, [editingCell.field]: editValue };
      onUpdateClient(updatedClient);
    }
    setEditingCell(null);
    setEditValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      saveEditing();
    } else if (e.key === 'Escape') {
      cancelEditing();
    }
  };

  // --- Handlers for Accounting/Transactions ---
  const openDetailsModal = (client: Client) => {
    setSelectedClient(client);
    setIsDetailsModalOpen(true);
  };

  const handleExportListCSV = (subset: 'all' | 'filtered') => {
    const dataToExport = subset === 'all' ? clients : filteredClients;
    const BOM = "\uFEFF";
    let csvContent = "data:text/csv;charset=utf-8," + BOM;
    csvContent += "Ονοματεπώνυμο,Τηλέφωνο,Email,Ενδιαφέρον,Στάδιο,Ημ. Επίσκεψης,Συνολική Αξία,Εισπραχθέντα,Υπόλοιπο\n";
    dataToExport.forEach(c => {
      const paid = getPaidAmount(c);
      const balance = c.totalValue - paid;
      const escapeParams = (str: string | undefined | null) => {
        if (!str) return '';
        return str.toString().replace(/"/g, '""');
      };
      csvContent += `"${escapeParams(c.name)}","${escapeParams(c.phone)}","${escapeParams(c.email)}","${escapeParams(c.procedureInterest)}","${escapeParams(c.stage)}","${c.consultationDate || '-'}","${c.totalValue}","${paid}","${balance}"\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `clients_export_${subset}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  return (
    <div className="space-y-6">
      <input
        type="file"
        accept=".csv"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Αναζήτηση πελάτη, email, ή επέμβασης..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto flex-wrap justify-end pb-1">
          {potentialDuplicates.length > 0 && (
            <button
              onClick={() => setIsMergeModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-amber-50 border border-amber-200 text-amber-700 rounded-lg hover:bg-amber-100 animate-pulse whitespace-nowrap"
            >
              <AlertCircle size={18} />
              <span>{potentialDuplicates.length} Διπλότυπα</span>
            </button>
          )}

          {onBulkAddClients && (
            <button
              onClick={handleImportClick}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 whitespace-nowrap"
              title="Εισαγωγή από CSV (Όνομα, Τηλέφωνο, Email, Ενδιαφέρον, Αξία)"
            >
              <Upload size={18} />
              <span className="hidden sm:inline">Μαζική Εισαγωγή</span>
            </button>
          )}

          <div className="relative">
            <button
              onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 whitespace-nowrap"
            >
              <FileDown size={18} />
              <span>Εξαγωγή</span>
              <ChevronDown size={14} className={`transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {isExportMenuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setIsExportMenuOpen(false)}></div>
                <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1 animate-fade-in">
                  <button onClick={() => handleExportListCSV('all')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                    <FileSpreadsheet size={16} /> Όλοι οι Πελάτες
                  </button>
                  <button onClick={() => handleExportListCSV('filtered')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                    <FileSpreadsheet size={16} /> Φιλτραρισμένοι
                  </button>
                </div>
              </>
            )}
          </div>

          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 shadow-sm whitespace-nowrap"
          >
            <Plus size={18} />
            <span>Προσθήκη</span>
          </button>
        </div>
      </div>

      {/* Main Client Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[800px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Ονοματεπώνυμο</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Στοιχεία Επικ.</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Ενδιαφέρον</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Στάδιο</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Οικονομικά</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Ενέργειες</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredClients.map((client) => {
                const paid = getPaidAmount(client);
                const progress = client.totalValue > 0 ? (paid / client.totalValue) * 100 : 0;
                const isEditingName = editingCell?.clientId === client.id && editingCell.field === 'name';
                const isEditingPhone = editingCell?.clientId === client.id && editingCell.field === 'phone';
                const isEditingEmail = editingCell?.clientId === client.id && editingCell.field === 'email';

                return (
                  <tr key={client.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 align-top">
                      {isEditingName ? (
                        <input
                          type="text"
                          autoFocus
                          className="w-full px-2 py-1 text-sm border border-teal-500 rounded focus:outline-none shadow-sm"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={saveEditing}
                          onKeyDown={handleKeyDown}
                        />
                      ) : (
                        <div className="flex items-center justify-between group h-6">
                          <div className="font-medium text-gray-900 truncate pr-2">
                            {client.name}
                          </div>
                          <button
                            onClick={() => startEditing(client, 'name', client.name)}
                            className="p-1 text-gray-400 hover:text-teal-600 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-50 hover:bg-white rounded border border-transparent hover:border-gray-200"
                            title="Επεξεργασία Ονόματος"
                          >
                            <Edit2 size={12} />
                          </button>
                        </div>
                      )}
                      <div className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                        {client.consultationDate && (
                          <span className="flex items-center text-teal-600" title="Ημερομηνία Επίσκεψης">
                            <Calendar size={10} className="mr-0.5" />
                            {new Date(client.consultationDate).toLocaleDateString('el-GR')}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 align-top">
                      {/* Phone Edit */}
                      <div className="h-7 mb-1 flex items-center group">
                        {isEditingPhone ? (
                          <input
                            type="tel"
                            autoFocus
                            className="w-full px-2 py-1 text-sm border border-teal-500 rounded focus:outline-none shadow-sm"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onBlur={saveEditing}
                            onKeyDown={handleKeyDown}
                          />
                        ) : (
                          <div className="flex items-center justify-between w-full">
                            <div className="text-sm text-gray-600 truncate">{client.phone}</div>
                            <button
                              onClick={() => startEditing(client, 'phone', client.phone)}
                              className="p-1 text-gray-400 hover:text-teal-600 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-50 hover:bg-white rounded border border-transparent hover:border-gray-200 ml-2"
                              title="Επεξεργασία Τηλεφώνου"
                            >
                              <Edit2 size={10} />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Email Edit */}
                      <div className="h-7 flex items-center group">
                        {isEditingEmail ? (
                          <input
                            type="email"
                            autoFocus
                            className="w-full px-2 py-1 text-sm border border-teal-500 rounded focus:outline-none shadow-sm"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onBlur={saveEditing}
                            onKeyDown={handleKeyDown}
                          />
                        ) : (
                          <div className="flex items-center justify-between w-full">
                            <div className="text-sm text-gray-500 truncate max-w-[150px]">{client.email}</div>
                            <button
                              onClick={() => startEditing(client, 'email', client.email)}
                              className="p-1 text-gray-400 hover:text-teal-600 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-50 hover:bg-white rounded border border-transparent hover:border-gray-200 ml-2"
                              title="Επεξεργασία Email"
                            >
                              <Edit2 size={10} />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                        {client.procedureInterest}
                      </span>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border
                      ${client.stage === Stage.NEW ? 'bg-blue-50 text-blue-700 border-blue-100' : ''}
                      ${client.stage === Stage.APPOINTMENT ? 'bg-purple-50 text-purple-700 border-purple-100' : ''}
                      ${client.stage === Stage.IN_PROGRESS ? 'bg-amber-50 text-amber-700 border-amber-100' : ''}
                      ${client.stage === Stage.CLOSED ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : ''}
                      ${client.stage === Stage.NOT_INTERESTED ? 'bg-red-50 text-red-700 border-red-100' : ''}
                    `}>
                        <span className={`w-1.5 h-1.5 rounded-full 
                          ${client.stage === Stage.NEW ? 'bg-blue-500' : ''}
                          ${client.stage === Stage.APPOINTMENT ? 'bg-purple-500' : ''}
                          ${client.stage === Stage.IN_PROGRESS ? 'bg-amber-500' : ''}
                          ${client.stage === Stage.CLOSED ? 'bg-emerald-500' : ''}
                          ${client.stage === Stage.NOT_INTERESTED ? 'bg-red-500' : ''}
                      `}></span>
                        {client.stage}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right align-top">
                      <div className="text-sm font-medium text-gray-900">€{client.totalValue.toLocaleString()}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        Εισπράξεις: <span className="text-emerald-600 font-medium">€{paid.toLocaleString()}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                        <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${Math.min(progress, 100)}%` }}></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right align-top">
                      <button
                        onClick={() => openDetailsModal(client)}
                        className="text-teal-600 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 p-2 rounded-lg transition-colors"
                        title="Λογιστήριο & Συναλλαγές"
                      >
                        <CreditCard size={18} />
                      </button>
                      <button
                        onClick={() => { if (confirm('Διαγραφή πελάτη;')) onDeleteClient(client.id); }}
                        className="text-red-400 hover:text-red-600 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-colors ml-2"
                        title="Διαγραφή"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MERGE MODAL */}
      {isMergeModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden animate-fade-in flex flex-col max-h-[90vh] relative">
            <div className="bg-gradient-to-r from-amber-100 to-amber-50 p-6 border-b border-amber-200 flex justify-between items-center shrink-0">
              <div>
                <h2 className="text-xl font-bold text-amber-900 flex items-center gap-2">
                  <Merge size={24} className="text-amber-700" /> Συγχώνευση Διπλότυπων
                </h2>
                <p className="text-sm text-amber-700 mt-1">
                  {selectedMergeGroup
                    ? "Επιλέξτε τον κύριο φάκελο και επιβεβαιώστε τη μεταφορά δεδομένων."
                    : "Εντοπίστηκαν διπλές εγγραφές βάσει email ή τηλεφώνου."
                  }
                </p>
              </div>
              <button onClick={() => {
                setIsMergeModalOpen(false);
                setSelectedMergeGroup(null);
                setShowMergeConfirmation(false);
              }} className="p-2 bg-white/50 hover:bg-white rounded-full transition-colors">
                <X size={20} className="text-amber-900" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
              {!selectedMergeGroup ? (
                <div className="space-y-4">
                  {potentialDuplicates.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                      <CheckCircle2 size={48} className="mb-4 text-green-500 opacity-20" />
                      <p>Δεν βρέθηκαν διπλότυπα!</p>
                    </div>
                  ) : (
                    potentialDuplicates.map((group, idx) => (
                      <div key={idx} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-0.5 rounded-full">ΟΜΑΔΑ {idx + 1}</span>
                              <span className="text-sm text-gray-500">{group.length} εγγραφές</span>
                            </div>
                            <div className="mt-2 font-medium text-gray-800">{group[0].name}</div>
                          </div>
                          <button
                            onClick={() => handleMergeSelection(group)}
                            className="px-4 py-2 bg-amber-600 text-white text-sm font-semibold rounded-lg hover:bg-amber-700 shadow-sm flex items-center gap-2"
                          >
                            Επίλυση <ArrowRight size={16} />
                          </button>
                        </div>

                        <div className="space-y-2">
                          {group.map(c => (
                            <div key={c.id} className="flex items-center text-sm text-gray-600 bg-gray-50 p-2 rounded border border-gray-100">
                              <Users size={14} className="mr-2 text-gray-400" />
                              <span className="w-1/3 truncate font-medium">{c.name}</span>
                              <span className="w-1/3 truncate text-xs">{c.email}</span>
                              <span className="w-1/3 truncate text-xs text-right">{c.phone}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div className="flex flex-col h-full">
                  <button
                    onClick={() => { setSelectedMergeGroup(null); setSelectedMasterId(null); setShowMergeConfirmation(false); }}
                    className="mb-4 text-sm text-gray-500 hover:text-gray-800 flex items-center gap-1 self-start"
                  >
                    <ArrowRight className="rotate-180" size={14} /> Επιστροφή στη λίστα
                  </button>

                  <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-6 overflow-x-auto">
                    <table className="w-full text-left min-w-[600px]">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Επιλογή Κύριου</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Στοιχεία Πελάτη</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Συναλλαγές</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Αξία</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Ημ. Δημιουργίας</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {selectedMergeGroup.map(client => {
                          const isMaster = selectedMasterId === client.id;
                          const txCount = client.transactions?.length || 0;

                          return (
                            <tr
                              key={client.id}
                              className={`transition-colors cursor-pointer ${isMaster ? 'bg-teal-50/50' : 'hover:bg-gray-50'}`}
                              onClick={() => !isMerging && setSelectedMasterId(client.id)}
                            >
                              <td className="px-6 py-4">
                                <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all
                                                              ${isMaster ? 'border-teal-600 bg-teal-600' : 'border-gray-300 bg-white'}
                                                          `}>
                                  {isMaster && <div className="w-2 h-2 bg-white rounded-full" />}
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <div className={`font-bold ${isMaster ? 'text-teal-800' : 'text-gray-800'}`}>{client.name}</div>
                                <div className="text-xs text-gray-500">{client.email}</div>
                                <div className="text-xs text-gray-500">{client.phone}</div>
                                {isMaster ? (
                                  <span className="mt-2 inline-block text-[10px] font-bold bg-teal-100 text-teal-700 px-2 py-0.5 rounded uppercase">Κυριος Φακελος</span>
                                ) : (
                                  <span className="mt-2 inline-block text-[10px] font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded uppercase flex items-center w-fit gap-1">
                                    <Trash2 size={10} /> Προς Διαγραφη
                                  </span>
                                )}
                              </td>
                              <td className="px-6 py-4 text-right text-sm">
                                {txCount > 0 ? (
                                  <span className="font-semibold text-gray-700">{txCount}</span>
                                ) : <span className="text-gray-400">-</span>}
                              </td>
                              <td className="px-6 py-4 text-right text-sm font-medium">
                                €{client.totalValue.toLocaleString()}
                              </td>
                              <td className="px-6 py-4 text-xs text-gray-500">
                                {new Date(client.createdAt).toLocaleDateString()}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Preview Info */}
                  {selectedMasterId && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
                      <div className="bg-white p-4 rounded-lg border border-amber-100 shadow-sm">
                        <div className="text-xs text-gray-500 uppercase font-bold">Νεα Συνολικη Αξια</div>
                        <div className="text-xl font-bold text-gray-800 mt-1">
                          €{selectedMergeGroup.reduce((sum, c) => sum + (c.totalValue || 0), 0).toLocaleString()}
                        </div>
                        <div className="text-xs text-green-600 flex items-center gap-1 mt-1">
                          <Wallet size={12} /> Combined
                        </div>
                      </div>
                      <div className="bg-white p-4 rounded-lg border border-amber-100 shadow-sm">
                        <div className="text-xs text-gray-500 uppercase font-bold">Συναλλαγες</div>
                        <div className="text-xl font-bold text-gray-800 mt-1">
                          {selectedMergeGroup.reduce((sum, c) => sum + (c.transactions?.length || 0), 0)}
                        </div>
                        <div className="text-xs text-blue-600 flex items-center gap-1 mt-1">
                          <ArrowRight size={12} /> Θα μεταφερθούν στον κύριο
                        </div>
                      </div>
                      <div className="bg-white p-4 rounded-lg border border-amber-100 shadow-sm">
                        <div className="text-xs text-gray-500 uppercase font-bold">Ιατρικες Σημειωσεις</div>
                        <div className="text-sm font-medium text-gray-600 mt-2">
                          Θα προστεθούν ως "Συγχωνευμένα" στο ιστορικό του κύριου φακέλου.
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="h-24"></div>
                </div>
              )}
            </div>

            {/* FIXED FOOTER for ACTIONS */}
            {selectedMergeGroup && selectedMasterId && (
              <div className="p-6 bg-white border-t border-gray-200 z-10 shrink-0">
                {!showMergeConfirmation ? (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowMergeConfirmation(true)}
                      className="px-6 py-3 bg-amber-600 text-white font-bold rounded-lg hover:bg-amber-700 shadow-lg transition-transform hover:scale-105 flex items-center gap-2"
                    >
                      <Merge size={18} /> Προχωρήστε σε Συγχώνευση
                    </button>
                  </div>
                ) : (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between animate-fade-in gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-100 rounded-full text-red-600">
                        <AlertTriangle size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-red-800">Προσοχή! Η ενέργεια δεν αναιρείται.</h4>
                        <p className="text-sm text-red-700">
                          {selectedMergeGroup.length - 1} φάκελοι θα διαγραφούν οριστικά. Όλα τα δεδομένα θα μεταφερθούν στον
                          <strong> {selectedMergeGroup.find(c => c.id === selectedMasterId)?.name}</strong>.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-3 w-full sm:w-auto justify-end">
                      <button
                        type="button"
                        onClick={() => setShowMergeConfirmation(false)}
                        className="px-4 py-2 text-gray-600 hover:bg-white rounded-lg transition-colors font-medium"
                        disabled={isMerging}
                      >
                        Ακύρωση
                      </button>
                      <button
                        type="button"
                        onClick={executeMerge}
                        disabled={isMerging}
                        className="px-6 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 shadow-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        {isMerging ? (
                          <>
                            <Loader2 size={18} className="animate-spin" /> Συγχώνευση...
                          </>
                        ) : (
                          "Επιβεβαίωση"
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* REUSABLE CLIENT DETAILS MODAL */}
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
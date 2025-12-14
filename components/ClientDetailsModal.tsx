
import React, { useState } from 'react';
import { Client, Transaction, Stage } from '../types';
import { MedicalRecordEditor } from './MedicalRecordEditor';
import {
  X,
  Upload,
  Plus,
  CreditCard,
  FileText,
  Clock,
  Save,
  Edit2,
  Trash2,
  ChevronDown
} from 'lucide-react';

interface ClientDetailsModalProps {
  client: Client;
  isOpen: boolean;
  onClose: () => void;
  onUpdateClient: (client: Client) => void;
  onSaveTransaction: (transaction: Transaction) => Promise<void>;
  onDeleteTransaction: (transactionId: string) => Promise<void>;
  initialTab?: 'financial' | 'medical';
}

export const ClientDetailsModal: React.FC<ClientDetailsModalProps> = ({
  client: initialClient,
  isOpen,
  onClose,
  onUpdateClient,
  onSaveTransaction,
  onDeleteTransaction,
  initialTab = 'financial'
}) => {
  const [activeTab, setActiveTab] = useState<'financial' | 'medical'>(initialTab);
  const [client, setClient] = useState<Client>(initialClient);

  // Transaction State
  const [transactionForm, setTransactionForm] = useState<Partial<Transaction>>({
    amount: 0,
    description: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [editingTransactionId, setEditingTransactionId] = useState<string | null>(null);

  // Sync client state if prop updates
  React.useEffect(() => {
    setClient(initialClient);
  }, [initialClient]);

  // Handle initial tab prop changes if modal re-opens
  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  // Helper to get paid amount
  const getPaidAmount = (c: Client) => {
    return c.transactions?.reduce((sum, t) => sum + t.amount, 0) || 0;
  };

  const updateClientField = (field: keyof Client, value: any) => {
    const updatedClient = { ...client, [field]: value };
    setClient(updatedClient);
    onUpdateClient(updatedClient);
  };

  // Transaction Handlers
  const resetTransactionForm = () => {
    setTransactionForm({ amount: 0, description: '', date: new Date().toISOString().split('T')[0] });
    setEditingTransactionId(null);
  };

  const handleSaveTransactionInternal = async (e: React.FormEvent) => {
    e.preventDefault();
    const isNew = !editingTransactionId;
    const tempId = `temp-${Date.now()}`;

    const transactionData = {
      clientId: client.id,
      date: transactionForm.date || new Date().toISOString(),
      amount: Number(transactionForm.amount),
      description: transactionForm.description || '',
    };

    // 1. Optimistic Update (Local State)
    const localTransaction: Transaction = {
      ...transactionData,
      id: isNew ? tempId : editingTransactionId || ''
    };

    const updatedTransactions = isNew
      ? [...(client.transactions || []), localTransaction]
      : client.transactions?.map(t => t.id === editingTransactionId ? localTransaction : t);

    const updatedClient = { ...client, transactions: updatedTransactions };
    setClient(updatedClient);

    // 2. Server Save
    // Ensure ID is empty/null if it's a new transaction so App.tsx treats it as INSERT
    const serverTransaction: Transaction = {
      ...transactionData,
      id: isNew ? '' : editingTransactionId || ''
    };

    await onSaveTransaction(serverTransaction);
    resetTransactionForm();
  };

  const handleEditTransaction = (t: Transaction) => {
    setTransactionForm({
      amount: t.amount,
      description: t.description,
      date: t.date
    });
    setEditingTransactionId(t.id);
  };

  const handleDeleteTransactionInternal = async (id: string) => {
    if (confirm("Είστε σίγουροι ότι θέλετε να διαγράψετε αυτή τη συναλλαγή;")) {
      await onDeleteTransaction(id);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all duration-300">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl overflow-hidden animate-fade-in flex flex-col h-[95vh] sm:h-[90vh]">

        {/* Modal Header */}
        <div className="bg-gray-900 text-white p-4 sm:p-6 shrink-0 relative overflow-visible z-10">
          {/* Ambient Background */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

          <div className="flex justify-between items-start relative z-10">
            <div className="flex-1 min-w-0 pr-4">
              <div className="flex items-center gap-2 sm:gap-4 mb-2 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight truncate">{client.name}</h2>
                <div className="relative group">
                  <select
                    value={client.stage}
                    onChange={(e) => updateClientField('stage', e.target.value as Stage)}
                    className="appearance-none bg-gray-800 border border-gray-700 text-white text-xs font-semibold px-3 py-1 rounded-full cursor-pointer hover:bg-gray-700 focus:ring-2 focus:ring-teal-500 outline-none pr-8"
                  >
                    {Object.values(Stage).map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="text-gray-400 text-sm flex flex-wrap items-center gap-2 sm:gap-4">
                <span className="bg-gray-800 px-2 py-0.5 rounded text-xs text-gray-300 border border-gray-700 whitespace-nowrap">
                  {client.procedureInterest}
                </span>
                <div className="flex items-center gap-2 sm:gap-4 overflow-hidden">
                  <span className="flex items-center gap-1 truncate"><Upload size={12} /> {client.email}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-600 shrink-0"></span>
                  <span className="flex items-center gap-1 truncate"><Plus size={12} className="rotate-45" /> {client.phone}</span>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors shrink-0">
              <X size={20} />
            </button>
          </div>

          {/* Tabs Navigation */}
          <div className="flex gap-4 sm:gap-8 mt-6 sm:mt-8 border-b border-gray-700 relative z-10 translate-y-[1px] overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab('financial')}
              className={`pb-3 text-sm font-medium transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${activeTab === 'financial' ? 'border-teal-500 text-white' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-600'}`}
            >
              <CreditCard size={16} />
              Οικονομικά
            </button>
            <button
              onClick={() => setActiveTab('medical')}
              className={`pb-3 text-sm font-medium transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${activeTab === 'medical' ? 'border-teal-500 text-white' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-600'}`}
            >
              <FileText size={16} />
              Ιατρικός Φάκελος
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex flex-1 overflow-hidden bg-gray-50">

          {/* --- TAB: FINANCIAL --- */}
          {activeTab === 'financial' && (
            <div className="flex flex-col lg:flex-row w-full h-full overflow-y-auto lg:overflow-hidden">
              {/* Left Column: Stats & Edit Total */}
              <div className="w-full lg:w-1/3 border-b lg:border-b-0 lg:border-r border-gray-200 p-4 sm:p-6 lg:overflow-y-auto custom-scrollbar bg-white shrink-0">
                {/* Scheduling Section */}
                <div className="mb-6">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Clock size={12} /> Προγραμματισμός
                  </h3>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-4">
                    <div>
                      <label className="text-xs text-gray-500 font-medium flex items-center gap-1 mb-1.5">
                        Ημερομηνία Επίσκεψης
                      </label>
                      <input
                        type="date"
                        value={client.consultationDate || ''}
                        onChange={(e) => updateClientField('consultationDate', e.target.value)}
                        className="w-full text-sm font-medium text-gray-900 bg-white border border-gray-300 rounded-lg p-2 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 focus:outline-none transition-shadow"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 font-medium flex items-center gap-1 mb-1.5">
                        Follow-up (Υπενθύμιση)
                      </label>
                      <input
                        type="date"
                        value={client.followUpDate || ''}
                        onChange={(e) => updateClientField('followUpDate', e.target.value)}
                        className="w-full text-sm font-medium text-gray-900 bg-white border border-gray-300 rounded-lg p-2 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 focus:outline-none transition-shadow"
                      />
                    </div>
                  </div>
                </div>

                {/* Financials Section */}
                <div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <CreditCard size={12} /> Οικονομική Εικόνα
                  </h3>
                  <div className="space-y-4">
                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-blue-50 rounded-bl-full -mr-8 -mt-8 z-0"></div>
                      <div className="relative z-10">
                        <label className="text-xs text-gray-500 font-medium uppercase tracking-wide">Συνολική Αξία</label>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-gray-400 font-light text-2xl">€</span>
                          <input
                            type="number"
                            value={client.totalValue}
                            onChange={(e) => updateClientField('totalValue', Number(e.target.value))}
                            className="w-full text-3xl font-bold text-gray-900 bg-transparent border-b border-transparent hover:border-gray-200 focus:border-teal-500 focus:outline-none transition-colors"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100/50">
                        <label className="text-xs text-emerald-600 font-bold uppercase tracking-wider">Εισπραχθέντα</label>
                        <div className="text-xl font-bold text-emerald-700 mt-1">
                          €{getPaidAmount(client).toLocaleString()}
                        </div>
                      </div>

                      <div className="bg-amber-50 p-4 rounded-xl border border-amber-100/50">
                        <label className="text-xs text-amber-600 font-bold uppercase tracking-wider">Υπόλοιπο</label>
                        <div className="text-xl font-bold text-amber-700 mt-1">
                          €{(client.totalValue - getPaidAmount(client)).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Transactions */}
              <div className="w-full lg:w-2/3 p-4 sm:p-6 lg:overflow-y-auto flex flex-col bg-gray-50/50">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <FileText className="text-teal-600" size={20} />
                  Συναλλαγές & Πληρωμές
                </h3>

                {/* Add Transaction Form */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-6">
                  <form onSubmit={handleSaveTransactionInternal} className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Ημερομηνία</label>
                        <input
                          type="date"
                          required
                          className="w-full text-sm p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-50 focus:bg-white transition-colors"
                          value={transactionForm.date}
                          onChange={e => setTransactionForm({ ...transactionForm, date: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Ποσό (€)</label>
                        <input
                          type="number"
                          required
                          placeholder="0.00"
                          className="w-full text-sm p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-50 focus:bg-white transition-colors"
                          value={transactionForm.amount}
                          onChange={e => setTransactionForm({ ...transactionForm, amount: Number(e.target.value) })}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Περιγραφή</label>
                        <input
                          type="text"
                          required
                          placeholder="π.χ. Προκαταβολή"
                          className="w-full text-sm p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-50 focus:bg-white transition-colors"
                          value={transactionForm.description}
                          onChange={e => setTransactionForm({ ...transactionForm, description: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end pt-2 border-t border-gray-50">
                      {editingTransactionId && (
                        <button
                          type="button"
                          onClick={resetTransactionForm}
                          className="text-xs text-gray-500 mr-4 hover:text-gray-700 font-medium transition-colors"
                        >
                          Ακύρωση
                        </button>
                      )}
                      <button
                        type="submit"
                        className="bg-teal-600 text-white text-sm font-medium px-5 py-2 rounded-lg hover:bg-teal-700 flex items-center gap-2 transition-all shadow-sm hover:shadow"
                      >
                        {editingTransactionId ? <Save size={14} /> : <Plus size={14} />}
                        {editingTransactionId ? 'Ενημέρωση' : 'Προσθήκη'}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Transactions List */}
                <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col min-h-[200px]">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[500px]">
                      <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                          <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Ημερομηνία</th>
                          <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Περιγραφή</th>
                          <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Ποσό</th>
                          <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Ενέργειες</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {client.transactions && client.transactions.length > 0 ? (
                          client.transactions.map(t => (
                            <tr key={t.id} className="group hover:bg-teal-50/30 transition-colors">
                              <td className="px-5 py-3.5 text-sm text-gray-600 font-medium">
                                {new Date(t.date).toLocaleDateString('el-GR')}
                              </td>
                              <td className="px-5 py-3.5 text-sm font-medium text-gray-800">{t.description}</td>
                              <td className="px-5 py-3.5 text-sm font-bold text-teal-600 text-right">
                                +€{t.amount.toLocaleString()}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <div className="flex justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                  <button
                                    onClick={() => handleEditTransaction(t)}
                                    className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                    title="Επεξεργασία"
                                  >
                                    <Edit2 size={14} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteTransactionInternal(t.id)}
                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Διαγραφή"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={4} className="py-12 text-center text-gray-400 text-sm italic">
                              <div className="flex flex-col items-center gap-2">
                                <FileText size={24} className="opacity-20" />
                                <span>Δεν έχουν καταχωρηθεί συναλλαγές.</span>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --- TAB: MEDICAL --- */}
          {activeTab === 'medical' && (
            <MedicalRecordEditor
              client={client}
              onUpdateClient={(updated) => {
                setClient(updated);
                onUpdateClient(updated);
              }}
              showPageHeader={false}
            />
          )}

        </div>
      </div>
    </div>
  );
};

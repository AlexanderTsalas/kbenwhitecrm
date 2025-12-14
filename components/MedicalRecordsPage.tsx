import React, { useState } from 'react';
import { Client, Stage } from '../types';
import { ClientDetailsModal } from './ClientDetailsModal';
import { 
    Search, 
    User, 
    ClipboardList, 
    ChevronRight, 
    Calendar, 
    Activity,
    Stethoscope,
    AlertCircle
} from 'lucide-react';

interface MedicalRecordsPageProps {
  clients: Client[];
  onUpdateClient: (client: Client) => void;
}

export const MedicalRecordsPage: React.FC<MedicalRecordsPageProps> = ({ clients, onUpdateClient }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.procedureInterest.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-140px)] animate-fade-in flex flex-col">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <div>
           <p className="text-gray-500 text-sm">Επιλέξτε ασθενή για να ανοίξει ο ιατρικός φάκελος (Pop-up).</p>
        </div>
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Αναζήτηση με όνομα, email ή επέμβαση..." 
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-shadow"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Directory Grid/List */}
      <div className="flex-1 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
         {/* Table Header */}
         <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
             <div className="col-span-4">Ασθενης</div>
             <div className="col-span-3 hidden sm:block">Ενδιαφερον</div>
             <div className="col-span-2 hidden md:block">Τελ. Επισκεψη</div>
             <div className="col-span-2 hidden lg:block">Κατασταση</div>
             <div className="col-span-1 text-right"></div>
         </div>

         {/* Scrollable List */}
         <div className="flex-1 overflow-y-auto">
             {filteredClients.length > 0 ? (
                 filteredClients.map((client) => {
                     const hasAllergies = client.medicalRecord?.allergies && client.medicalRecord.allergies.length > 2;
                     
                     return (
                        <div 
                            key={client.id}
                            onClick={() => setSelectedClient(client)}
                            className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-gray-100 hover:bg-teal-50/30 cursor-pointer transition-colors group items-center"
                        >
                            {/* Patient Info */}
                            <div className="col-span-8 sm:col-span-4 flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center text-white font-bold shadow-sm shrink-0">
                                    {client.name.charAt(0)}
                                </div>
                                <div className="min-w-0">
                                    <h4 className="font-bold text-gray-800 truncate group-hover:text-teal-700 transition-colors">{client.name}</h4>
                                    <p className="text-xs text-gray-500 truncate">{client.email || client.phone}</p>
                                </div>
                                {hasAllergies && (
                                    <div className="ml-2 text-red-500" title="Υπάρχουν καταγεγραμμένες αλλεργίες">
                                        <AlertCircle size={16} />
                                    </div>
                                )}
                            </div>

                            {/* Procedure */}
                            <div className="col-span-3 hidden sm:flex items-center">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 text-gray-600 text-xs font-medium">
                                    <Stethoscope size={12} />
                                    {client.procedureInterest}
                                </span>
                            </div>

                            {/* Last Visit */}
                            <div className="col-span-2 hidden md:flex items-center text-sm text-gray-600">
                                {client.consultationDate ? (
                                    <div className="flex items-center gap-2">
                                        <Calendar size={14} className="text-gray-400" />
                                        {new Date(client.consultationDate).toLocaleDateString('el-GR')}
                                    </div>
                                ) : (
                                    <span className="text-gray-400 italic text-xs">-</span>
                                )}
                            </div>

                            {/* Status */}
                            <div className="col-span-2 hidden lg:flex items-center">
                                <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${
                                    client.stage === Stage.CLOSED ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                                    client.stage === Stage.IN_PROGRESS ? 'bg-amber-100 text-amber-700 border-amber-200' :
                                    'bg-gray-100 text-gray-600 border-gray-200'
                                }`}>
                                    {client.stage}
                                </span>
                            </div>

                            {/* Action Arrow */}
                            <div className="col-span-4 sm:col-span-1 flex justify-end">
                                <button className="p-2 rounded-full text-gray-300 group-hover:text-teal-600 group-hover:bg-white transition-all">
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        </div>
                     );
                 })
             ) : (
                 <div className="flex flex-col items-center justify-center h-full text-gray-400 p-8">
                     <Activity size={48} className="mb-4 opacity-20" />
                     <p className="text-lg font-medium">Δεν βρέθηκαν ασθενείς.</p>
                     <p className="text-sm">Δοκιμάστε διαφορετικά κριτήρια αναζήτησης.</p>
                 </div>
             )}
         </div>
      </div>

      {/* THE BIG POP UP MODAL */}
      {selectedClient && (
        <ClientDetailsModal 
           client={selectedClient}
           isOpen={true}
           initialTab="medical" // Open directly to Medical tab
           onClose={() => setSelectedClient(null)}
           onUpdateClient={(c) => {
               onUpdateClient(c);
               setSelectedClient(c);
           }}
           onSaveTransaction={async () => {}} // Not primary focus here, but required prop
           onDeleteTransaction={async () => {}}
        />
      )}
    </div>
  );
};
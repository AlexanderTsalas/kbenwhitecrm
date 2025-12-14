import React from 'react';
import { Client, Stage } from '../types';
import { StatsCard } from './StatsCard';
import { Users, Euro, Activity, TrendingUp, Calendar, Clock, ArrowRight } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area
} from 'recharts';

interface DashboardProps {
  clients: Client[];
  onViewCalendar: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ clients, onViewCalendar }) => {
  // --- existing calculations ---
  const totalRevenue = clients
    .filter(c => c.stage === Stage.CLOSED)
    .reduce((acc: number, curr: Client) => acc + Number(curr.totalValue || 0), 0);

  const potentialRevenue = clients
    .filter(c => c.stage === Stage.IN_PROGRESS || c.stage === Stage.NEW)
    .reduce((acc: number, curr: Client) => acc + Number(curr.totalValue || 0), 0);

  const totalClients = clients.length;
  const newLeads = clients.filter(c => c.stage === Stage.NEW).length;
  const conversionRate = totalClients > 0
    ? ((clients.filter(c => c.stage === Stage.CLOSED).length / totalClients) * 100).toFixed(1)
    : '0';

  // --- Chart Data: Pipeline ---
  const dataByStage = [
    { name: 'Νέος', value: clients.filter(c => c.stage === Stage.NEW).length },
    { name: 'Προχωράει', value: clients.filter(c => c.stage === Stage.IN_PROGRESS).length },
    { name: 'Έκλεισε', value: clients.filter(c => c.stage === Stage.CLOSED).length },
    { name: 'Απώλεια', value: clients.filter(c => c.stage === Stage.NOT_INTERESTED).length },
  ];

  const COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444'];

  // --- Chart Data: Overview ---
  const dataRevenue = [
    { name: 'Εισπραχθέντα', amount: totalRevenue },
    { name: 'Αναμενόμενα', amount: potentialRevenue },
  ];

  // --- New Calculation: Revenue by Procedure ---
  const revenueByProcedure = clients
    .filter(c => c.stage === Stage.CLOSED)
    .reduce((acc: Record<string, number>, curr: Client) => {
      const proc = curr.procedureInterest || 'Άλλο';
      const currentVal = acc[proc] || 0;
      acc[proc] = currentVal + Number(curr.totalValue || 0);
      return acc;
    }, {} as Record<string, number>);

  const dataRevenueByProcedure = Object.entries(revenueByProcedure)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => Number(b.value) - Number(a.value))
    .slice(0, 10); // Top 10

  // --- New Calculation: Monthly Cash Flow Trend ---
  const allTransactions = clients.flatMap(c => c.transactions || []);
  const revenueByMonth = allTransactions.reduce((acc, t) => {
    const date = new Date(t.date);
    // Sort key YYYY-MM
    const sortKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    // Display Label
    const label = date.toLocaleString('el-GR', { month: 'short', year: 'numeric' });

    if (!acc[sortKey]) acc[sortKey] = { date: sortKey, name: label, amount: 0 };
    acc[sortKey].amount += Number(t.amount);
    return acc;
  }, {} as Record<string, { date: string, name: string, amount: number }>);

  const dataRevenueTrend = (Object.values(revenueByMonth) as { date: string, name: string, amount: number }[])
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-12); // Last 12 months

  // --- Upcoming Reminders Logic ---
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const reminders = clients.flatMap(client => {
    const events = [];

    if (client.consultationDate) {
      const date = new Date(client.consultationDate);
      if (date >= today) {
        events.push({
          id: client.id + '_consultation',
          type: 'Επίσκεψη',
          date: client.consultationDate,
          clientName: client.name,
          procedure: client.procedureInterest,
          icon: Calendar,
          color: 'text-blue-600 bg-blue-50'
        });
      }
    }

    if (client.followUpDate) {
      const date = new Date(client.followUpDate);
      if (date >= today) {
        events.push({
          id: client.id + '_followup',
          type: 'Follow-up',
          date: client.followUpDate,
          clientName: client.name,
          procedure: client.procedureInterest,
          icon: Clock,
          color: 'text-amber-600 bg-amber-50'
        });
      }
    }
    return events;
  })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 6); // Show top 6

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Συνολικά Έσοδα"
          value={`€${totalRevenue.toLocaleString()}`}
          icon={Euro}
          color="text-emerald-600 bg-emerald-100"
          trend="+12% από τον προηγούμενο μήνα"
        />
        <StatsCard
          title="Ενεργοί Πελάτες"
          value={totalClients}
          icon={Users}
          color="text-blue-600 bg-blue-100"
        />
        <StatsCard
          title="Νέα Leads"
          value={newLeads}
          icon={Activity}
          color="text-purple-600 bg-purple-100"
        />
        <StatsCard
          title="Ποσοστό Μετατροπής"
          value={`${conversionRate}%`}
          icon={TrendingUp}
          color="text-orange-600 bg-orange-100"
        />
      </div>

      {/* Main Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Pipeline Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-96 flex flex-col">
          <h3 className="text-lg font-bold text-gray-800 mb-4 shrink-0">Κατανομή Πελατολογίου (Pipeline)</h3>
          <div className="flex-1 min-h-0 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dataByStage}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  label
                >
                  {dataByStage.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} Πελάτες`, 'Πλήθος']} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Financial Overview (Collected vs Expected) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-96 flex flex-col">
          <h3 className="text-lg font-bold text-gray-800 mb-4 shrink-0">Οικονομική Επισκόπηση</h3>
          <div className="flex-1 min-h-0 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dataRevenue}
                margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`€${value.toLocaleString()}`, 'Ποσό']} />
                <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={50}>
                  {
                    dataRevenue.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#f59e0b'} />
                    ))
                  }
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Reminders List */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-96 overflow-hidden flex flex-col">
          <div className="flex justify-between items-center mb-4 shrink-0">
            <h3 className="text-lg font-bold text-gray-800">Επόμενα Ραντεβού</h3>
            <span className="text-xs text-gray-400 font-medium">Επόμενες 30 ημέρες</span>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
            {reminders.length > 0 ? (
              reminders.map((event) => (
                <div key={event.id} className="flex items-start gap-3 p-3 rounded-lg border border-gray-50 hover:bg-gray-50 transition-colors">
                  <div className={`p-2 rounded-lg ${event.color} shrink-0`}>
                    <event.icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold text-gray-800 text-sm truncate">{event.clientName}</h4>
                      <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full whitespace-nowrap">
                        {new Date(event.date).toLocaleDateString('el-GR', { day: '2-digit', month: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5">{event.procedure}</p>
                    <div className="flex items-center gap-1 mt-1.5">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${event.type === 'Follow-up' ? 'border-amber-200 text-amber-700' : 'border-blue-200 text-blue-700'
                        }`}>
                        {event.type}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 text-center">
                <Calendar size={48} className="mb-2 opacity-20" />
                <p className="text-sm">Δεν υπάρχουν προγραμματισμένα ραντεβού.</p>
              </div>
            )}
          </div>
          {reminders.length > 0 && (
            <button
              onClick={onViewCalendar}
              className="w-full mt-4 text-xs font-medium text-teal-600 hover:text-teal-700 flex items-center justify-center gap-1 shrink-0"
            >
              Προβολή Όλων <ArrowRight size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Main Charts Row 2: Detailed Financials */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Cash Flow */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-96 flex flex-col">
          <h3 className="text-lg font-bold text-gray-800 mb-4 shrink-0">Μηνιαία Ροή Εσόδων (Cash Flow)</h3>
          <div className="flex-1 min-h-0 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={dataRevenueTrend}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <Tooltip formatter={(value: number) => [`€${value.toLocaleString()}`, 'Έσοδα']} />
                <Area type="monotone" dataKey="amount" stroke="#0d9488" fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue By Procedure */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-96 flex flex-col">
          <h3 className="text-lg font-bold text-gray-800 mb-4 shrink-0">Έσοδα ανά Κατηγορία Επέμβασης (Top 10)</h3>
          <div className="flex-1 min-h-0 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={dataRevenueByProcedure}
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value: number) => [`€${value.toLocaleString()}`, 'Έσοδα']} />
                <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20}>
                  {dataRevenueByProcedure.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#6366f1' : '#8b5cf6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
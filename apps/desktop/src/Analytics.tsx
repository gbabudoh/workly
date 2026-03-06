import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Target, 
  Clock, 
  Briefcase, 
  Download, 
  Calendar,
  Filter,
  ArrowUpRight,
  MoreVertical,
  Zap,
  CheckCircle2,
  X,
  FileText,
  FileSpreadsheet,
  ChevronDown
} from 'lucide-react';

const PRIORITY_DATA_SETS: Record<string, any[]> = {
  '24h': [
    { name: 'Urgent', value: 20, color: '#f87171' },
    { name: 'High', value: 30, color: '#fb923c' },
    { name: 'Medium', value: 40, color: '#3b82f6' },
    { name: 'Low', value: 10, color: '#94a3b8' },
  ],
  '7d': [
    { name: 'Urgent', value: 15, color: '#f87171' },
    { name: 'High', value: 25, color: '#fb923c' },
    { name: 'Medium', value: 45, color: '#3b82f6' },
    { name: 'Low', value: 15, color: '#94a3b8' },
  ],
  '30d': [
    { name: 'Urgent', value: 10, color: '#f87171' },
    { name: 'High', value: 20, color: '#fb923c' },
    { name: 'Medium', value: 50, color: '#3b82f6' },
    { name: 'Low', value: 20, color: '#94a3b8' },
  ]
};

const TREND_DATA_SETS: Record<string, any[]> = {
  '24h': [
    { day: '00:00', completed: 2, pending: 1 },
    { day: '04:00', completed: 1, pending: 0 },
    { day: '08:00', completed: 5, pending: 4 },
    { day: '12:00', completed: 12, pending: 8 },
    { day: '16:00', completed: 15, pending: 5 },
    { day: '20:00', completed: 8, pending: 2 },
  ],
  '7d': [
    { day: 'Mon', completed: 12, pending: 8 },
    { day: 'Tue', completed: 18, pending: 12 },
    { day: 'Wed', completed: 15, pending: 10 },
    { day: 'Thu', completed: 25, pending: 15 },
    { day: 'Fri', completed: 22, pending: 8 },
    { day: 'Sat', completed: 8, pending: 4 },
    { day: 'Sun', completed: 5, pending: 2 },
  ],
  '30d': [
    { day: 'W1', completed: 85, pending: 45 },
    { day: 'W2', completed: 120, pending: 60 },
    { day: 'W3', completed: 110, pending: 40 },
    { day: 'W4', completed: 135, pending: 55 },
  ]
};

const DEPT_PERFORMANCE_SETS: Record<string, any[]> = {
  '24h': [
    { name: 'Eng', tasks: 12, efficiency: 95, speed: 88 },
    { name: 'Design', tasks: 8, efficiency: 90, speed: 92 },
    { name: 'Mktg', tasks: 5, efficiency: 82, speed: 80 },
  ],
  '7d': [
    { name: 'Eng', tasks: 45, efficiency: 92, speed: 85 },
    { name: 'Design', tasks: 32, efficiency: 88, speed: 90 },
    { name: 'Mktg', tasks: 28, efficiency: 85, speed: 82 },
    { name: 'Ops', tasks: 22, efficiency: 95, speed: 75 },
    { name: 'Legal', tasks: 12, efficiency: 98, speed: 60 },
  ],
  '30d': [
    { name: 'Eng', tasks: 185, efficiency: 89, speed: 82 },
    { name: 'Design', tasks: 142, efficiency: 86, speed: 88 },
    { name: 'Mktg', tasks: 115, efficiency: 84, speed: 80 },
    { name: 'Ops', tasks: 88, efficiency: 92, speed: 72 },
  ]
};

const KPI_DATA_SETS: Record<string, typeof KPI_CARDS> = {
  '24h': [
    { title: 'Avg. Completion Rate', value: '98.1%', trend: '+2.4%', isPositive: true, icon: Target, color: 'text-workly-accent', bg: 'bg-workly-accent/10' },
    { title: 'Efficiency Score', value: '94/100', trend: '+1.1%', isPositive: true, icon: Activity, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { title: 'Avg. Turnaround', value: '0.8 days', trend: '+18%', isPositive: true, icon: Clock, color: 'text-blue-400', bg: 'bg-blue-400/10' }
  ],
  '7d': [
    { title: 'Avg. Completion Rate', value: '94.2%', trend: '+5.4%', isPositive: true, icon: Target, color: 'text-workly-accent', bg: 'bg-workly-accent/10' },
    { title: 'Efficiency Score', value: '88/100', trend: '-2.1%', isPositive: false, icon: Activity, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { title: 'Avg. Turnaround', value: '1.2 days', trend: '+12%', isPositive: true, icon: Clock, color: 'text-blue-400', bg: 'bg-blue-400/10' }
  ],
  '30d': [
    { title: 'Avg. Completion Rate', value: '91.5%', trend: '+8.2%', isPositive: true, icon: Target, color: 'text-workly-accent', bg: 'bg-workly-accent/10' },
    { title: 'Efficiency Score', value: '85/100', trend: '+4.5%', isPositive: true, icon: Activity, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { title: 'Avg. Turnaround', value: '1.5 days', trend: '-5%', isPositive: false, icon: Clock, color: 'text-blue-400', bg: 'bg-blue-400/10' }
  ]
};

const KPI_CARDS = [
  { 
    title: 'Avg. Completion Rate', 
    value: '94.2%', 
    trend: '+5.4%', 
    isPositive: true, 
    icon: Target,
    color: 'text-workly-accent',
    bg: 'bg-workly-accent/10'
  },
  { 
    title: 'Efficiency Score', 
    value: '88/100', 
    trend: '-2.1%', 
    isPositive: false, 
    icon: Activity,
    color: 'text-purple-400',
    bg: 'bg-purple-400/10'
  },
  { 
    title: 'Avg. Turnaround', 
    value: '1.2 days', 
    trend: '+12%', 
    isPositive: true, 
    icon: Clock,
    color: 'text-blue-400',
    bg: 'bg-blue-400/10'
  }
];

export default function Analytics() {
  const [timeRange, setTimeRange] = useState('7d');
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info'} | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [activeChartMenu, setActiveChartMenu] = useState<string | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleExport = (format: 'PDF' | 'Excel') => {
    setShowExportMenu(false);
    showToast(`Generating ${timeRange} ${format} report...`, 'info');
    
    setTimeout(() => {
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `workly_${timeRange}_report_${timestamp}.${format === 'PDF' ? 'pdf' : 'xlsx'}`;
      
      if (format === 'PDF') {
        const doc = new jsPDF();
        
        // Add PDF content
        doc.setFontSize(22);
        doc.text('Workly Analytics Report', 20, 20);
        
        doc.setFontSize(12);
        doc.setTextColor(100);
        doc.text(`Time Range: ${timeRange}`, 20, 30);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 37);
        
        doc.setDrawColor(200);
        doc.line(20, 45, 190, 45);
        
        doc.setFontSize(16);
        doc.setTextColor(0);
        doc.text('Key Performance Indicators (KPIs)', 20, 55);
        
        let yPos = 65;
        currentKpiData.forEach(k => {
          doc.setFontSize(12);
          doc.text(`${k.title}:`, 25, yPos);
          doc.text(`${k.value}`, 80, yPos);
          yPos += 10;
        });
        
        doc.line(20, yPos + 5, 190, yPos + 5);
        
        doc.setFontSize(14);
        doc.text('Data insights suggest a steady improvement in team efficiency.', 20, yPos + 20);
        
        doc.save(filename);
      } else {
        // Generating a standard CSV that Excel reads perfectly
        const headers = ['Metric', 'Value'];
        const rows = currentKpiData.map(k => [k.title, k.value]);
        const csvContent = [headers, ...rows].map(e => e.join(',')).join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename.replace('.xlsx', '.csv')); // Better for Excel than fake xlsx
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      }

      showToast(`${format} report downloaded!`, 'success');
    }, 2000);
  };

  const currentPriorityData = PRIORITY_DATA_SETS[timeRange] || PRIORITY_DATA_SETS['7d'];
  const currentTrendData = TREND_DATA_SETS[timeRange] || TREND_DATA_SETS['7d'];
  const currentDeptData = DEPT_PERFORMANCE_SETS[timeRange] || DEPT_PERFORMANCE_SETS['7d'];
  const currentKpiData = KPI_DATA_SETS[timeRange] || KPI_DATA_SETS['7d'];

  return (
    <div className="flex h-full flex-col gap-8 p-8 overflow-y-auto custom-scrollbar animate-fade-in">
      {/* Header & Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight mb-2">Workspace Insights</h2>
          <p className="text-sm text-gray-500 font-medium">Real-time performance analytics and productivity trends</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex p-1 bg-workly-surface/30 border border-gray-800 rounded-2xl backdrop-blur-xl">
            {['24h', '7d', '30d', '90d'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer ${
                  timeRange === range 
                    ? 'bg-workly-accent text-white shadow-lg' 
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
          <div className="relative">
            <button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-2 bg-workly-accent text-white font-bold text-sm px-6 py-3 rounded-2xl border border-white/5 hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-lg shadow-workly-accent/20"
            >
              <Download size={18} />
              Export Report
              <ChevronDown size={14} className={`ml-1 transition-transform ${showExportMenu ? 'rotate-180' : ''}`} />
            </button>
            {showExportMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowExportMenu(false)} />
                <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-[#0F1115] border border-gray-800 shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                  <button onClick={() => handleExport('PDF')} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer">
                    <FileText size={16} className="text-red-400" />
                    Export as PDF
                  </button>
                  <button onClick={() => handleExport('Excel')} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer">
                    <FileSpreadsheet size={16} className="text-green-400" />
                    Export as Excel (.xlsx)
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-3 gap-6">
        {currentKpiData.map((card, i) => (
          <div key={i} className="bg-workly-surface/30 border border-gray-800/50 rounded-[32px] p-8 shadow-xl backdrop-blur-xl relative overflow-hidden group">
            <div className={`absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity ${card.color}`}>
              <card.icon size={100} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className={`p-3 ${card.bg} rounded-2xl border border-white/5`}>
                  <card.icon className={card.color} size={24} />
                </div>
                <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold ${
                  card.isPositive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                }`}>
                  {card.isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {card.trend}
                </div>
              </div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-2">{card.title}</h3>
              <p className="text-3xl font-display font-bold text-white">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-2 gap-6">
        {/* Main Productivity Chart */}
        <div className="bg-workly-surface/30 border border-gray-800/50 rounded-[40px] p-8 shadow-2xl backdrop-blur-xl col-span-2">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-workly-accent/10 rounded-xl">
                <Zap size={20} className="text-workly-accent" />
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight">Productivity Trend</h3>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-workly-accent" />
                <span className="text-gray-400">Completed</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-700" />
                <span className="text-gray-400">Pending</span>
              </div>
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={currentTrendData}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff5722" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ff5722" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis 
                  dataKey="day" 
                  stroke="#94a3b8" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  dy={10}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  dx={-10}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0F1115', 
                    border: '1px solid #1f2937', 
                    borderRadius: '16px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }}
                  itemStyle={{ color: '#fff', fontSize: '12px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#ff5722" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorCompleted)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="pending" 
                  stroke="#4b5563" 
                  strokeWidth={2}
                  fill="transparent"
                  strokeDasharray="5 5"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="bg-workly-surface/30 border border-gray-800/50 rounded-[40px] p-8 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-white">Priority Distribution</h3>
            <button 
              onClick={() => showToast('Priority filters applied', 'info')}
              className="text-gray-500 hover:text-white transition-colors cursor-pointer"
            >
              <Filter size={18} />
            </button>
          </div>
          <div className="flex items-center h-[280px]">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={currentPriorityData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {currentPriorityData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-4">
              {currentPriorityData.map((item: any, i: number) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-gray-500 font-medium">{item.name}</span>
                  </div>
                  <span className="text-xs font-bold text-white">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dept Efficiency */}
        <div className="bg-workly-surface/30 border border-gray-800/50 rounded-[40px] p-8 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-white">Department Efficiency</h3>
            <div className="relative">
              <button 
                onClick={() => setActiveChartMenu(activeChartMenu === 'dept' ? null : 'dept')}
                className="text-gray-500 hover:text-white transition-colors cursor-pointer"
              >
                <MoreVertical size={18} />
              </button>
              {activeChartMenu === 'dept' && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setActiveChartMenu(null)} />
                  <div className="absolute right-0 top-full mt-2 w-48 rounded-2xl bg-[#0F1115] border border-gray-800 shadow-2xl p-1.5 z-20 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                    <button onClick={() => { showToast('Refreshing data...', 'info'); setActiveChartMenu(null); }} className="w-full text-left px-3 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer">Refresh Feed</button>
                    <button onClick={() => { handleExport('PDF'); setActiveChartMenu(null); }} className="w-full text-left px-3 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer">Download PDF</button>
                    <button onClick={() => { handleExport('Excel'); setActiveChartMenu(null); }} className="w-full text-left px-3 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer">Download Excel</button>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currentDeptData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={true} vertical={false} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  stroke="#94a3b8" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#0F1115', border: '1px solid #1f2937', borderRadius: '12px' }}
                />
                <Bar 
                  dataKey="efficiency" 
                  fill="#ff5722" 
                  radius={[0, 4, 4, 0]} 
                  barSize={12}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Insights Section */}
      <div className="bg-gradient-to-r from-workly-accent/20 via-purple-600/20 to-indigo-600/20 border border-white/10 rounded-[40px] p-8 flex items-center justify-between relative overflow-hidden group">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-workly-accent/10 blur-[100px] rounded-full -mr-20 -mt-20" />
        
        <div className="relative z-10 flex items-center gap-8">
          <div className="relative group/icon">
            <div className="absolute inset-0 bg-workly-accent blur-2xl opacity-20 group-hover/icon:opacity-40 transition-opacity" />
            <div className="p-5 bg-white/[0.03] border border-white/10 backdrop-blur-3xl rounded-[24px] shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-50" />
              <TrendingUp size={32} className="text-white relative z-10 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]" />
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full w-fit backdrop-blur-md">
              <Zap size={10} className="text-workly-accent" />
              <span className="text-[9px] font-bold text-white uppercase tracking-[0.2em]">Achievement Unlocked</span>
            </div>
            <h4 className="text-2xl font-display font-bold text-white leading-tight tracking-tight">Performance Milestone <span className="text-workly-accent underline decoration-workly-accent/30 underline-offset-4">Reached!</span></h4>
            <p className="text-sm text-gray-400 font-medium max-w-lg leading-relaxed">
              Your team has maintained an average efficiency score of <span className="text-white font-bold">88%</span> for 3 consecutive weeks. This is a <span className="text-green-400 font-bold">12% improvement</span> from last month.
            </p>
          </div>
        </div>

        <button 
          onClick={() => setShowDetailModal(true)}
          className="relative z-10 px-8 py-4 bg-white text-black font-bold rounded-[20px] hover:bg-workly-accent hover:text-white hover:scale-105 active:scale-95 transition-all duration-500 cursor-pointer shadow-2xl shadow-white/5 flex items-center gap-2 group/btn overflow-hidden"
        >
          <span className="relative z-10 text-sm">View Full Analysis</span>
          <ArrowUpRight size={18} className="relative z-10 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
        </button>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[200] animate-in fade-in slide-in-from-top-4 duration-300">
          <div className={`px-6 py-3 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-center gap-3 ${
            notification.type === 'success' 
              ? 'bg-green-500/10 border-green-500/20 text-green-400' 
              : 'bg-workly-accent/10 border-workly-accent/20 text-workly-accent'
          }`}>
            <CheckCircle2 size={18} />
            <span className="text-sm font-bold tracking-tight">{notification.message}</span>
          </div>
        </div>
      )}

      {/* Detail Deep-dive Modal */}
      {showDetailModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-8 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="fixed inset-0" onClick={() => setShowDetailModal(false)} />
          <div className="w-full max-w-4xl bg-[#0F1115] border border-gray-800 rounded-[40px] overflow-hidden shadow-2xl z-[151] animate-in zoom-in-95 duration-300 flex flex-col h-[80vh]">
            <div className="p-8 border-b border-gray-800/50 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-workly-accent/10 rounded-2xl">
                  <Activity className="text-workly-accent" size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white tracking-tight">Productivity Deep-dive</h3>
                  <p className="text-xs text-gray-500 font-medium tracking-wide uppercase">Performance Analysis • Last {timeRange}</p>
                </div>
              </div>
              <button 
                onClick={() => setShowDetailModal(false)}
                className="p-3 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-2xl transition-all cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
              <div className="grid grid-cols-2 gap-10">
                <div className="space-y-8">
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Efficiency Metrics</h4>
                  <div className="space-y-4">
                    {currentDeptData.map((dept, i) => (
                      <div key={i} className="p-6 bg-white/5 border border-gray-800 rounded-3xl group hover:border-workly-accent/30 transition-all">
                        <div className="flex justify-between items-center mb-4">
                          <span className="text-lg font-bold text-white">{dept.name} Team</span>
                          <span className="text-workly-accent font-mono font-bold">{dept.efficiency}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                          <div className="h-full bg-workly-accent rounded-full group-hover:bg-workly-accent shadow-[0_0_10px_rgba(255,87,34,0.3)] transition-all duration-1000" style={{ width: `${dept.efficiency}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-8">
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Growth Forecast</h4>
                  <div className="p-8 bg-workly-accent/5 border border-workly-accent/20 rounded-[40px] relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-10 opacity-10">
                      <TrendingUp size={120} className="text-workly-accent" />
                    </div>
                    <div className="relative z-10">
                      <p className="text-sm text-gray-400 leading-relaxed mb-6">Based on current task throughput, your team is on track to deliver <span className="text-white font-bold">142 tickets</span> by end of quarter, exceeding target by <span className="text-green-400 font-bold">12%</span>.</p>
                      <button className="w-full py-4 bg-workly-accent text-white rounded-2xl font-bold text-sm shadow-xl shadow-workly-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer">
                        Download Strategic AI Audit
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

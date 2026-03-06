import React, { useState, useRef } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  MessageSquare, 
  Paperclip, 
  History, 
  User, 
  MoreVertical, 
  ChevronRight,
  Search,
  Filter,
  AlertCircle,
  FileText,
  Send,
  CornerUpRight,
  UserPlus,
  Eye
} from 'lucide-react';

interface ApprovalRequest {
  id: string;
  title: string;
  category: 'Budget' | 'Design' | 'Technical' | 'Legal';
  requester: {
    name: string;
    avatar: string;
    initials: string;
    role: string;
  };
  status: 'pending' | 'approved' | 'rejected' | 'changes_requested';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
  dueDate: string;
  description: string;
  attachments: { name: string; size: string; type: string }[];
  history: {
    id: string;
    user: string;
    action: string;
    timestamp: string;
    comment?: string;
  }[];
}

const MOCK_APPROVALS: ApprovalRequest[] = [
  {
    id: 'APP-001',
    title: 'Q2 Marketing Budget Allocation',
    category: 'Budget',
    requester: {
      name: 'Sarah Chen',
      avatar: '',
      initials: 'SC',
      role: 'Marketing Lead'
    },
    status: 'pending',
    priority: 'high',
    createdAt: '2 hours ago',
    dueDate: 'Mar 10, 2026',
    description: 'Requesting approval for the Q2 digital marketing campaign. The budget covers ad spend across Social, Search, and Display networks focusing on the new Product UI launch.',
    attachments: [
      { name: 'marketing_plan_q2.pdf', size: '2.4 MB', type: 'PDF' },
      { name: 'budget_breakdown.xlsx', size: '1.1 MB', type: 'XLSX' }
    ],
    history: [
      { id: 'h1', user: 'Sarah Chen', action: 'Submitted request', timestamp: '2 hours ago' }
    ]
  },
  {
    id: 'APP-002',
    title: 'New Design System Specification',
    category: 'Design',
    requester: {
      name: 'Marcus Palm',
      avatar: '',
      initials: 'MP',
      role: 'Senior Designer'
    },
    status: 'changes_requested',
    priority: 'urgent',
    createdAt: 'Yesterday',
    dueDate: 'Mar 8, 2026',
    description: 'Final review for the version 2.0 design system tokens and glassmorphic component library.',
    attachments: [
      { name: 'tokens_v2_spec.pdf', size: '5.8 MB', type: 'PDF' }
    ],
    history: [
      { id: 'h1', user: 'Marcus Palm', action: 'Submitted request', timestamp: 'Yesterday' },
      { id: 'h2', user: 'Jason Wright', action: 'Requested changes', timestamp: '4 hours ago', comment: 'Please check the contrast ratios on the primary button tokens.' }
    ]
  },
  {
    id: 'APP-003',
    title: 'AWS Infrastructure Upgrade',
    category: 'Technical',
    requester: {
      name: 'Alex Rivera',
      avatar: '',
      initials: 'AR',
      role: 'DevOps Engineer'
    },
    status: 'approved',
    priority: 'medium',
    createdAt: '2 days ago',
    dueDate: 'Mar 12, 2026',
    description: 'Scaling up the production RDS instances and implementing global multi-region replication.',
    attachments: [
      { name: 'infra_upgrade_plan.docx', size: '450 KB', type: 'DOCX' }
    ],
    history: [
      { id: 'h1', user: 'Alex Rivera', action: 'Submitted request', timestamp: '2 days ago' },
      { id: 'h2', user: 'Jason Wright', action: 'Approved', timestamp: 'Yesterday' }
    ]
  }
];

export default function Approvals() {
  const [requests, setRequests] = useState<ApprovalRequest[]>(MOCK_APPROVALS);
  const [selectedId, setSelectedId] = useState<string>(MOCK_APPROVALS[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [showChangesModal, setShowChangesModal] = useState(false);
  const [showDetailMenu, setShowDetailMenu] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [reassigningId, setReassigningId] = useState<string | null>(null);
  const [changeComment, setChangeComment] = useState('');
  const [newComment, setNewComment] = useState('');
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info'} | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'priority'>('newest');

  const selectedRequest = requests.find(r => r.id === selectedId) || requests[0];

  const TEAM_MEMBERS = [
    { name: 'Marcus Palm', initials: 'MP', role: 'Senior Designer', color: 'bg-blue-500' },
    { name: 'Alex Rivera', initials: 'AR', role: 'DevOps Engineer', color: 'bg-workly-green' },
    { name: 'Sarah Chen', initials: 'SC', role: 'Marketing Lead', color: 'bg-workly-accent' },
    { name: 'Jason Wright', initials: 'JW', role: 'Product Manager', color: 'bg-orange-500' }
  ];

  const handleReassign = (member: typeof TEAM_MEMBERS[0]) => {
    const rId = reassigningId || selectedId;
    const newHistoryItem = {
      id: `r${Date.now()}`,
      user: 'Jason Wright',
      action: `Reassigned to ${member.name}`,
      timestamp: 'Just now'
    };

    setRequests(prev => prev.map(r => 
      r.id === rId 
        ? { ...r, history: [newHistoryItem, ...r.history] }
        : r
    ));
    
    setShowReassignModal(false);
    setReassigningId(null);
    showToast(`Request reassigned to ${member.name}`, 'info');
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`workly://approvals/${selectedRequest.id}`);
    showToast('Internal link copied to clipboard', 'info');
    setShowDetailMenu(false);
  };

  const handleFlag = () => {
    handleAction('pending', 'FLAGGED: This request has been flagged for security review.');
    setShowDetailMenu(false);
  };

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAction = (status: ApprovalRequest['status'], comment?: string) => {
    const actionMap = {
      approved: 'Approved request',
      rejected: 'Rejected request',
      changes_requested: 'Requested changes'
    };

    const actionLabel = actionMap[status as keyof typeof actionMap] || 'Updated status';
    
    const newHistoryItem = {
      id: `h${Date.now()}`,
      user: 'Jason Wright', 
      action: actionLabel,
      timestamp: 'Just now',
      comment
    };

    setRequests(prev => prev.map(r => 
      r.id === selectedId 
        ? { ...r, status, history: [newHistoryItem, ...r.history] }
        : r
    ));

    if (status === 'changes_requested') {
      setShowChangesModal(false);
      setChangeComment('');
    }

    showToast(`Request ${actionLabel.toLowerCase()} successfully`);
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;

    const newHistoryItem = {
      id: `c${Date.now()}`,
      user: 'Jason Wright',
      action: 'Added a comment',
      timestamp: 'Just now',
      comment: newComment
    };

    setRequests(prev => prev.map(r => 
      r.id === selectedId 
        ? { ...r, history: [newHistoryItem, ...r.history] }
        : r
    ));
    setNewComment('');
    showToast('Comment added to activity log', 'info');
  };

  const handleHistoryClick = () => {
    const activityLog = document.getElementById('activity-log-section');
    activityLog?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDownloadAll = () => {
    alert(`Downloading ${selectedRequest.attachments.length} files for ${selectedRequest.id}...`);
  };

  const sortedRequests = [...requests].sort((a, b) => {
    if (sortBy === 'newest') return b.createdAt.includes('hour') || b.createdAt.includes('Just') ? -1 : 1;
    if (sortBy === 'oldest') return a.createdAt.includes('hour') || a.createdAt.includes('Just') ? 1 : -1;
    if (sortBy === 'priority') {
      const pMap = { urgent: 0, high: 1, medium: 2, low: 3 };
      return pMap[a.priority] - pMap[b.priority];
    }
    return 0;
  });

  const filteredRequests = sortedRequests.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         r.requester.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === 'all' || 
                         (activeFilter === 'pending' && (r.status === 'pending' || r.status === 'changes_requested')) ||
                         (activeFilter === 'completed' && (r.status === 'approved' || r.status === 'rejected'));
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'approved': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'rejected': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'changes_requested': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-500';
      case 'high': return 'text-orange-400';
      case 'medium': return 'text-blue-400';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="flex h-full animate-fade-in gap-6 overflow-hidden p-8">
      {/* Sidebar List */}
      <div className="w-[400px] flex flex-col gap-6 h-full">
        {/* Header & Search */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold text-white tracking-tight">Approvals</h2>
            <div className="relative">
              <button 
                onClick={() => setShowFilterMenu(!showFilterMenu)}
                className={`p-2 rounded-xl transition-all cursor-pointer ${showFilterMenu ? 'bg-workly-accent text-white shadow-lg shadow-workly-accent/20' : 'bg-white/5 hover:bg-white/10 text-gray-400'}`}
              >
                <Filter size={18} />
              </button>
              
              {showFilterMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowFilterMenu(false)} />
                  <div className="absolute right-0 top-full mt-2 w-48 rounded-2xl bg-[#0F1115] border border-gray-800 shadow-2xl p-2 z-20 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                    <p className="px-3 py-1 text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-1">Sort By</p>
                    <button onClick={() => { setSortBy('newest'); setShowFilterMenu(false); }} className={`w-full text-left px-3 py-2 text-xs rounded-xl transition-colors ${sortBy === 'newest' ? 'bg-workly-accent/10 text-workly-accent' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>Newest First</button>
                    <button onClick={() => { setSortBy('oldest'); setShowFilterMenu(false); }} className={`w-full text-left px-3 py-2 text-xs rounded-xl transition-colors ${sortBy === 'oldest' ? 'bg-workly-accent/10 text-workly-accent' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>Oldest First</button>
                    <button onClick={() => { setSortBy('priority'); setShowFilterMenu(false); }} className={`w-full text-left px-3 py-2 text-xs rounded-xl transition-colors ${sortBy === 'priority' ? 'bg-workly-accent/10 text-workly-accent' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>Urgency</button>
                  </div>
                </>
              )}
            </div>
          </div>
          
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-workly-accent transition-colors" size={18} />
            <input 
              type="text"
              placeholder="Search requests..."
              className="w-full bg-workly-surface/50 border border-gray-800/80 rounded-2xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-workly-accent/30 focus:border-workly-accent/50 transition-all placeholder-gray-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex gap-2 bg-workly-surface/30 p-1 rounded-2xl border border-gray-800/50">
            {(['all', 'pending', 'completed'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`flex-1 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer ${
                  activeFilter === filter 
                    ? 'bg-workly-accent text-white shadow-lg shadow-workly-accent/20' 
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {filter}
                {activeFilter === filter && (
                  <span className="ml-1.5 px-1.5 py-0.5 bg-white/20 rounded-md text-[8px]">{
                    filter === 'all' ? requests.length :
                    filter === 'pending' ? requests.filter(r => r.status === 'pending' || r.status === 'changes_requested').length :
                    requests.filter(r => r.status === 'approved' || r.status === 'rejected').length
                  }</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Request Cards Scroll Area */}
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
          {filteredRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-center p-6 bg-white/5 rounded-3xl border border-dashed border-gray-800">
              <Search size={24} className="text-gray-700 mb-2" />
              <p className="text-xs text-gray-500 font-medium">No requests match your filters</p>
            </div>
          ) : filteredRequests.map((req) => (
            <button
              key={req.id}
              onClick={() => setSelectedId(req.id)}
              className={`w-full text-left p-4 rounded-[24px] border transition-all duration-300 group cursor-pointer ${
                selectedId === req.id 
                  ? 'bg-workly-accent/10 border-workly-accent/40 shadow-xl shadow-workly-accent/5' 
                  : 'bg-workly-surface/20 border-gray-800/50 hover:bg-workly-surface/40 hover:border-gray-700'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md border ${getStatusColor(req.status)}`}>
                  {req.status.replace('_', ' ')}
                </span>
                <span className="text-[10px] text-gray-600 font-medium">{req.createdAt}</span>
              </div>
              
              <h4 className={`font-bold mb-3 line-clamp-2 transition-colors ${selectedId === req.id ? 'text-white' : 'text-gray-200 group-hover:text-white'}`}>
                {req.title}
              </h4>

              <div className="flex items-center justify-between mt-auto">
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-lg ${req.requester.name === 'Sarah Chen' ? 'bg-workly-accent' : 'bg-workly-green'} flex items-center justify-center text-[10px] font-bold text-white`}>
                    {req.requester.initials}
                  </div>
                  <span className="text-xs text-gray-500 font-medium">{req.requester.name}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className={`text-[10px] font-bold uppercase transition-colors ${getPriorityColor(req.priority)}`}>
                    {req.priority}
                  </span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2 pt-3 border-t border-gray-800/30 mt-3 opacity-0 group-hover:opacity-100 transition-all transform translate-y-1 group-hover:translate-y-0">
                <button 
                  onClick={(e) => { e.stopPropagation(); setSelectedId(req.id); }}
                  className="flex-1 py-2 bg-workly-accent/10 hover:bg-workly-accent text-workly-accent hover:text-white rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5"
                >
                  <Eye size={12} />
                  Review
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); setReassigningId(req.id); setShowReassignModal(true); }}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-gray-500 hover:text-white rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5"
                >
                  <UserPlus size={12} />
                  Reassign
                </button>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Detail View */}
      <div className="flex-1 bg-workly-surface/20 rounded-[32px] border border-gray-800/50 flex flex-col overflow-hidden shadow-2xl backdrop-blur-xl relative">
        
        {/* Toast Notification */}
        {notification && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[110] animate-in slide-in-from-top-4 duration-300">
            <div className={`px-6 py-3 rounded-2xl shadow-2xl border backdrop-blur-xl flex items-center gap-3 ${
              notification.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-blue-500/10 border-blue-500/20 text-blue-400'
            }`}>
              {notification.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              <span className="text-sm font-bold">{notification.message}</span>
            </div>
          </div>
        )}

        {/* Reassign Modal */}
      {showReassignModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-8 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="fixed inset-0" onClick={() => setShowReassignModal(false)} />
          <div className="w-full max-w-sm bg-[#0F1115] border border-gray-800 rounded-[32px] overflow-hidden shadow-2xl z-[121] animate-in zoom-in-95 duration-300 p-8">
            <h3 className="text-xl font-bold text-white mb-2">Reassign Request</h3>
            <p className="text-xs text-gray-500 uppercase tracking-widest font-bold mb-6">Select a new reviewer</p>
            
            <div className="space-y-2 mb-8">
              {TEAM_MEMBERS.filter(m => m.name !== 'Jason Wright').map((member) => (
                <button 
                  key={member.name}
                  onClick={() => handleReassign(member)}
                  className="w-full flex items-center gap-4 p-4 hover:bg-white/5 rounded-2xl transition-all group cursor-pointer border border-transparent hover:border-white/5"
                >
                  <div className={`w-10 h-10 rounded-xl ${member.color} flex items-center justify-center text-xs font-bold text-white shadow-lg`}>
                    {member.initials}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-white group-hover:text-workly-accent transition-colors">{member.name}</p>
                    <p className="text-xs text-gray-500">{member.role}</p>
                  </div>
                </button>
              ))}
            </div>

            <button 
              onClick={() => setShowReassignModal(false)}
              className="w-full py-3.5 bg-white/5 text-white border border-white/10 rounded-2xl font-bold text-sm hover:bg-white/10 transition-all cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Changes Modal */}
      {showChangesModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="fixed inset-0" onClick={() => setShowChangesModal(false)} />
          <div className="w-full max-w-lg bg-[#0F1115] border border-gray-800 rounded-[32px] overflow-hidden shadow-2xl z-[101] animate-in zoom-in-95 duration-300 p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20">
                <CornerUpRight className="text-blue-400" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Request Changes</h3>
                <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">{selectedRequest.id}</p>
              </div>
            </div>

            <p className="text-sm text-gray-400 mb-4 leading-relaxed">
              Describe the adjustments needed for this request. Sarah Chen will be notified to review and update the submission.
            </p>

            <textarea 
              autoFocus
              className="w-full h-32 bg-white/5 border border-gray-800 rounded-2xl p-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all resize-none mb-6 placeholder-gray-600"
              placeholder="E.g., Please clarify the ad spend allocation for Q2..."
              value={changeComment}
              onChange={(e) => setChangeComment(e.target.value)}
            />

            <div className="flex gap-3">
              <button 
                onClick={() => setShowChangesModal(false)}
                className="flex-1 py-3.5 bg-white/5 text-white border border-white/10 rounded-2xl font-bold text-sm hover:bg-white/10 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button 
                disabled={!changeComment.trim()}
                onClick={() => handleAction('changes_requested', changeComment)}
                className="flex-[2] py-3.5 bg-blue-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-blue-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Modal */}
        {/* Detail Header */}
        <div className="p-8 border-b border-gray-800/50 flex flex-col gap-6 bg-white/5">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-6">
              <div className="flex -space-x-3">
                {TEAM_MEMBERS.map((m, i) => (
                  <button 
                    key={i}
                    onClick={() => { setReassigningId(selectedId); setShowReassignModal(true); }}
                    className={`w-10 h-10 rounded-full border-2 border-[#0F1115] ${m.color} flex items-center justify-center text-[10px] font-bold text-white shadow-xl hover:-translate-y-1 transition-transform cursor-pointer`}
                  >
                    {m.initials}
                  </button>
                ))}
                <div className="w-10 h-10 rounded-full border-2 border-[#0F1115] bg-gray-800 flex items-center justify-center text-[10px] font-bold text-gray-500 shadow-xl">
                  +2
                </div>
              </div>
              <div className="h-10 w-px bg-gray-800/50 mx-2" />
              <div className="flex items-center gap-2 px-3 py-1.5 bg-workly-accent/10 rounded-xl border border-workly-accent/20">
                <div className="w-2 h-2 rounded-full bg-workly-accent animate-pulse" />
                <span className="text-[10px] font-bold text-workly-accent uppercase tracking-widest">3 Viewing Now</span>
              </div>
            </div>

            <div className="flex items-center gap-2 relative">
              <button 
                onClick={handleHistoryClick}
                className="p-2.5 text-gray-500 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
              >
                <History size={20} />
              </button>
              <button 
                onClick={() => setShowDetailMenu(!showDetailMenu)}
                className={`p-2.5 rounded-xl transition-all cursor-pointer ${showDetailMenu ? 'bg-workly-accent/10 text-workly-accent' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
              >
                <MoreVertical size={20} />
              </button>

              {showDetailMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowDetailMenu(false)} />
                  <div className="absolute right-0 top-full mt-2 w-48 rounded-2xl bg-[#0F1115] border border-gray-800 shadow-2xl p-1.5 z-20 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                    <button 
                      onClick={handleHistoryClick}
                      className="w-full flex items-center gap-3 px-3 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
                    >
                      <History size={14} /> View Full Logs
                    </button>
                    <button 
                      onClick={handleShare}
                      className="w-full flex items-center gap-3 px-3 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
                    >
                      <Send size={14} /> Share Request
                    </button>
                    <div className="h-px bg-gray-800/50 my-1" />
                    <button 
                      onClick={handleFlag}
                      className="w-full flex items-center gap-3 px-3 py-2 text-xs text-red-500/80 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all cursor-pointer"
                    >
                      <AlertCircle size={14} /> Flag Security
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-3xl ${getStatusColor(selectedRequest.status).split(' ')[0]} border border-gray-800/50 shadow-xl`}>
                <Clock className={getStatusColor(selectedRequest.status).split(' ')[1]} size={24} />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-xl font-bold text-white">{selectedRequest.title}</h3>
                  <span className="px-2 py-0.5 bg-gray-800 text-gray-400 text-[10px] font-bold rounded-lg border border-white/5 tracking-wider uppercase">
                    {selectedRequest.id}
                  </span>
                </div>
                <p className="text-sm text-gray-500 font-medium flex items-center gap-2">
                  <span>{selectedRequest.category}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-700" />
                  <span>Expires {selectedRequest.dueDate}</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Detail Content Scroll Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="space-y-10">
            {/* Description Section */}
            <div>
              <h5 className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500 mb-4">Description</h5>
              <div className="p-6 bg-white/5 rounded-3xl border border-white/5 leading-relaxed text-gray-300 text-sm">
                {selectedRequest.description}
              </div>
            </div>

            {/* Requester & Grid */}
            <div className="grid grid-cols-2 gap-8">
              <div>
                <h5 className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500 mb-4">Submitted By</h5>
                <div className="flex items-center gap-4 p-4 bg-white/5 rounded-3xl border border-white/5">
                  <div className={`w-12 h-12 rounded-2xl ${selectedRequest.requester.name === 'Sarah Chen' ? 'bg-workly-accent' : 'bg-workly-green'} flex items-center justify-center text-sm font-bold text-white shadow-lg`}>
                    {selectedRequest.requester.initials}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{selectedRequest.requester.name}</p>
                    <p className="text-xs text-gray-500">{selectedRequest.requester.role}</p>
                  </div>
                </div>
              </div>
              <div>
                <h5 className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500 mb-4">Urgency</h5>
                <div className="flex items-center gap-4 p-4 bg-white/5 rounded-3xl border border-white/5">
                  <div className="p-3 bg-red-500/10 rounded-xl">
                    <AlertCircle className="text-red-500" size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white uppercase tracking-wider">{selectedRequest.priority}</p>
                    <p className="text-xs text-gray-500">Immediate action recommended</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Attachments Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h5 className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500">Attachments ({selectedRequest.attachments.length})</h5>
                <button 
                  onClick={handleDownloadAll}
                  className="text-[10px] font-bold text-workly-accent uppercase tracking-widest hover:underline cursor-pointer"
                >
                  Download All
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {selectedRequest.attachments.map((file, i) => (
                  <div 
                    key={i} 
                    onClick={() => alert(`Opening preview for ${file.name}...`)}
                    className="group flex items-center gap-4 p-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all cursor-pointer"
                  >
                    <div className="p-2.5 bg-gray-900 rounded-xl group-hover:bg-workly-accent/20 transition-colors">
                      <FileText className="text-gray-500 group-hover:text-workly-accent" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{file.name}</p>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{file.size} • {file.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* History/Activity Section */}
            <div id="activity-log-section">
              <h5 className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500 mb-6">Activity Log</h5>
              
              {/* Add Comment Box */}
              <div className="mb-8 p-4 bg-white/5 rounded-3xl border border-white/5">
                <div className="flex gap-3">
                  <input 
                    type="text"
                    placeholder="Add a comment or internal note..."
                    className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                  />
                  <button 
                    onClick={handleAddComment}
                    disabled={!newComment.trim()}
                    className="p-2 bg-workly-accent text-white rounded-xl shadow-lg shadow-workly-accent/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Send size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                {selectedRequest.history.map((h, i) => (
                  <div key={h.id} className="relative flex gap-4">
                    {i !== selectedRequest.history.length - 1 && (
                      <div className="absolute left-[19px] top-[40px] bottom-[-24px] w-px bg-gray-800" />
                    )}
                    <div className={`relative z-10 w-10 h-10 rounded-full border border-gray-800 flex items-center justify-center flex-shrink-0 ${
                      h.user === 'Sarah Chen' ? 'bg-workly-accent' : 
                      h.user === 'Marcus Palm' ? 'bg-blue-500' :
                      h.user === 'Alex Rivera' ? 'bg-workly-green' : 'bg-gray-900'
                    }`}>
                      {h.user === 'Jason Wright' ? <User size={16} className="text-gray-500" /> : <span className="text-[10px] font-bold text-white">{h.user.split(' ').map(n=>n[0]).join('')}</span>}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-bold text-white">{h.user}</p>
                        <span className="text-[10px] text-gray-600 font-medium">{h.timestamp}</span>
                      </div>
                      <p className="text-xs text-gray-500 mb-2">{h.action}</p>
                      {h.comment && (
                        <div className="p-3 bg-white/5 rounded-2xl border-l-2 border-workly-accent text-xs text-gray-400 leading-relaxed italic">
                          "{h.comment}"
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Detail Footer Actions */}
        <div className="p-8 bg-black/40 border-t border-gray-800/50 backdrop-blur-2xl">
          {selectedRequest.status === 'pending' || selectedRequest.status === 'changes_requested' ? (
            <div className="flex gap-4">
              <button 
                onClick={() => handleAction('approved')}
                className="flex-[2] py-4 bg-workly-accent text-white rounded-2xl font-bold text-sm shadow-xl shadow-workly-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer group"
              >
                <CheckCircle2 size={18} className="group-hover:animate-bounce" />
                Approve Request
              </button>
              <button 
                onClick={() => setShowChangesModal(true)}
                className="flex-1 py-4 bg-white/5 text-gray-300 hover:text-white border border-white/10 rounded-2xl font-bold text-sm hover:bg-white/10 transition-all cursor-pointer flex items-center justify-center gap-2 group"
              >
                <CornerUpRight size={18} className="group-hover:translate-x-1 transition-transform" />
                Request Changes
              </button>
              <button 
                onClick={() => handleAction('rejected')}
                className="px-6 py-4 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl font-bold text-sm transition-all cursor-pointer group"
              >
                <XCircle size={18} className="group-hover:rotate-90 transition-transform" />
              </button>
            </div>
          ) : (
            <div className={`py-4 rounded-2xl border flex items-center justify-center gap-3 font-bold text-sm ${
              selectedRequest.status === 'approved' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
            }`}>
              {selectedRequest.status === 'approved' ? (
                <>
                  <CheckCircle2 size={18} />
                  This request has been approved
                </>
              ) : (
                <>
                  <XCircle size={18} />
                  This request has been rejected
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

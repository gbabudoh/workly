import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Shield, 
  Mail, 
  MoreVertical, 
  Search, 
  Filter, 
  Settings, 
  CheckCircle2, 
  Clock, 
  Plus, 
  ChevronRight,
  TrendingUp,
  CreditCard,
  Target,
  Command,
  Edit2,
  Trash2,
  Lock
} from 'lucide-react';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Member' | 'Guest' | 'Viewer';
  status: 'active' | 'pending' | 'away';
  avatar: string;
  initials: string;
  teams: string[];
  joinedDate: string;
  lastActive: string;
}

interface SubTeam {
  id: string;
  name: string;
  memberCount: number;
  color: string;
}

const MOCK_MEMBERS: TeamMember[] = [
  {
    id: 'm1',
    name: 'Jason Wright',
    email: 'jason@workly.com',
    role: 'Owner',
    status: 'active',
    avatar: '',
    initials: 'JW',
    teams: ['Product', 'Engineering'],
    joinedDate: 'Jan 12, 2025',
    lastActive: 'Just now'
  },
  {
    id: 'm2',
    name: 'Sarah Chen',
    email: 'sarah.c@workly.com',
    role: 'Admin',
    status: 'active',
    avatar: '',
    initials: 'SC',
    teams: ['Marketing', 'Growth'],
    joinedDate: 'Feb 05, 2025',
    lastActive: '2 mins ago'
  },
  {
    id: 'm3',
    name: 'Marcus Palm',
    email: 'marcus.p@workly.com',
    role: 'Member',
    status: 'away',
    avatar: '',
    initials: 'MP',
    teams: ['Engineering', 'Design'],
    joinedDate: 'Mar 01, 2025',
    lastActive: '1 hour ago'
  },
  {
    id: 'm4',
    name: 'Alex Rivera',
    email: 'alex.r@workly.com',
    role: 'Member',
    status: 'active',
    avatar: '',
    initials: 'AR',
    teams: ['Engineering', 'DevOps'],
    joinedDate: 'Mar 15, 2025',
    lastActive: '10 mins ago'
  },
  {
    id: 'm5',
    name: 'Lena Song',
    email: 'lena@workly.com',
    role: 'Viewer',
    status: 'pending',
    avatar: '',
    initials: 'LS',
    teams: ['Legal'],
    joinedDate: 'Invite Sent Today',
    lastActive: '-'
  }
];

const SUB_TEAMS: SubTeam[] = [
  { id: 't1', name: 'Engineering', memberCount: 12, color: 'bg-blue-500' },
  { id: 't2', name: 'Marketing', memberCount: 5, color: 'bg-purple-500' },
  { id: 't3', name: 'Design', memberCount: 4, color: 'bg-pink-500' },
  { id: 't4', name: 'Product', memberCount: 3, color: 'bg-orange-500' }
];

export default function Team() {
  const [members, setMembers] = useState<TeamMember[]>(MOCK_MEMBERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'admins' | 'pending'>('all');
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info'} | null>(null);
  const [seats, setSeats] = useState({ used: 12, total: 20 });
  const [workspaceName, setWorkspaceName] = useState('Workly Pro');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [deptName, setDeptName] = useState('');
  const [activeMemberMenu, setActiveMemberMenu] = useState<string | null>(null);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSettingsSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Workspace settings updated successfully', 'success');
    setShowSettingsModal(false);
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const newMember: TeamMember = {
      id: `m${Date.now()}`,
      name: inviteName || 'New Member',
      email: inviteEmail,
      role: 'Member',
      status: 'pending',
      avatar: '',
      initials: (inviteName || 'NM').split(' ').map(n => n[0]).join('').toUpperCase(),
      teams: [],
      joinedDate: 'Invite Sent Today',
      lastActive: '-'
    };
    setMembers([newMember, ...members]);
    setShowInviteModal(false);
    setInviteEmail('');
    setInviteName('');
    showToast(`Invite sent to ${inviteEmail}`, 'success');
  };

  const handleDeleteMember = (id: string) => {
    const member = members.find(m => m.id === id);
    setMembers(members.filter(m => m.id !== id));
    showToast(`${member?.name} removed from team`, 'info');
    setActiveMemberMenu(null);
  };

  const handleRoleChange = (id: string, newRole: TeamMember['role']) => {
    setMembers(members.map(m => m.id === id ? { ...m, role: newRole } : m));
    showToast(`Role updated to ${newRole}`, 'success');
    setActiveMemberMenu(null);
  };

  const handleAddSeats = () => {
    setSeats(prev => ({ ...prev, total: prev.total + 5 }));
    showToast('Subscription updated: +5 seats added', 'success');
  };

  const handleAddDept = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(`Department "${deptName}" created`, 'success');
    setShowDeptModal(false);
    setDeptName('');
  };

  const filteredMembers = members.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         m.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'admins' && (m.role === 'Admin' || m.role === 'Owner')) ||
                      (activeTab === 'pending' && m.status === 'pending');
    const matchesDept = !selectedDept || m.teams.includes(selectedDept);
    return matchesSearch && matchesTab && matchesDept;
  });

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Owner': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'Admin': return 'bg-workly-accent/10 text-workly-accent border-workly-accent/20';
      case 'Member': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Guest': return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <div className="w-2 h-2 rounded-full bg-green-500" />;
      case 'away': return <div className="w-2 h-2 rounded-full bg-orange-500" />;
      case 'pending': return <Clock size={10} className="text-gray-500" />;
      default: return null;
    }
  };

  return (
    <div className="flex h-full animate-fade-in gap-8 overflow-hidden p-8">
      {/* Left Column: Team Stats & Sub Teams */}
      <div className="w-[320px] flex flex-col gap-8 h-full">
        {/* Seat Monitoring Card */}
        <div className="bg-workly-surface/30 border border-gray-800/50 rounded-[32px] p-6 shadow-xl backdrop-blur-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <CreditCard size={120} className="rotate-12" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="p-3 bg-workly-accent/10 rounded-2xl border border-workly-accent/20">
                <Users className="text-workly-accent" size={20} />
              </div>
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest bg-white/5 px-2 py-1 rounded-lg">Pro Plan</span>
            </div>
            <h3 className="text-3xl font-display font-bold text-white mb-2">{seats.used} / {seats.total}</h3>
            <p className="text-xs text-gray-500 font-medium mb-6">Seats currently occupied</p>
            
            <div className="w-full h-2 bg-gray-800 rounded-full mb-6 overflow-hidden">
              <div 
                className="h-full bg-workly-accent rounded-full transition-all duration-1000" 
                style={{ width: `${(seats.used / seats.total) * 100}%` }} 
              />
            </div>

            <button 
              onClick={handleAddSeats}
              className="w-full py-3 bg-white/5 hover:bg-white/10 text-white rounded-2xl text-xs font-bold transition-all border border-white/5 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus size={14} /> Add Seats
            </button>
          </div>
        </div>

        {/* Sub-Teams Section */}
        <div className="flex-1 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Departments</h4>
            <button 
              onClick={() => setShowDeptModal(true)}
              className="p-1.5 hover:bg-white/5 rounded-lg transition-colors text-gray-400 flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest cursor-pointer"
            >
              <Plus size={14} /> New
            </button>
          </div>
          
          <div className="space-y-2">
            <button 
              onClick={() => setSelectedDept(null)}
              className={`w-full flex items-center justify-between p-4 border rounded-[24px] transition-all cursor-pointer group ${
                !selectedDept ? 'bg-workly-accent/10 border-workly-accent/40 shadow-lg shadow-workly-accent/5' : 'bg-workly-surface/20 border-gray-800/50 hover:bg-workly-surface/40 hover:border-gray-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-2 h-8 rounded-full bg-gray-600 transition-transform" />
                <div className="text-left">
                  <p className="text-sm font-bold text-white">All Members</p>
                  <p className="text-[10px] text-gray-500 font-medium">{members.length} total</p>
                </div>
              </div>
            </button>
            {SUB_TEAMS.map((team) => (
              <button 
                key={team.id} 
                onClick={() => setSelectedDept(team.name)}
                className={`w-full flex items-center justify-between p-4 border rounded-[24px] transition-all cursor-pointer group ${
                  selectedDept === team.name ? 'bg-workly-accent/10 border-workly-accent/40 shadow-lg shadow-workly-accent/5' : 'bg-workly-surface/20 border-gray-800/50 hover:bg-workly-surface/40 hover:border-gray-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-8 rounded-full ${team.color} group-hover:scale-y-110 transition-transform`} />
                  <div className="text-left">
                    <p className="text-sm font-bold text-white">{team.name}</p>
                    <p className="text-[10px] text-gray-500 font-medium">{team.memberCount} members</p>
                  </div>
                </div>
                <ChevronRight size={14} className="text-gray-700 group-hover:translate-x-1 transition-transform" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content: Member Directory */}
      <div className="flex-1 flex flex-col gap-6 h-full">
        {/* Directory Header */}
        <div className="flex flex-col gap-6 bg-workly-surface/30 p-8 rounded-[40px] border border-gray-800/50 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-display font-bold text-white tracking-tight mb-2">Team Directory</h2>
              <p className="text-sm text-gray-500 font-medium">Manage your workspace members and their roles</p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setShowInviteModal(true)}
                className="flex items-center gap-2 bg-workly-accent py-3.5 px-6 rounded-2xl text-white font-bold text-sm shadow-xl shadow-workly-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
              >
                <UserPlus size={18} />
                Invite Member
              </button>
              <button 
                onClick={() => setShowSettingsModal(true)}
                className="p-3.5 bg-white/5 hover:bg-white/10 text-gray-400 rounded-2xl border border-white/5 transition-all cursor-pointer"
              >
                <Settings size={20} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-6 pt-2">
            <div className="flex-1 relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-workly-accent transition-colors" size={20} />
              <input 
                type="text"
                placeholder="Search by name, role, or department..."
                className="w-full bg-black/20 border border-gray-800 rounded-2xl py-3.5 pl-12 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-workly-accent/30 focus:border-workly-accent/50 transition-all placeholder-gray-600"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex p-1 bg-black/20 rounded-2xl border border-gray-800">
              {(['all', 'admins', 'pending'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all cursor-pointer ${
                    activeTab === tab 
                      ? 'bg-workly-surface text-white shadow-lg' 
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Member Grid */}
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <div className="grid grid-cols-2 gap-4">
            {filteredMembers.map((member) => (
              <div key={member.id} className="bg-workly-surface/20 border border-gray-800/50 rounded-[32px] p-6 hover:bg-workly-surface/40 hover:border-gray-700 transition-all group relative overflow-hidden">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl ${member.status === 'pending' ? 'bg-gray-800 text-gray-600' : 'bg-workly-accent text-white'} flex items-center justify-center text-lg font-bold shadow-2xl relative`}>
                      {member.initials}
                      <div className="absolute -bottom-1 -right-1 p-1 bg-[#0F1115] rounded-lg">
                        {getStatusIcon(member.status)}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold text-white group-hover:text-workly-accent transition-colors">{member.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Mail size={12} className="text-gray-600" />
                        <span className="text-xs text-gray-500 font-medium">{member.email}</span>
                      </div>
                    </div>
                  </div>
                  <div className="relative">
                    <button 
                      onClick={() => setActiveMemberMenu(activeMemberMenu === member.id ? null : member.id)}
                      className="p-2 text-gray-600 hover:text-white transition-colors cursor-pointer"
                    >
                      <MoreVertical size={18} />
                    </button>
                    {activeMemberMenu === member.id && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setActiveMemberMenu(null)} />
                        <div className="absolute right-0 top-full mt-2 w-48 rounded-2xl bg-[#0F1115] border border-gray-800 shadow-2xl p-1.5 z-20 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                          <button 
                            onClick={() => handleRoleChange(member.id, 'Admin')}
                            className="w-full flex items-center gap-3 px-3 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
                          >
                            <Shield size={14} /> Promote to Admin
                          </button>
                          <button 
                            onClick={() => handleRoleChange(member.id, 'Member')}
                            className="w-full flex items-center gap-3 px-3 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
                          >
                            <Edit2 size={14} /> Set as Member
                          </button>
                          <div className="h-px bg-gray-800/50 my-1" />
                          <button 
                            onClick={() => handleDeleteMember(member.id)}
                            className="w-full flex items-center gap-3 px-3 py-2 text-xs text-red-500/80 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all cursor-pointer"
                          >
                            <Trash2 size={14} /> Remove Member
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  <span className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-widest border ${getRoleColor(member.role)}`}>
                    {member.role}
                  </span>
                  {member.teams.map(team => (
                    <span key={team} className="px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-widest border border-gray-800 text-gray-500 bg-white/5">
                      {team}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-gray-800/50">
                  <div className="text-[10px] text-gray-600 font-medium">
                    Joined <span className="text-gray-400">{member.joinedDate}</span>
                  </div>
                  <div className="text-[10px] text-gray-600 font-medium flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-700" />
                    Last seen <span className="text-gray-400">{member.lastActive}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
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

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-8 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="fixed inset-0" onClick={() => setShowInviteModal(false)} />
          <form 
            onSubmit={handleInvite}
            className="w-full max-w-md bg-[#0F1115] border border-gray-800 rounded-[32px] overflow-hidden shadow-2xl z-[151] animate-in zoom-in-95 duration-300 p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-workly-accent/10 rounded-2xl border border-workly-accent/20">
                <UserPlus className="text-workly-accent" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Invite Member</h3>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Add to Pro Workspace</p>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 ml-1">Full Name</label>
                <input 
                  type="text" 
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="e.g. Lena Song"
                  required
                  className="w-full bg-white/5 border border-gray-800 rounded-2xl py-3 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-workly-accent/30 focus:border-workly-accent/50 transition-all placeholder-gray-700"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 ml-1">Email Address</label>
                <input 
                  type="email" 
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="lena@workly.com"
                  required
                  className="w-full bg-white/5 border border-gray-800 rounded-2xl py-3 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-workly-accent/30 focus:border-workly-accent/50 transition-all placeholder-gray-700"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="flex-1 py-3.5 bg-white/5 text-white border border-white/10 rounded-2xl font-bold text-sm hover:bg-white/10 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-[2] py-3.5 bg-workly-accent text-white rounded-2xl font-bold text-sm shadow-lg shadow-workly-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
              >
                Send Invitation
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Department Modal */}
      {showDeptModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-8 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="fixed inset-0" onClick={() => setShowDeptModal(false)} />
          <form 
            onSubmit={handleAddDept}
            className="w-full max-w-sm bg-[#0F1115] border border-gray-800 rounded-[32px] overflow-hidden shadow-2xl z-[151] animate-in zoom-in-95 duration-300 p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-purple-500/10 rounded-2xl border border-purple-500/20">
                <Command className="text-purple-400" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">New Dept</h3>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Functional Group</p>
              </div>
            </div>

            <div className="mb-8">
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 ml-1">Department Name</label>
              <input 
                type="text" 
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                placeholder="e.g. Growth Marketing"
                required
                className="w-full bg-white/5 border border-gray-800 rounded-2xl py-3 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500/50 transition-all placeholder-gray-700"
              />
            </div>

            <div className="flex gap-3">
              <button 
                type="button"
                onClick={() => setShowDeptModal(false)}
                className="flex-1 py-3.5 bg-white/5 text-white border border-white/10 rounded-2xl font-bold text-sm hover:bg-white/10 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-[2] py-3.5 bg-purple-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-purple-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Team Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-8 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="fixed inset-0" onClick={() => setShowSettingsModal(false)} />
          <form 
            onSubmit={handleSettingsSave}
            className="w-full max-w-2xl bg-[#0F1115] border border-gray-800 rounded-[32px] overflow-hidden shadow-2xl z-[151] animate-in zoom-in-95 duration-300 flex flex-col max-h-[85vh]"
          >
            <div className="p-8 border-b border-gray-800/50 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gray-800 rounded-2xl">
                  <Settings className="text-gray-400" size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Team Settings</h3>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Configure workspace {workspaceName}</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="p-2 text-gray-500 hover:text-white transition-colors cursor-pointer"
              >
                <Plus size={24} className="rotate-45" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-10">
              {/* General Section */}
              <section>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                  <Command size={14} /> General Settings
                </h4>
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 ml-1">Workspace Name</label>
                    <input 
                      type="text" 
                      value={workspaceName}
                      onChange={(e) => setWorkspaceName(e.target.value)}
                      className="w-full bg-white/5 border border-gray-800 rounded-2xl py-3 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-workly-accent/30 focus:border-workly-accent/50 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 ml-1">Workspace URL</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 text-xs font-medium">workly.io/</span>
                      <input 
                        type="text" 
                        defaultValue="workly-pro"
                        className="w-full bg-white/5 border border-gray-800 rounded-2xl py-3 pl-20 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-workly-accent/30 focus:border-workly-accent/50 transition-all font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 ml-1">Industry</label>
                    <select className="w-full bg-white/5 border border-gray-800 rounded-2xl py-3 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-workly-accent/30 focus:border-workly-accent/50 transition-all cursor-pointer">
                      <option>Software Development</option>
                      <option>Digital Marketing</option>
                      <option>Creative Design</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Security Section */}
              <section>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                  <Lock size={14} /> Security & Access
                </h4>
                <div className="space-y-4">
                  {[
                    { title: 'Two-Factor Authentication', desc: 'Enforce 2FA for all team members', active: true },
                    { title: 'SSO Configuration', desc: 'Allow login via Google/Azure AD', active: false },
                    { title: 'Session Timeout', desc: 'Auto logout after 24 hours of inactivity', active: true }
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-white/5 border border-gray-800 rounded-2xl">
                      <div>
                        <p className="text-sm font-bold text-white mb-1">{item.title}</p>
                        <p className="text-xs text-gray-500">{item.desc}</p>
                      </div>
                      <div className={`w-10 h-5 rounded-full relative transition-colors cursor-pointer ${item.active ? 'bg-workly-accent' : 'bg-gray-800'}`}>
                        <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${item.active ? 'right-1' : 'left-1'}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Billing Section */}
              <section>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                  <CreditCard size={14} /> Billing & Plan
                </h4>
                <div className="p-6 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-[24px]">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <span className="px-2 py-1 bg-indigo-500 text-white text-[8px] font-bold uppercase rounded tracking-widest mb-2 block w-fit">Current Plan</span>
                      <h4 className="text-2xl font-display font-bold text-white">Pro Enterprise</h4>
                    </div>
                    <button type="button" onClick={() => showToast('Plan upgrade window opened', 'info')} className="text-xs font-bold text-indigo-400 hover:text-white transition-colors cursor-pointer">Upgrade Plan</button>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-black/20 p-4 rounded-2xl border border-white/5">
                      <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">Seats</p>
                      <p className="text-lg font-bold text-white">{seats.total}</p>
                    </div>
                    <div className="bg-black/20 p-4 rounded-2xl border border-white/5">
                      <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">Next Bill</p>
                      <p className="text-lg font-bold text-white font-mono">Apr 12</p>
                    </div>
                    <div className="bg-black/20 p-4 rounded-2xl border border-white/5">
                      <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">Monthly</p>
                      <p className="text-lg font-bold text-white font-mono">$120</p>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <div className="p-8 border-t border-gray-800/50 bg-white/5 flex gap-3">
              <button 
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="flex-1 py-4 bg-white/5 text-white border border-white/10 rounded-2xl font-bold text-sm hover:bg-white/10 transition-all cursor-pointer"
              >
                Discard
              </button>
              <button 
                type="submit"
                className="flex-[2] py-4 bg-workly-accent text-white rounded-2xl font-bold text-sm shadow-xl shadow-workly-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

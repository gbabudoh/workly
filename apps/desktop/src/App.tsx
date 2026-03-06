import React, { useState } from 'react';
import { 
  LayoutGrid, 
  Calendar, 
  MessageSquare, 
  CheckSquare, 
  Users, 
  BarChart2, 
  CreditCard, 
  Search, 
  Settings, 
  Bell,
  LogOut,
  AlertTriangle,
  X 
} from 'lucide-react';
import Onboarding from './Onboarding';
import Chat from './Chat';
import CalendarView from './CalendarView';
import SprintBoard from './SprintBoard';
import Approvals from './Approvals';
import Team from './Team';
import Analytics from './Analytics';
import Billing from './Billing';
import SettingsView from './Settings';

export type TabView = 'Task Board' | 'Calendar' | 'Chat' | 'Approvals' | 'Team' | 'Analytics' | 'Billing' | 'Settings';

function Sidebar({ activeTab, onTabChange, onLogout }: { activeTab: TabView, onTabChange: (tab: TabView) => void, onLogout: () => void }) {
  const isSettingsActive = activeTab === 'Settings';

  return (
    <aside className="w-64 bg-workly-surface border-r border-gray-800 flex flex-col h-full flex-shrink-0">
      {/* App Header */}
      <div className="p-6 flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity">
        <div className="w-8 h-8 rounded bg-workly-accent text-white flex items-center justify-center font-bold text-lg">W</div>
        <div>
          <h1 className="font-bold text-white text-lg leading-tight">Workly</h1>
          <p className="text-gray-400 text-xs">v1.0 • Pro Trial</p>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 mb-6">
        <div className="bg-gray-800/50 rounded-lg px-3 py-2 flex items-center gap-2 border border-gray-700/50 group cursor-text">
          <Search size={16} className="text-workly-accent group-hover:scale-110 transition-transform cursor-pointer" />
          <input type="text" placeholder="Search..." className="bg-transparent border-none text-sm text-white placeholder-gray-500 w-full focus:outline-none cursor-text" />
          <div className="text-xs text-gray-500 border border-gray-600 rounded px-1 cursor-default">⌘K</div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-3 overflow-y-auto">
        <p className="text-xs font-semibold text-gray-500 mb-2 px-3 tracking-wider">WORKSPACE</p>
        <nav className="space-y-1">
          {[
            { id: 'Task Board', icon: LayoutGrid },
            { id: 'Calendar', icon: Calendar },
            { id: 'Chat', icon: MessageSquare, badge: '3' },
            { id: 'Approvals', icon: CheckSquare, badge: '3' },
            { id: 'Team', icon: Users },
            { id: 'Analytics', icon: BarChart2 },
            { id: 'Billing', icon: CreditCard },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id as TabView)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                activeTab === item.id
                  ? 'bg-workly-accent/15 text-workly-accent font-medium'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon size={18} />
                <span>{item.id}</span>
              </div>
              {item.badge && (
                <span className="bg-workly-accent text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* User Profile */}
      <div className="p-4 border-t border-gray-800 space-y-2">
        <button 
          onClick={onLogout}
          className="flex items-center gap-3 w-full px-3 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all group cursor-pointer"
        >
          <LogOut size={16} className="group-hover:text-red-400 transition-colors" />
          <span className="text-sm font-medium">Logout</span>
        </button>

        <div className="flex items-center gap-3 hover:bg-gray-800/50 p-2 rounded-lg cursor-pointer transition-colors">
          <div className="w-8 h-8 rounded-full bg-workly-accent flex items-center justify-center text-sm font-bold text-white relative">
            SC
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-workly-surface rounded-full"></span>
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium text-white truncate">Sarah Chen</p>
            <p className="text-xs text-gray-500 truncate">Owner</p>
          </div>
          <button 
            onClick={() => onTabChange('Settings')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${isSettingsActive ? 'bg-workly-accent text-white shadow-lg shadow-workly-accent/20' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
          >
            <Settings size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function MainHeader({ activeTab }: { activeTab: TabView }) {
  return (
    <header className="h-16 border-b border-gray-800 flex items-center justify-between px-8 flex-shrink-0">
      <div className="flex items-center text-sm cursor-pointer hover:opacity-80 transition-opacity">
        <span className="text-gray-500">Workly</span>
        <span className="text-gray-600 mx-2">/</span>
        <span className="text-white font-medium">{activeTab}</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2 cursor-pointer hover:space-x-1 transition-all">
          <div className="w-7 h-7 rounded-full bg-workly-accent border-2 border-workly-bg flex items-center justify-center text-[10px] font-bold z-40 text-white">SC</div>
          <div className="w-7 h-7 rounded-full bg-workly-green border-2 border-workly-bg flex items-center justify-center text-[10px] font-bold z-30 text-workly-bg">AR</div>
          <div className="w-7 h-7 rounded-full bg-workly-orange border-2 border-workly-bg flex items-center justify-center text-[10px] font-bold z-20 text-workly-bg">JW</div>
          <div className="w-7 h-7 rounded-full bg-workly-red border-2 border-workly-bg flex items-center justify-center text-[10px] font-bold z-10 text-white">MP</div>
          <div className="w-7 h-7 rounded-full bg-gray-800 border-2 border-workly-bg flex items-center justify-center text-[10px] font-bold text-gray-400">+2</div>
        </div>
        <button className="relative p-2 text-gray-400 hover:text-white transition-colors cursor-pointer group">
          <Bell size={20} className="fill-workly-orange text-workly-orange group-hover:scale-110 transition-transform" />
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 border text-white text-[9px] font-bold flex items-center justify-center rounded-full border-workly-bg shadow-sm">3</span>
        </button>
      </div>
    </header>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState<TabView>('Task Board');
  const [isOnboarded, setIsOnboarded] = useState(() => {
    return localStorage.getItem('workly_onboarded') === 'true';
  });
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleOnboardingComplete = (data: any) => {
    console.log('Onboarding Complete:', data);
    localStorage.setItem('workly_onboarded', 'true');
    setIsOnboarded(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('workly_onboarded');
    setIsOnboarded(false);
    setShowLogoutConfirm(false);
    setActiveTab('Task Board');
  };

  return (
    <div className="flex h-screen bg-workly-bg text-gray-100 font-sans overflow-hidden">
      {!isOnboarded && <Onboarding onComplete={handleOnboardingComplete} />}
      
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        onLogout={() => setShowLogoutConfirm(true)} 
      />
      <main className="flex-1 flex flex-col min-w-0 relative">
        <MainHeader activeTab={activeTab} />
        <div className={`flex-1 overflow-hidden ${activeTab === 'Chat' || activeTab === 'Approvals' || activeTab === 'Team' || activeTab === 'Analytics' || activeTab === 'Billing' || activeTab === 'Settings' ? 'p-0' : 'p-8 overflow-y-auto'}`}>
          {activeTab === 'Task Board' ? (
            <SprintBoard />
          ) : activeTab === 'Calendar' ? (
            <CalendarView />
          ) : activeTab === 'Chat' ? (
            <Chat />
          ) : activeTab === 'Approvals' ? (
            <Approvals />
          ) : activeTab === 'Team' ? (
            <Team />
          ) : activeTab === 'Analytics' ? (
            <Analytics />
          ) : activeTab === 'Billing' ? (
            <Billing />
          ) : activeTab === 'Settings' ? (
            <SettingsView />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
              <LayoutGrid size={48} className="mb-4 text-gray-700" />
              <h2 className="text-xl font-display text-white mb-2">{activeTab}</h2>
              <p>This module is currently under development.</p>
            </div>
          )}
        </div>

        {/* Global Logout Modal */}
        {showLogoutConfirm && (
          <div className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="w-full max-w-md bg-workly-surface border border-white/5 rounded-[40px] p-10 shadow-3xl text-center relative overflow-hidden animate-in zoom-in-95 duration-500">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500/0 via-red-500 to-red-500/0" />
              
              <button 
                onClick={() => setShowLogoutConfirm(false)}
                className="absolute top-6 right-6 p-2 text-gray-500 hover:text-white transition-colors cursor-pointer bg-white/5 rounded-full"
              >
                <X size={20} />
              </button>

              <div className="mx-auto w-20 h-20 bg-red-500/10 border border-red-500/20 rounded-[28px] flex items-center justify-center mb-8">
                <AlertTriangle size={40} className="text-red-500" />
              </div>

              <h3 className="text-2xl font-display font-bold text-white mb-2">End Session?</h3>
              <p className="text-gray-400 font-medium mb-12 leading-relaxed">Are you sure you want to logout? You'll need to re-authenticate to access your workspace.</p>

              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setShowLogoutConfirm(false)}
                  className="py-4 bg-white/5 border border-white/5 rounded-2xl font-bold text-gray-400 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleLogout}
                  className="py-4 bg-red-500 text-white rounded-2xl font-bold shadow-xl shadow-red-500/20 hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  Confirm Logout
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

import React, { useState } from 'react';
import { 
  User, 
  Shield, 
  Bell, 
  Palette, 
  Globe, 
  HelpCircle, 
  Camera, 
  ChevronRight, 
  Check, 
  Lock, 
  Smartphone, 
  History, 
  Eye, 
  EyeOff,
  Sun,
  Moon,
  Monitor,
  Layout,
  Zap
} from 'lucide-react';

type SettingsCategory = 'Profile' | 'Security' | 'Notifications' | 'Appearance' | 'Workspace';

export default function Settings() {
  const [activeCategory, setActiveCategory] = useState<SettingsCategory>('Profile');
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info'} | null>(null);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const CATEGORIES = [
    { id: 'Profile', icon: User, label: 'My Profile' },
    { id: 'Security', icon: Shield, label: 'Security' },
    { id: 'Notifications', icon: Bell, label: 'Notifications' },
    { id: 'Appearance', icon: Palette, label: 'Appearance' },
    { id: 'Workspace', icon: Globe, label: 'Workspace' },
  ];

  return (
    <div className="flex h-full bg-workly-bg overflow-hidden animate-fade-in">
      {/* Category Sidebar */}
      <div className="w-80 border-r border-gray-800/50 bg-white/[0.02] p-8 flex flex-col gap-2">
        <h2 className="text-2xl font-display font-bold text-white mb-6 px-4">Settings</h2>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id as SettingsCategory)}
            className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all group cursor-pointer ${
              activeCategory === cat.id 
                ? 'bg-workly-accent/15 text-workly-accent border border-workly-accent/20 shadow-lg shadow-workly-accent/5' 
                : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            <cat.icon size={20} className={activeCategory === cat.id ? 'text-workly-accent' : 'text-gray-500 group-hover:text-white transition-colors'} />
            <span className="font-bold text-sm tracking-tight">{cat.label}</span>
            {activeCategory === cat.id && <ChevronRight size={16} className="ml-auto animate-in slide-in-from-left-2" />}
          </button>
        ))}
        
        <div className="mt-auto p-6 bg-white/5 rounded-3xl border border-white/5 space-y-3">
          <div className="flex items-center gap-3">
            <HelpCircle size={18} className="text-gray-500" />
            <span className="text-xs font-bold text-white">Need Help?</span>
          </div>
          <p className="text-[10px] text-gray-500 leading-relaxed">Visit our Documentation or contact Support for advanced configuration.</p>
        </div>
      </div>

      {/* Settings Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-12 bg-gradient-to-br from-transparent to-workly-surface/10">
        <div className="max-w-3xl mx-auto space-y-12">
          {activeCategory === 'Profile' && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <section className="space-y-6">
                <h3 className="text-3xl font-display font-bold text-white tracking-tight underline decoration-workly-accent/30 underline-offset-8">Public Profile</h3>
                <div className="flex items-center gap-8 bg-white/[0.02] border border-white/5 p-8 rounded-[40px] backdrop-blur-xl">
                  <div className="relative group/avatar">
                    <div className="w-24 h-24 rounded-[32px] bg-gradient-to-br from-workly-accent to-purple-600 flex items-center justify-center text-3xl font-bold text-white shadow-2xl shadow-workly-accent/20">JD</div>
                    <button className="absolute -bottom-2 -right-2 p-2.5 bg-white text-black rounded-xl hover:bg-workly-accent hover:text-white transition-all shadow-xl cursor-pointer">
                      <Camera size={16} />
                    </button>
                    <div className="absolute inset-0 bg-black/40 rounded-[32px] opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                      <span className="text-[10px] font-black uppercase text-white tracking-widest">Update</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xl font-bold text-white">John Doe</p>
                    <p className="text-sm text-gray-400 font-medium">Product Manager at Workly Inc.</p>
                    <div className="flex gap-2">
                      <span className="px-2.5 py-1 bg-workly-accent/10 border border-workly-accent/20 rounded-lg text-workly-accent text-[10px] font-black uppercase tracking-widest">Admin</span>
                      <span className="px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-gray-400 text-[10px] font-black uppercase tracking-widest">Pro User</span>
                    </div>
                  </div>
                </div>
              </section>

              <section className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">First Name</label>
                  <input type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-medium focus:border-workly-accent outline-none transition-all" defaultValue="John" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Last Name</label>
                  <input type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-medium focus:border-workly-accent outline-none transition-all" defaultValue="Doe" />
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Email Address</label>
                  <input type="email" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-medium focus:border-workly-accent outline-none transition-all" defaultValue="john.doe@workly.com" />
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">About Bio</label>
                  <textarea className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-medium focus:border-workly-accent outline-none transition-all h-32 resize-none" defaultValue="Building the future of workspaces one sprint at a time." />
                </div>
              </section>

              <div className="pt-6 border-t border-gray-800/50 flex justify-end gap-4">
                <button className="px-8 py-3 rounded-xl font-bold text-sm text-gray-400 hover:text-white transition-all cursor-pointer">Discard</button>
                <button 
                  onClick={() => showToast('Profile details updated successfully!')}
                  className="px-8 py-3 bg-white text-black rounded-xl font-bold text-sm hover:bg-workly-accent hover:text-white transition-all shadow-lg cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {activeCategory === 'Security' && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h3 className="text-3xl font-display font-bold text-white tracking-tight">Security & Privacy</h3>
              
              <div className="space-y-6">
                <div className="bg-white/[0.02] border border-white/5 p-8 rounded-[40px] flex items-center justify-between">
                  <div className="flex gap-4">
                    <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-2xl">
                      <History size={24} className="text-orange-500" />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-white">Password Management</p>
                      <p className="text-sm text-gray-500 font-medium">Last updated 4 months ago.</p>
                    </div>
                  </div>
                  <button className="px-6 py-3 bg-white/5 border border-white/5 rounded-2xl text-sm font-bold text-white hover:bg-white/10 transition-all cursor-pointer">
                    Change Password
                  </button>
                </div>

                <div className="bg-white/[0.02] border border-white/5 p-8 rounded-[40px] flex items-center justify-between">
                  <div className="flex gap-4">
                    <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl">
                      <Smartphone size={24} className="text-green-500" />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-white">Two-Factor Authentication</p>
                      <p className="text-sm text-gray-500 font-medium">Protect your account with MFA.</p>
                    </div>
                  </div>
                  <button className="w-14 h-7 bg-green-500 rounded-full relative p-1 cursor-pointer">
                    <div className="w-5 h-5 bg-white rounded-full absolute right-1"></div>
                  </button>
                </div>

                <div className="pt-8">
                  <h4 className="text-sm font-bold text-white mb-6 uppercase tracking-widest px-2 opacity-50">Active Sessions</h4>
                  <div className="space-y-4">
                    {[
                      { device: 'Desktop App (Windows)', location: 'London, UK', status: 'Current Session', icon: Monitor },
                      { device: 'iPhone 15 Pro', location: 'London, UK', status: 'Last seen 2h ago', icon: Smartphone },
                    ].map((session, i) => (
                      <div key={i} className="flex items-center justify-between p-6 bg-white/[0.02] border border-white/5 rounded-3xl group hover:border-white/10 transition-all">
                        <div className="flex gap-4">
                          <session.icon className="text-gray-500" size={24} />
                          <div>
                            <p className="text-sm font-bold text-white">{session.device}</p>
                            <p className="text-xs text-gray-500 font-medium">{session.location} • {session.status}</p>
                          </div>
                        </div>
                        <button className="text-xs font-bold text-red-500 hover:underline cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                          Terminate
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeCategory === 'Notifications' && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h3 className="text-3xl font-display font-bold text-white tracking-tight">Notification Channels</h3>
              
              <div className="space-y-4">
                {[
                  { title: 'Workspace Activity', desc: 'When you are added to a project or mentioned.' },
                  { title: 'Approvals & Requests', desc: 'Get notified when an approval needs your review.' },
                  { title: 'Billing Alerts', desc: 'Subscription renewals and invoice notifications.' },
                  { title: 'Marketing Emails', desc: 'Receive tips, updates and product news.' },
                ].map((pref, i) => (
                  <div key={i} className="bg-white/[0.02] border border-white/5 p-8 rounded-[40px] flex items-center justify-between group hover:border-workly-accent/20 transition-all">
                    <div className="space-y-1">
                      <p className="text-lg font-bold text-white tracking-tight">{pref.title}</p>
                      <p className="text-sm text-gray-500 font-medium">{pref.desc}</p>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex flex-col items-center gap-2">
                        <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Email</span>
                        <button className="w-12 h-6 bg-workly-accent rounded-full relative p-1 cursor-pointer">
                          <div className="w-4 h-4 bg-white rounded-full absolute right-1"></div>
                        </button>
                      </div>
                      <div className="flex flex-col items-center gap-2">
                        <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Push</span>
                        <button className="w-12 h-6 bg-gray-800 rounded-full relative p-1 cursor-pointer">
                          <div className="w-4 h-4 bg-white rounded-full absolute left-1"></div>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeCategory === 'Appearance' && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h3 className="text-3xl font-display font-bold text-white tracking-tight">Interface Customizer</h3>
              
              <div className="space-y-12">
                <section className="space-y-6">
                  <h4 className="text-sm font-bold text-white uppercase tracking-widest px-2 opacity-50">Color Theme</h4>
                  <div className="grid grid-cols-3 gap-6">
                    {[
                      { id: 'dark', label: 'Workly Dark', icon: Moon, current: true },
                      { id: 'light', label: 'Workly Light', icon: Sun, current: false },
                      { id: 'system', label: 'System Sync', icon: Monitor, current: false },
                    ].map((theme) => (
                      <button 
                        key={theme.id}
                        className={`p-6 rounded-[32px] border flex flex-col items-center gap-4 transition-all cursor-pointer ${
                          theme.current 
                            ? 'bg-workly-accent/10 border-workly-accent/30 shadow-xl shadow-workly-accent/5' 
                            : 'bg-white/5 border-white/5 hover:border-white/10'
                        }`}
                      >
                        <div className={`p-4 rounded-2xl ${theme.current ? 'bg-workly-accent text-white' : 'bg-white/5 text-gray-400'}`}>
                          <theme.icon size={24} />
                        </div>
                        <span className={`text-sm font-bold ${theme.current ? 'text-white' : 'text-gray-500'}`}>{theme.label}</span>
                        {theme.current && <Check size={16} className="text-workly-accent" />}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                      <div className="flex items-center gap-3">
                        <Layout size={18} className="text-workly-accent" />
                        <h4 className="text-sm font-bold text-white uppercase tracking-widest opacity-50">Glassmorphism Intensity</h4>
                      </div>
                      <span className="text-sm font-bold text-white">85%</span>
                    </div>
                    <div className="h-2 w-full bg-gray-800 rounded-full relative overflow-hidden group">
                      <div className="absolute top-0 left-0 h-full w-[85%] bg-workly-accent rounded-full transition-all group-hover:shadow-[0_0_15px_rgba(255,87,34,0.5)]" />
                      <div className="absolute top-1/2 -translate-y-1/2 left-[85%] w-5 h-5 bg-white rounded-full shadow-xl -ml-2.5 z-10 cursor-pointer border-2 border-workly-accent" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                      <div className="flex items-center gap-3">
                        <Palette size={18} className="text-workly-accent" />
                        <h4 className="text-sm font-bold text-white uppercase tracking-widest opacity-50">Accent Hue</h4>
                      </div>
                      <span className="text-sm font-bold text-white">Sunset Orange</span>
                    </div>
                    <div className="flex gap-4">
                      {[
                        'bg-[#FF5722]', // Sunset Orange
                        'bg-[#2196F3]', // Azure Blue
                        'bg-[#9C27B0]', // Royal Purple
                        'bg-[#4CAF50]', // Emerald Green
                        'bg-[#FBC02D]', // Golden Yellow
                        'bg-[#E91E63]', // Rose Pink
                      ].map((color, i) => (
                        <button 
                          key={i} 
                          className={`w-12 h-12 rounded-[18px] ${color} cursor-pointer hover:scale-110 active:scale-95 transition-all shadow-lg ${i === 0 ? 'ring-2 ring-white ring-offset-4 ring-offset-workly-bg shadow-white/10' : ''}`} 
                        />
                      ))}
                    </div>
                  </div>
                </section>

                <div className="p-8 bg-workly-accent/5 border border-workly-accent/20 rounded-[40px] flex gap-6">
                  <div className="p-4 bg-workly-accent/10 rounded-2xl h-fit">
                    <Zap className="text-workly-accent" size={24} />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-white mb-1 tracking-tight">Experimental Rendering</p>
                    <p className="text-sm text-gray-400 font-medium leading-relaxed">Enabling 120fps UI transforms and hardware acceleration for smoother glassmorphism effects.</p>
                    <button className="mt-4 text-xs font-bold text-workly-accent hover:underline cursor-pointer">Learn more about our engine</button>
                  </div>
                </div>
              </div>
            </div>
          )}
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
            <Check size={18} />
            <span className="text-sm font-bold tracking-tight">{notification.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

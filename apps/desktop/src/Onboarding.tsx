import React, { useState } from 'react';
import { 
  Rocket, 
  User, 
  Users, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  Sparkles, 
  Globe, 
  Briefcase, 
  Zap,
  Mail,
  Plus
} from 'lucide-react';

interface OnboardingProps {
  onComplete: (data: any) => void;
}

const STAGES = [
  { id: 'welcome', title: 'Welcome to Workly', icon: Sparkles },
  { id: 'profile', title: 'Your Workspace', icon: User },
  { id: 'team', title: 'Invite Your Team', icon: Users },
  { id: 'finalize', title: 'Ready to Launch', icon: Rocket },
];

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    workspaceName: '',
    role: '',
    teamEmails: ['', ''],
  });

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, STAGES.length - 1));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const handleComplete = () => {
    onComplete(formData);
  };

  const currentStage = STAGES[currentStep];

  return (
    <div className="fixed inset-0 z-[200] bg-[#050505] flex items-center justify-center p-8 overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-workly-accent/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[150px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
      </div>

      <div className="w-full max-w-5xl bg-workly-surface/40 border border-white/5 backdrop-blur-3xl rounded-[48px] shadow-2xl relative overflow-hidden flex h-[700px] animate-in fade-in zoom-in-95 duration-700">
        {/* Sidebar Progress */}
        <div className="w-80 border-r border-white/5 bg-white/[0.02] p-12 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-16">
              <div className="w-10 h-10 rounded-xl bg-workly-accent text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-workly-accent/20">W</div>
              <span className="font-display font-bold text-xl text-white tracking-tight">Workly</span>
            </div>
            
            <div className="space-y-8">
              {STAGES.map((stage, i) => (
                <div key={stage.id} className="flex items-center gap-4 group">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                    i <= currentStep 
                      ? 'bg-workly-accent text-white shadow-lg shadow-workly-accent/20 scale-110' 
                      : 'bg-white/5 text-gray-600 border border-white/5'
                  }`}>
                    <stage.icon size={18} />
                  </div>
                  <div>
                    <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-0.5 ${i <= currentStep ? 'text-workly-accent' : 'text-gray-600'}`}>Step 0{i+1}</p>
                    <p className={`text-sm font-bold ${i <= currentStep ? 'text-white' : 'text-gray-500'}`}>{stage.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
            <p className="text-[10px] text-gray-500 font-medium leading-relaxed">Need help setting up? <span className="text-white font-bold cursor-pointer hover:underline">Contact Support</span></p>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-16 flex flex-col relative overflow-hidden">
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-4">
            {currentStep === 0 && (
              <div className="space-y-8 animate-in slide-in-from-right-8 fade-in duration-500">
                <div className="bg-workly-accent/10 border border-workly-accent/20 rounded-2xl px-4 py-2 w-fit">
                  <span className="text-xs font-bold text-workly-accent uppercase tracking-widest">Early Access • v1.0</span>
                </div>
                <h2 className="text-6xl font-display font-black text-white leading-tight underline decoration-workly-accent/20 underline-offset-8 decoration-8">Accelerate your team's workflow.</h2>
                <p className="text-xl text-gray-400 font-medium leading-relaxed max-w-xl">Workly is the first intelligent workspace designed to unify your projects, team, and analytics into a single high-fidelity interface.</p>
                <div className="grid grid-cols-2 gap-4 mt-12">
                  <div className="p-6 bg-white/5 border border-white/5 rounded-[32px] hover:border-workly-accent/30 transition-all border-dashed">
                    <Zap className="text-workly-accent mb-4" />
                    <p className="text-sm font-bold text-white mb-1">Instant Insights</p>
                    <p className="text-xs text-gray-500 leading-relaxed">Real-time dynamic data for team performance.</p>
                  </div>
                  <div className="p-6 bg-white/5 border border-white/5 rounded-[32px] hover:border-purple-500/30 transition-all border-dashed">
                    <Globe className="text-purple-400 mb-4" />
                    <p className="text-sm font-bold text-white mb-1">Global Scale</p>
                    <p className="text-xs text-gray-500 leading-relaxed">Built for remote and distributed high-growth teams.</p>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-10 animate-in slide-in-from-right-8 fade-in duration-500">
                <div>
                  <h3 className="text-3xl font-display font-bold text-white mb-2">Workspace Identity</h3>
                  <p className="text-gray-400 font-medium">Define your team's home within the Workly ecosystem.</p>
                </div>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Workspace Name</label>
                    <input 
                      type="text" 
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-medium focus:border-workly-accent outline-none transition-all"
                      placeholder="e.g. Acme Design Studio"
                      value={formData.workspaceName}
                      onChange={(e) => setFormData({...formData, workspaceName: e.target.value})}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Choose your Primary Role</label>
                    <div className="grid grid-cols-2 gap-4">
                      {['Product Lead', 'Engineering Manager', 'Creative Director', 'Founder'].map(role => (
                        <button 
                          key={role}
                          onClick={() => setFormData({...formData, role})}
                          className={`px-6 py-4 rounded-2xl border text-sm font-bold text-left transition-all cursor-pointer ${
                            formData.role === role 
                              ? 'bg-workly-accent text-white border-workly-accent shadow-xl shadow-workly-accent/20' 
                              : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            {role}
                            {formData.role === role && <CheckCircle2 size={16} />}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-10 animate-in slide-in-from-right-8 fade-in duration-500">
                <div>
                  <h3 className="text-3xl font-display font-bold text-white mb-2">Collaborate Better</h3>
                  <p className="text-gray-400 font-medium">Invite your core contributors to start building today.</p>
                </div>
                
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Team Member Emails</label>
                  {formData.teamEmails.map((email, idx) => (
                    <div key={idx} className="relative group">
                      <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 transition-colors group-focus-within:text-workly-accent" size={18} />
                      <input 
                        type="email" 
                        className="w-full bg-white/5 border border-white/10 rounded-2xl pl-14 pr-6 py-4 text-white font-medium focus:border-workly-accent outline-none transition-all"
                        placeholder="colleague@company.com"
                        value={email}
                        onChange={(e) => {
                          const newEmails = [...formData.teamEmails];
                          newEmails[idx] = e.target.value;
                          setFormData({...formData, teamEmails: newEmails});
                        }}
                      />
                    </div>
                  ))}
                  <button 
                    onClick={() => setFormData({...formData, teamEmails: [...formData.teamEmails, '']})}
                    className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-white transition-colors cursor-pointer px-1 py-4"
                  >
                    <Plus size={16} /> Add another email
                  </button>
                </div>
                
                <div className="p-6 bg-workly-accent/5 border border-workly-accent/20 rounded-[32px] flex gap-4">
                  <div className="p-3 bg-workly-accent/10 rounded-2xl h-fit">
                    <Users className="text-workly-accent" size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white mb-1">Collaborative Workspace</p>
                    <p className="text-xs text-gray-400 leading-relaxed">Invited members will receive an email with instructions to join your workspace automatically.</p>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-10 animate-in slide-in-from-right-8 fade-in duration-500 text-center flex flex-col items-center justify-center py-10">
                <div className="relative">
                  <div className="absolute inset-0 bg-workly-accent blur-[60px] opacity-20 animate-pulse" />
                  <div className="w-40 h-40 rounded-[48px] bg-white/[0.03] border border-white/10 flex items-center justify-center shadow-2xl relative">
                    <CheckCircle2 size={80} className="text-workly-accent drop-shadow-[0_0_20px_rgba(255,87,34,0.5)]" />
                  </div>
                </div>
                
                <div className="space-y-4 max-w-sm">
                  <h3 className="text-4xl font-display font-black text-white">You're All Set!</h3>
                  <p className="text-gray-400 font-medium">Workspace <span className="text-white font-bold">{formData.workspaceName || 'My Team'}</span> is ready. Your journey with Workly begins now.</p>
                </div>

                <div className="w-full grid grid-cols-2 gap-4 mt-8">
                  <div className="p-5 bg-white/5 border border-white/5 rounded-3xl text-left">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Role Assigned</p>
                    <p className="text-sm font-bold text-white">{formData.role || 'Admin'}</p>
                  </div>
                  <div className="p-5 bg-white/5 border border-white/5 rounded-3xl text-left">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Team Invited</p>
                    <p className="text-sm font-bold text-white">{formData.teamEmails.filter(e => e).length} Members</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Controls */}
          <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-between relative z-10">
            <button 
              onClick={prevStep}
              className={`flex items-center gap-2 text-sm font-bold transition-all cursor-pointer ${
                currentStep === 0 ? 'opacity-0 pointer-events-none' : 'text-gray-500 hover:text-white'
              }`}
            >
              <ArrowLeft size={18} />
              Previous
            </button>

            <div className="flex gap-2">
              {STAGES.map((_, i) => (
                <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === currentStep ? 'w-8 bg-workly-accent' : 'w-2 bg-white/10'}`} />
              ))}
            </div>

            {currentStep === STAGES.length - 1 ? (
              <button 
                onClick={handleComplete}
                className="bg-workly-accent text-white px-10 py-5 rounded-3xl font-bold text-base shadow-2xl shadow-workly-accent/30 hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-3 group"
              >
                Launch Workspace
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
            ) : (
              <button 
                onClick={nextStep}
                className="bg-white text-black px-10 py-5 rounded-3xl font-bold text-base hover:bg-workly-accent hover:text-white hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-3 group"
              >
                {currentStep === 0 ? 'Get Started' : 'Continue'}
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

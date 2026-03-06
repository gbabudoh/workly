import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { 
  CreditCard, 
  CheckCircle2, 
  Clock, 
  Download, 
  Plus, 
  ShieldCheck, 
  Zap, 
  Users, 
  Database, 
  Globe,
  MoreVertical,
  ExternalLink,
  ChevronRight,
  Info,
  AlertCircle
} from 'lucide-react';

interface Plan {
  id: string;
  name: string;
  price: string;
  period: string;
  features: string[];
  isCurrent: boolean;
  color: string;
}

const PLANS: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: '£2.00',
    period: 'per person / mo',
    features: ['1 Seat capacity', '1 Month Free Trial', '5GB Storage', 'Basic Analytics'],
    isCurrent: false,
    color: 'gray'
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '£2.00',
    period: 'per person / mo',
    features: ['Unlimited seats', '1 Month Free Trial', '100GB Storage', 'Advanced Analytics', 'Priority Support'],
    isCurrent: true,
    color: 'workly-accent'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    period: 'contact sales',
    features: ['Bulk Discounts', 'SSO & SAML', 'Dedicated Manager', '24/7 Phone Support', 'Custom Contracts'],
    isCurrent: false,
    color: 'purple-500'
  }
];

const INVOICES = [
  { id: 'INV-2026-003', date: 'Mar 1, 2026', amount: '£8.00', status: 'Paid', method: 'Visa •••• 4242' },
  { id: 'INV-2026-002', date: 'Feb 1, 2026', amount: '£8.00', status: 'Paid', method: 'Visa •••• 4242' },
  { id: 'INV-2026-001', date: 'Jan 1, 2026', amount: '£8.00', status: 'Paid', method: 'Visa •••• 4242' },
];

const USAGE = [
  { label: 'Seats used', used: 4, total: 10, icon: Users, color: 'text-blue-400' },
  { label: 'Storage', used: 42, total: 100, unit: 'GB', icon: Database, color: 'text-purple-400' },
  { label: 'API Requests', used: 8500, total: 10000, icon: Zap, color: 'text-workly-accent' },
];

export default function Billing() {
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info'} | null>(null);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleDownloadInvoice = (id: string) => {
    showToast(`Downloading invoice ${id}...`, 'info');
    setTimeout(() => {
      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(24);
      doc.text('WORKLY INVOICE', 20, 25);
      
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Invoice ID: ${id}`, 20, 35);
      doc.text(`Date: Mar 1, 2026`, 20, 40);
      doc.text(`Status: PAID`, 20, 45);
      
      doc.setDrawColor(200);
      doc.line(20, 55, 190, 55);
      
      // Content
      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text('Description', 20, 65);
      doc.text('Pro Plan Monthly Subscription (4 Seats)', 20, 75);
      
      doc.text('Amount:', 150, 75);
      doc.text('£8.00', 175, 75);
      
      doc.line(20, 85, 190, 85);
      
      doc.setFontSize(14);
      doc.text('Total Paid:', 130, 95);
      doc.text('£8.00', 175, 95);
      
      doc.setFontSize(10);
      doc.setTextColor(150);
      doc.text('Thank you for choosing Workly.', 20, 115);
      
      doc.save(`${id}.pdf`);
      showToast(`Invoice ${id} downloaded!`, 'success');
    }, 1500);
  };

  return (
    <div className="flex h-full flex-col gap-8 p-8 overflow-y-auto custom-scrollbar animate-fade-in bg-workly-bg">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight">Billing & Plans</h2>
          <p className="text-gray-400 mt-1 font-medium">Manage your subscription, payment methods, and billing history.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-xs font-bold text-green-400 uppercase tracking-wider">Account Active</span>
          </div>
          <button className="p-2 text-gray-400 hover:text-white transition-colors cursor-pointer bg-white/5 rounded-xl border border-white/5">
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      {/* Usage Quick Stats */}
      <div className="grid grid-cols-3 gap-6">
        {USAGE.map((item, i) => (
          <div key={i} className="bg-workly-surface/30 border border-gray-800/50 rounded-[32px] p-6 shadow-xl backdrop-blur-xl group hover:border-white/10 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl bg-white/5 ${item.color}`}>
                <item.icon size={20} />
              </div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{item.label}</span>
            </div>
            <div className="flex items-end justify-between mb-3">
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-white tracking-tight">{item.used}</span>
                <span className="text-xs text-gray-500 font-medium">{item.unit || ''} / {item.total}{item.unit || ''}</span>
              </div>
              <span className="text-xs font-bold text-white">{Math.round((item.used / item.total) * 100)}%</span>
            </div>
            <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
              <div 
                className={`h-full bg-current rounded-full transition-all duration-1000 ${item.color.replace('text-', 'bg-')}`} 
                style={{ width: `${(item.used / item.total) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-8">
        {/* Plans Section - Span 2 */}
        <div className="col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white">Subscription Plans</h3>
            <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
              <span>Billed Yearly</span>
              <button className="w-10 h-5 bg-workly-accent rounded-full relative p-1 cursor-pointer">
                <div className="w-3 h-3 bg-white rounded-full absolute right-1"></div>
              </button>
              <span className="text-workly-accent">Save 20%</span>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            {PLANS.map((plan) => (
              <div 
                key={plan.id} 
                className={`relative p-6 rounded-[32px] border transition-all duration-300 group ${
                  plan.isCurrent 
                    ? 'bg-workly-accent/10 border-workly-accent/30 shadow-2xl shadow-workly-accent/5' 
                    : 'bg-workly-surface/30 border-gray-800/50 hover:border-white/10'
                }`}
              >
                {plan.isCurrent && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-workly-accent text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg shadow-workly-accent/20">
                    Current Plan
                  </div>
                )}
                <div className="mb-6">
                  <h4 className="text-lg font-bold text-white mb-1">{plan.name}</h4>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">{plan.price}</span>
                    <span className="text-xs text-gray-500 font-medium">{plan.period}</span>
                  </div>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-gray-400 font-medium">
                      <CheckCircle2 size={14} className={plan.isCurrent ? 'text-workly-accent' : 'text-gray-600'} />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button 
                  className={`w-full py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                    plan.isCurrent 
                      ? 'bg-workly-accent text-white shadow-xl shadow-workly-accent/20' 
                      : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'
                  }`}
                  onClick={() => !plan.isCurrent && showToast(`Switching to ${plan.name} plan...`, 'info')}
                >
                  {plan.isCurrent ? 'Manage Plan' : 'Upgrade'}
                </button>
              </div>
            ))}
          </div>

          {/* Billing History */}
          <div className="bg-workly-surface/30 border border-gray-800/50 rounded-[40px] overflow-hidden shadow-2xl backdrop-blur-xl">
            <div className="p-8 border-b border-gray-800/50 flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Billing History</h3>
              <button className="text-xs font-bold text-workly-accent hover:underline cursor-pointer flex items-center gap-1">
                View All Invoices <ChevronRight size={14} />
              </button>
            </div>
            <table className="w-full text-left">
              <thead>
                <tr className="text-gray-500 border-b border-gray-800/50 bg-white/[0.02]">
                  <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest">Invoice ID</th>
                  <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest">Date</th>
                  <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest">Amount</th>
                  <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest">Status</th>
                  <th className="px-8 py-4 text-right overflow-hidden"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {INVOICES.map((invoice) => (
                  <tr key={invoice.id} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="px-8 py-5 text-sm font-bold text-white">{invoice.id}</td>
                    <td className="px-8 py-5 text-sm text-gray-400 font-medium">{invoice.date}</td>
                    <td className="px-8 py-5 text-sm text-white font-bold">{invoice.amount}</td>
                    <td className="px-8 py-5">
                      <span className="px-2.5 py-1 bg-green-500/10 text-green-400 text-[10px] font-bold rounded-lg border border-green-500/20">
                        {invoice.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button 
                        onClick={() => handleDownloadInvoice(invoice.id)}
                        className="p-2.5 bg-white/5 text-gray-500 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                      >
                        <Download size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment & Settings - Span 1 */}
        <div className="space-y-8">
          {/* Payment Method */}
          <div className="bg-workly-surface/30 border border-gray-800/50 rounded-[40px] p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10 opacity-5">
              <CreditCard size={120} />
            </div>
            <h3 className="text-lg font-bold text-white mb-6 relative z-10">Payment Method</h3>
            <div className="space-y-4 relative z-10">
              <div className="p-5 rounded-3xl bg-gradient-to-br from-gray-800 to-black border border-gray-700 shadow-xl group hover:border-workly-accent/30 transition-all cursor-pointer">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-10 h-6 bg-white/10 rounded flex items-center justify-center">
                    <div className="flex -space-x-1">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <div className="w-3 h-3 rounded-full bg-orange-500 opacity-80"></div>
                    </div>
                  </div>
                  <ShieldCheck size={18} className="text-green-400" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-mono text-white tracking-widest underline decoration-white/10 underline-offset-4">•••• •••• •••• 4242</p>
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Expires 12/28</p>
                </div>
              </div>
              <button 
                onClick={() => showToast('Opening payment gateway...', 'info')}
                className="w-full py-4 border-2 border-dashed border-gray-800 hover:border-workly-accent/30 hover:bg-white/5 rounded-3xl flex items-center justify-center gap-2 text-sm font-bold text-gray-500 hover:text-white transition-all cursor-pointer"
              >
                <Plus size={18} />
                Add New Method
              </button>
            </div>
          </div>

          {/* Billing Contact */}
          <div className="bg-workly-surface/30 border border-gray-800/50 rounded-[40px] p-8 shadow-2xl backdrop-blur-xl">
            <h3 className="text-lg font-bold text-white mb-6">Billing Info</h3>
            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Billing Email</label>
                <div className="px-4 py-3 bg-white/5 border border-gray-800 rounded-2xl text-sm text-white font-medium">finance@workly.com</div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Tax ID / VAT</label>
                <div className="px-4 py-3 bg-white/5 border border-gray-800 rounded-2xl text-sm text-gray-500 italic">Not set</div>
              </div>
              <button 
                onClick={() => showToast('Updating billing info...', 'info')}
                className="w-full py-3 bg-white text-black font-bold text-xs rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer shadow-lg shadow-white/5"
              >
                Update Details
              </button>
            </div>
          </div>

          {/* Security Alert */}
          <div className="p-6 bg-workly-accent/5 border border-workly-accent/20 rounded-[32px] flex gap-4">
            <AlertCircle className="text-workly-accent shrink-0" size={20} />
            <div>
              <p className="text-xs font-bold text-white mb-1">Upcoming Renewal</p>
              <p className="text-[10px] text-gray-400 leading-relaxed">Your Pro plan will renew automatically on <span className="text-white font-bold">April 1, 2026</span> for £8.00.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-4 border-t border-gray-800/50 pt-8 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button className="text-[10px] font-bold text-gray-500 hover:text-white uppercase tracking-widest cursor-pointer flex items-center gap-1.5">
            Privacy Policy <ExternalLink size={10} />
          </button>
          <button className="text-[10px] font-bold text-gray-500 hover:text-white uppercase tracking-widest cursor-pointer flex items-center gap-1.5">
            Terms of Service <ExternalLink size={10} />
          </button>
          <button className="text-[10px] font-bold text-gray-500 hover:text-white uppercase tracking-widest cursor-pointer flex items-center gap-1.5">
            Help Center <ExternalLink size={10} />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <Globe size={14} className="text-gray-500" />
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">English (US)</span>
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
    </div>
  );
}

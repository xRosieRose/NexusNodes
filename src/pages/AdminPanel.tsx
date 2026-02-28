import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Package, 
  CreditCard, 
  Settings, 
  Plus, 
  Edit2, 
  Trash2, 
  Search,
  Check,
  X,
  ExternalLink,
  ShieldAlert,
  Activity,
  Cpu,
  Database,
  Globe,
  Server
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Plan, UserProfile, BillingRecord } from '../types';
import { cn } from '../lib/utils';
import { io, Socket } from 'socket.io-client';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface SystemStats {
  cpu: {
    current: string;
    cores: string[];
  };
  memory: {
    total: string;
    used: string;
    percent: string;
  };
  network: {
    rx: string;
    tx: string;
  };
  uptime: number;
}

export function AdminPanel() {
  const [activeTab, setActiveTab] = useState<'plans' | 'billing' | 'users' | 'social' | 'health' | 'landing'>('plans');
  const [plans, setPlans] = useState<Plan[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [billing, setBilling] = useState<BillingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [cpuHistory, setCpuHistory] = useState<{name: string, load: number}[]>([]);
  const socketRef = useRef<Socket | null>(null);

  const [isEditingPlan, setIsEditingPlan] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Partial<Plan> | null>(null);

  const [landingConfig, setLandingConfig] = useState({
    hero_image: '',
    character_image: '',
    hero_title: '',
    hero_subtitle: '',
    features_title: '',
    features_subtitle: '',
    why_choose_title: '',
    why_choose_subtitle: '',
    cta_title: '',
    cta_subtitle: ''
  });

  const [socialLinks, setSocialLinks] = useState({
    discord: '',
    twitter: '',
    instagram: '',
    youtube: '',
    email: ''
  });

  useEffect(() => {
    fetchData();

    if (activeTab === 'health') {
      socketRef.current = io();
      socketRef.current.on('system-stats', (newStats: SystemStats) => {
        setStats(newStats);
        setCpuHistory(prev => {
          const newData = [...prev, { 
            name: new Date().toLocaleTimeString([], { second: '2-digit' }), 
            load: parseFloat(newStats.cpu.current) 
          }];
          return newData.slice(-30);
        });
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'plans') {
        const { data } = await supabase.from('plans').select('*');
        setPlans(data || []);
      } else if (activeTab === 'users') {
        const { data } = await supabase.from('profiles').select('*');
        setUsers(data || []);
      } else if (activeTab === 'billing') {
        const { data } = await supabase.from('billing').select('*, profiles(email)').order('created_at', { ascending: false });
        setBilling(data || []);
      } else if (activeTab === 'landing') {
        const { data } = await supabase.from('landing_config').select('*');
        if (data) setLandingConfig(data);
      } else if (activeTab === 'social') {
        const { data } = await supabase.from('social_links').select('*');
        if (data) setSocialLinks(data);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;

    try {
      if (editingPlan.id) {
        const { error } = await supabase.from('plans').update(editingPlan).eq('id', editingPlan.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('plans').insert([editingPlan]);
        if (error) throw error;
      }
      setIsEditingPlan(false);
      setEditingPlan(null);
      fetchData();
    } catch (err) {
      alert('Error saving plan');
    }
  };

  const handleDeletePlan = async (id: string) => {
    if (!confirm('Are you sure you want to delete this plan?')) return;
    try {
      const { error } = await supabase.from('plans').delete().eq('id', id);
      if (error) throw error;
      fetchData();
    } catch (err) {
      alert('Error deleting plan');
    }
  };

  const updateBillingStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('billing')
        .update({ status })
        .eq('id', id);
      if (error) throw error;
      fetchData();
    } catch (err) {
      alert('Error updating status');
    }
  };

  const handleSaveLanding = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('landing_config').update(landingConfig);
      if (error) throw error;
      alert('Landing page updated successfully');
    } catch (err) {
      alert('Error updating landing page');
    }
  };

  const handleSaveSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('social_links').update(socialLinks);
      if (error) throw error;
      alert('Social links updated successfully');
    } catch (err) {
      alert('Error updating social links');
    }
  };

  const updateUserStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase.from('profiles').update({ status }).eq('id', id);
      if (error) throw error;
      fetchData();
    } catch (err) {
      alert('Error updating user status');
    }
  };

  const handleResetDatabase = () => {
    if (!confirm('This will reset all plans, billing, and landing config to defaults. Continue?')) return;
    localStorage.removeItem('nexus_nodes_mock_plans');
    localStorage.removeItem('nexus_nodes_mock_billing');
    localStorage.removeItem('nexus_nodes_mock_landing');
    window.location.reload();
  };

  const tabs = [
    { id: 'plans', label: 'Plan Management', icon: <Package className="w-5 h-5" /> },
    { id: 'billing', label: 'Billing Tracking', icon: <CreditCard className="w-5 h-5" /> },
    { id: 'users', label: 'User Management', icon: <Users className="w-5 h-5" /> },
    { id: 'landing', label: 'Landing Page', icon: <Globe className="w-5 h-5" /> },
    { id: 'health', label: 'System Health', icon: <Activity className="w-5 h-5" /> },
    { id: 'social', label: 'Social Links', icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <div className="pt-32 pb-24 min-h-screen bg-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12">
          <div>
            <h1 className="text-5xl font-black tracking-tighter mb-2 bg-gradient-to-r from-white to-white/40 bg-clip-text text-transparent">
              Admin Control Panel
            </h1>
            <p className="text-gray-500 font-medium">Infrastructure management & node monitoring.</p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Nav */}
          <div className="lg:w-72 space-y-6">
            <div>
              <div className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] mb-4 px-6">Management</div>
              <div className="space-y-2">
                {tabs.slice(0, 4).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={cn(
                      "w-full flex items-center space-x-4 px-6 py-5 rounded-2xl transition-all font-bold text-sm uppercase tracking-widest",
                      activeTab === tab.id 
                        ? "bg-white text-black shadow-[0_0_30px_rgba(255,255,255,0.2)]" 
                        : "text-gray-500 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] mb-4 px-6">System</div>
              <div className="space-y-2">
                {tabs.slice(4).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={cn(
                      "w-full flex items-center space-x-4 px-6 py-5 rounded-2xl transition-all font-bold text-sm uppercase tracking-widest",
                      activeTab === tab.id 
                        ? "bg-white text-black shadow-[0_0_30px_rgba(255,255,255,0.2)]" 
                        : "text-gray-500 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
                <button
                  onClick={handleResetDatabase}
                  className="w-full flex items-center space-x-4 px-6 py-5 rounded-2xl transition-all font-bold text-sm uppercase tracking-widest text-red-500 hover:bg-red-500/10"
                >
                  <ShieldAlert className="w-5 h-5" />
                  <span>Reset Database</span>
                </button>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-grow">
            <div className="glass rounded-[2.5rem] border-white/5 overflow-hidden bg-gradient-to-b from-white/[0.02] to-transparent">
              {activeTab === 'plans' && (
                <div className="p-10">
                  <div className="flex justify-between items-center mb-10">
                    <h3 className="text-3xl font-black tracking-tight">Plans</h3>
                    {!isEditingPlan && (
                      <button 
                        onClick={() => {
                          setEditingPlan({ name: '', price_monthly: 0, ram: '', cpu: '', disk: '', image_url: 'https://picsum.photos/seed/node/400/300', billing_url: '' });
                          setIsEditingPlan(true);
                        }}
                        className="bg-white text-black px-8 py-3 rounded-xl font-black text-sm uppercase tracking-widest flex items-center space-x-2 hover:bg-gray-200 transition-all"
                      >
                        <Plus className="w-5 h-5" />
                        <span>Add Plan</span>
                      </button>
                    )}
                  </div>

                  {isEditingPlan ? (
                    <motion.form 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      onSubmit={handleSavePlan} 
                      className="bg-white/[0.03] p-8 rounded-3xl border border-white/10 space-y-6"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Plan Name</label>
                          <input 
                            required
                            type="text" 
                            value={editingPlan?.name || ''} 
                            onChange={e => setEditingPlan({...editingPlan, name: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-white transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Monthly Price (₹)</label>
                          <input 
                            required
                            type="number" 
                            value={editingPlan?.price_monthly || 0} 
                            onChange={e => setEditingPlan({...editingPlan, price_monthly: parseInt(e.target.value)})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-white transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">RAM (e.g. 4GB)</label>
                          <input 
                            required
                            type="text" 
                            value={editingPlan?.ram || ''} 
                            onChange={e => setEditingPlan({...editingPlan, ram: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-white transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">CPU (e.g. 2 vCPU)</label>
                          <input 
                            required
                            type="text" 
                            value={editingPlan?.cpu || ''} 
                            onChange={e => setEditingPlan({...editingPlan, cpu: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-white transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Storage (e.g. 20GB NVMe)</label>
                          <input 
                            required
                            type="text" 
                            value={editingPlan?.disk || ''} 
                            onChange={e => setEditingPlan({...editingPlan, disk: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-white transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Image URL</label>
                          <input 
                            required
                            type="text" 
                            value={editingPlan?.image_url || ''} 
                            onChange={e => setEditingPlan({...editingPlan, image_url: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-white transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Billing Redirect URL</label>
                          <input 
                            required
                            type="text" 
                            value={editingPlan?.billing_url || ''} 
                            onChange={e => setEditingPlan({...editingPlan, billing_url: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-white transition-all"
                            placeholder="https://billing.nexusnodes.com/..."
                          />
                        </div>
                      </div>
                      <div className="flex space-x-4">
                        <button type="submit" className="flex-grow bg-white text-black py-4 rounded-xl font-black text-sm uppercase tracking-widest hover:bg-gray-200 transition-all">
                          {editingPlan?.id ? 'Update Plan' : 'Create Plan'}
                        </button>
                        <button 
                          type="button" 
                          onClick={() => { setIsEditingPlan(false); setEditingPlan(null); }}
                          className="px-8 bg-white/5 text-white py-4 rounded-xl font-black text-sm uppercase tracking-widest hover:bg-white/10 transition-all border border-white/10"
                        >
                          Cancel
                        </button>
                      </div>
                    </motion.form>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {plans.map((plan) => (
                        <div key={plan.id} className="bg-white/[0.03] p-8 rounded-3xl border border-white/5 flex items-center justify-between group hover:bg-white/[0.05] transition-all">
                          <div className="flex items-center space-x-6">
                            <img src={plan.image_url} className="w-16 h-16 rounded-2xl object-cover grayscale group-hover:grayscale-0 transition-all" referrerPolicy="no-referrer" />
                            <div>
                              <div className="font-black text-lg tracking-tight">{plan.name}</div>
                              <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-1">₹{plan.price_monthly}/mo • {plan.ram} RAM</div>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button 
                              onClick={() => { setEditingPlan(plan); setIsEditingPlan(true); }}
                              className="p-3 hover:bg-white/10 rounded-xl transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeletePlan(plan.id)}
                              className="p-3 hover:bg-red-500/20 text-red-500 rounded-xl transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'billing' && (
                <div className="p-10">
                  <h3 className="text-3xl font-black tracking-tight mb-10">Billing Tracking</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] font-bold text-gray-500 uppercase tracking-widest border-b border-white/5">
                          <th className="px-8 py-6">User Identity</th>
                          <th className="px-8 py-6">Service</th>
                          <th className="px-8 py-6">Amount</th>
                          <th className="px-8 py-6">Status</th>
                          <th className="px-8 py-6">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {billing.map((item: any) => (
                          <tr key={item.id} className="text-sm group hover:bg-white/[0.02] transition-colors">
                            <td className="px-8 py-6 font-bold text-white">{item.profiles?.email}</td>
                            <td className="px-8 py-6 text-gray-400">Node #{item.plan_id}</td>
                            <td className="px-8 py-6 font-mono">₹{item.amount.toLocaleString()}</td>
                            <td className="px-8 py-6">
                              <span className={cn(
                                "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                                item.status === 'purchased' ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" :
                                item.status === 'pending' ? "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20" :
                                "bg-red-500/10 text-red-500 border border-red-500/20"
                              )}>
                                {item.status}
                              </span>
                            </td>
                            <td className="px-8 py-6">
                              <div className="flex space-x-3">
                                <button onClick={() => updateBillingStatus(item.id, 'purchased')} className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-xl hover:bg-emerald-500/20 transition-all"><Check className="w-4 h-4" /></button>
                                <button onClick={() => updateBillingStatus(item.id, 'cancelled')} className="p-2.5 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500/20 transition-all"><X className="w-4 h-4" /></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'users' && (
                <div className="p-10">
                  <h3 className="text-3xl font-black tracking-tight mb-10">User Management</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {users.map((u) => (
                      <div key={u.id} className="bg-white/[0.03] p-8 rounded-3xl border border-white/5 flex items-center justify-between group hover:bg-white/[0.05] transition-all">
                        <div className="flex items-center space-x-6">
                          <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center font-black text-xl border border-white/10">
                            {u.email[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="font-black text-lg tracking-tight">{u.email}</div>
                            <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-1">Role: {u.role} • Status: {u.status}</div>
                          </div>
                        </div>
                        <div className="flex space-x-3">
                          <button 
                            onClick={() => updateUserStatus(u.id, u.status === 'active' ? 'suspended' : 'active')}
                            className={cn(
                              "px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                              u.status === 'active' ? "bg-red-500/10 text-red-500 hover:bg-red-500/20" : "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                            )}
                          >
                            {u.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                          <button className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">Reset</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'landing' && (
                <div className="p-10">
                  <h3 className="text-3xl font-black tracking-tight mb-10">Landing Page Editor</h3>
                  <form onSubmit={handleSaveLanding} className="max-w-4xl space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <h4 className="text-sm font-black uppercase tracking-widest text-white/40">Hero Section</h4>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">Hero Title</label>
                          <input 
                            type="text" 
                            value={landingConfig.hero_title}
                            onChange={e => setLandingConfig({...landingConfig, hero_title: e.target.value})}
                            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-white transition-all font-medium text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">Hero Subtitle</label>
                          <textarea 
                            value={landingConfig.hero_subtitle}
                            onChange={e => setLandingConfig({...landingConfig, hero_subtitle: e.target.value})}
                            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-white transition-all font-medium text-sm h-32"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">Hero Background Image URL</label>
                          <input 
                            type="text" 
                            value={landingConfig.hero_image}
                            onChange={e => setLandingConfig({...landingConfig, hero_image: e.target.value})}
                            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-white transition-all font-medium text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">Hero Character Image URL</label>
                          <input 
                            type="text" 
                            value={landingConfig.character_image}
                            onChange={e => setLandingConfig({...landingConfig, character_image: e.target.value})}
                            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-white transition-all font-medium text-sm"
                          />
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h4 className="text-sm font-black uppercase tracking-widest text-white/40">Features & Why Choose</h4>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">Features Title</label>
                          <input 
                            type="text" 
                            value={landingConfig.features_title}
                            onChange={e => setLandingConfig({...landingConfig, features_title: e.target.value})}
                            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-white transition-all font-medium text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">Features Subtitle</label>
                          <input 
                            type="text" 
                            value={landingConfig.features_subtitle}
                            onChange={e => setLandingConfig({...landingConfig, features_subtitle: e.target.value})}
                            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-white transition-all font-medium text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">Why Choose Title</label>
                          <input 
                            type="text" 
                            value={landingConfig.why_choose_title}
                            onChange={e => setLandingConfig({...landingConfig, why_choose_title: e.target.value})}
                            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-white transition-all font-medium text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">Why Choose Subtitle</label>
                          <input 
                            type="text" 
                            value={landingConfig.why_choose_subtitle}
                            onChange={e => setLandingConfig({...landingConfig, why_choose_subtitle: e.target.value})}
                            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-white transition-all font-medium text-sm"
                          />
                        </div>
                        <h4 className="text-sm font-black uppercase tracking-widest text-white/40 pt-4">Call to Action</h4>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">CTA Title</label>
                          <input 
                            type="text" 
                            value={landingConfig.cta_title}
                            onChange={e => setLandingConfig({...landingConfig, cta_title: e.target.value})}
                            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-white transition-all font-medium text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">CTA Subtitle</label>
                          <input 
                            type="text" 
                            value={landingConfig.cta_subtitle}
                            onChange={e => setLandingConfig({...landingConfig, cta_subtitle: e.target.value})}
                            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-white transition-all font-medium text-sm"
                          />
                        </div>
                      </div>
                    </div>
                    <button type="submit" className="w-full bg-white text-black py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-200 transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)]">
                      Update Landing Page Configuration
                    </button>
                  </form>
                </div>
              )}

              {activeTab === 'health' && (
                <div className="p-10">
                  <div className="flex justify-between items-center mb-10">
                    <h3 className="text-3xl font-black tracking-tight">System Health</h3>
                    <div className="flex items-center space-x-3 px-4 py-2 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                      <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Live Monitoring</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
                    <HealthStat 
                      icon={<Cpu />} 
                      label="CPU Load" 
                      value={stats ? `${stats.cpu.current}%` : '0%'} 
                      progress={stats ? parseFloat(stats.cpu.current) : 0}
                    />
                    <HealthStat 
                      icon={<Database />} 
                      label="RAM Usage" 
                      value={stats ? `${stats.memory.percent}%` : '0%'} 
                      progress={stats ? parseFloat(stats.memory.percent) : 0}
                    />
                    <HealthStat 
                      icon={<Globe />} 
                      label="Network Load" 
                      value={stats ? `${stats.network.rx} MB/s` : '0 MB/s'} 
                      progress={stats ? Math.min(parseFloat(stats.network.rx) * 10, 100) : 0}
                    />
                  </div>

                  <div className="glass p-8 rounded-[2rem] border-white/5 h-80">
                    <h4 className="text-sm font-black uppercase tracking-widest text-gray-500 mb-6">CPU Load History (Real-time)</h4>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={cpuHistory}>
                        <defs>
                          <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ffffff" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#ffffff" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                        <XAxis dataKey="name" hide />
                        <YAxis stroke="#333" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #ffffff10', borderRadius: '12px' }}
                          itemStyle={{ color: '#fff' }}
                        />
                        <Area type="monotone" dataKey="load" stroke="#fff" fillOpacity={1} fill="url(#colorCpu)" strokeWidth={3} isAnimationActive={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {activeTab === 'social' && (
                <div className="p-10">
                  <h3 className="text-3xl font-black tracking-tight mb-10">Social Links Editor</h3>
                  <form onSubmit={handleSaveSocial} className="max-w-md space-y-8">
                    {Object.keys(socialLinks).map((key) => (
                      <div key={key}>
                        <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">{key} URL</label>
                        <input 
                          type="text" 
                          value={(socialLinks as any)[key]}
                          onChange={e => setSocialLinks({...socialLinks, [key]: e.target.value})}
                          className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-white transition-all font-medium text-sm"
                          placeholder={`https://${key.toLowerCase()}.com/...`}
                        />
                      </div>
                    ))}
                    <button type="submit" className="w-full bg-white text-black py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-200 transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)]">
                      Save Configuration
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HealthStat({ icon, label, value, progress }: any) {
  return (
    <div className="bg-white/[0.03] p-8 rounded-3xl border border-white/5">
      <div className="flex items-center space-x-4 mb-6">
        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-gray-400">
          {React.cloneElement(icon, { className: 'w-5 h-5' })}
        </div>
        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{label}</span>
      </div>
      <div className="text-4xl font-black tracking-tighter mb-6">{value}</div>
      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="bg-white h-full shadow-[0_0_15px_rgba(255,255,255,0.5)]"
        />
      </div>
    </div>
  );
}

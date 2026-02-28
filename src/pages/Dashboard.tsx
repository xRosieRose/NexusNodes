import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Server, 
  CreditCard, 
  Ticket, 
  Bell, 
  TrendingUp, 
  ChevronRight, 
  Zap,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Activity,
  Cpu,
  Database,
  Globe
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { BillingRecord } from '../types';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { io, Socket } from 'socket.io-client';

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

export function Dashboard() {
  const { user, profile } = useAuth();
  const [billing, setBilling] = useState<BillingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [networkHistory, setNetworkHistory] = useState<{name: string, rx: number, tx: number}[]>([]);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (user) {
      fetchBilling();
    }

    // Connect to WebSocket for real-time stats
    socketRef.current = io();
    
    socketRef.current.on('system-stats', (newStats: SystemStats) => {
      setStats(newStats);
      setNetworkHistory(prev => {
        const newData = [...prev, { 
          name: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), 
          rx: parseFloat(newStats.network.rx),
          tx: parseFloat(newStats.network.tx)
        }];
        return newData.slice(-20); // Keep last 20 points
      });
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user]);

  const fetchBilling = async () => {
    try {
      const { data, error } = await supabase
        .from('billing')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBilling(data || []);
    } catch (err) {
      console.error('Error fetching billing:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatUptime = (seconds: number) => {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${d}d ${h}h ${m}m`;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'purchased': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'cancelled': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="pt-32 pb-24 min-h-screen bg-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-5xl font-black tracking-tighter mb-2 bg-gradient-to-r from-white to-white/40 bg-clip-text text-transparent">
              Control Center
            </h1>
            <p className="text-gray-500 font-medium">Monitoring node: <span className="text-white">Asia-East-1 (Production)</span></p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-6 md:mt-0 flex items-center space-x-4"
          >
            <div className="glass px-6 py-3 rounded-2xl border-white/5 flex items-center space-x-4">
              <div className="relative">
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                <div className="absolute inset-0 w-3 h-3 bg-emerald-500 rounded-full animate-ping"></div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Uptime</div>
                <div className="text-sm font-black text-white">{stats ? formatUptime(stats.uptime) : 'Calculating...'}</div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Real-time Stats Row */}
          <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
              title="CPU Load" 
              value={stats ? `${stats.cpu.current}%` : '0%'} 
              icon={<Cpu className="w-6 h-6" />}
              progress={stats ? parseFloat(stats.cpu.current) : 0}
              color="white"
            />
            <StatCard 
              title="Memory" 
              value={stats ? `${stats.memory.used}GB` : '0GB'} 
              subtitle={stats ? `of ${stats.memory.total}GB` : ''}
              icon={<Database className="w-6 h-6" />}
              progress={stats ? parseFloat(stats.memory.percent) : 0}
              color="white"
            />
            <StatCard 
              title="Network In" 
              value={stats ? `${stats.network.rx}` : '0.00'} 
              subtitle="MB/s"
              icon={<Globe className="w-6 h-6" />}
              progress={stats ? Math.min(parseFloat(stats.network.rx) * 10, 100) : 0}
              color="white"
            />
            <StatCard 
              title="Network Out" 
              value={stats ? `${stats.network.tx}` : '0.00'} 
              subtitle="MB/s"
              icon={<Activity className="w-6 h-6" />}
              progress={stats ? Math.min(parseFloat(stats.network.tx) * 10, 100) : 0}
              color="white"
            />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            {/* Real-time Graph */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass p-8 rounded-[2.5rem] border-white/5 bg-gradient-to-b from-white/[0.02] to-transparent"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-black tracking-tight">Live Throughput</h3>
                  <p className="text-sm text-gray-500">Real-time network I/O monitoring</p>
                </div>
                <div className="flex space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-white"></div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Download</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-white/20"></div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Upload</span>
                  </div>
                </div>
              </div>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={networkHistory}>
                    <defs>
                      <linearGradient id="colorRx" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ffffff" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#ffffff" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      stroke="#333" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis 
                      stroke="#333" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(value) => `${value}MB`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(10, 10, 10, 0.9)', 
                        border: '1px solid rgba(255, 255, 255, 0.1)', 
                        borderRadius: '16px',
                        backdropFilter: 'blur(10px)'
                      }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="rx" 
                      stroke="#fff" 
                      fillOpacity={1} 
                      fill="url(#colorRx)" 
                      strokeWidth={3} 
                      isAnimationActive={false}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="tx" 
                      stroke="rgba(255,255,255,0.2)" 
                      fill="transparent" 
                      strokeWidth={2} 
                      strokeDasharray="5 5"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Billing Section */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-[2.5rem] border-white/5 overflow-hidden"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between">
                <h3 className="text-2xl font-black tracking-tight">Financial Records</h3>
                <button className="text-xs font-bold text-gray-500 hover:text-white transition-colors uppercase tracking-widest">Export CSV</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] font-bold text-gray-500 uppercase tracking-widest border-b border-white/5">
                      <th className="px-8 py-6">Service Plan</th>
                      <th className="px-8 py-6">Transaction</th>
                      <th className="px-8 py-6">Timestamp</th>
                      <th className="px-8 py-6">Verification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {billing.length > 0 ? billing.map((item) => (
                      <tr key={item.id} className="text-sm group hover:bg-white/[0.02] transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center font-bold text-xs">
                              {item.plan_id}
                            </div>
                            <span className="font-bold">Nexus Node #{item.id.slice(0, 4)}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6 font-mono text-white">₹{item.amount.toLocaleString()}</td>
                        <td className="px-8 py-6 text-gray-500">{new Date(item.created_at).toLocaleDateString()}</td>
                        <td className="px-8 py-6">
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(item.status)}
                            <span className="text-xs font-bold uppercase tracking-widest">{item.status}</span>
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={4} className="px-8 py-20 text-center">
                          <div className="flex flex-col items-center opacity-20">
                            <CreditCard className="w-12 h-12 mb-4" />
                            <p className="text-sm font-bold uppercase tracking-widest">No transactions recorded</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Quick Actions */}
            <div className="glass p-8 rounded-[2.5rem] border-white/5">
              <h3 className="text-xl font-black mb-6 tracking-tight">Operations</h3>
              <div className="space-y-3">
                {profile?.role === 'admin' && (
                  <Link to="/admin" className="w-full flex items-center justify-between p-5 bg-white text-black rounded-2xl hover:bg-gray-200 transition-all group border border-white/5 mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-black/5 rounded-xl flex items-center justify-center">
                        <LayoutDashboard className="w-5 h-5" />
                      </div>
                      <span className="font-black text-sm tracking-tight uppercase">Admin Panel</span>
                    </div>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                )}
                <ActionButton icon={<Ticket />} label="Support Portal" />
                <ActionButton icon={<Server />} label="Deploy Instance" />
                <ActionButton icon={<Zap />} label="Turbo Boost" />
              </div>
            </div>

            {/* Active Node Info */}
            <div className="glass p-8 rounded-[2.5rem] border-white/5 bg-gradient-to-br from-emerald-500/10 to-transparent">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-black tracking-tight">Active Node</h3>
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 font-bold uppercase tracking-widest">IP Address</span>
                  <span className="text-white font-mono">157.245.122.84</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 font-bold uppercase tracking-widest">OS</span>
                  <span className="text-white">Ubuntu 22.04 LTS</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 font-bold uppercase tracking-widest">Region</span>
                  <span className="text-white">Mumbai, IN</span>
                </div>
              </div>
              <button className="w-full mt-8 py-4 bg-white text-black rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all">
                Access Terminal
              </button>
            </div>

            {/* Notifications */}
            <div className="glass p-8 rounded-[2.5rem] border-white/5">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black tracking-tight">Feed</h3>
                <Bell className="w-5 h-5 text-gray-500" />
              </div>
              <div className="space-y-8">
                <NotificationItem 
                  title="Security Patch" 
                  desc="Kernel update applied successfully." 
                  time="2m ago"
                  active
                />
                <NotificationItem 
                  title="Backup Complete" 
                  desc="Daily snapshot stored in S3." 
                  time="1h ago"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon, progress, color }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass p-8 rounded-[2rem] border-white/5 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
        {icon}
      </div>
      <div className="relative z-10">
        <div className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-4">{title}</div>
        <div className="flex items-baseline space-x-2 mb-6">
          <div className="text-4xl font-black tracking-tighter text-white">{value}</div>
          {subtitle && <div className="text-xs font-bold text-gray-500">{subtitle}</div>}
        </div>
        <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="bg-white h-full shadow-[0_0_15px_rgba(255,255,255,0.5)]"
          />
        </div>
      </div>
    </motion.div>
  );
}

function ActionButton({ icon, label }: any) {
  return (
    <button className="w-full flex items-center justify-between p-5 bg-white/[0.03] rounded-2xl hover:bg-white/[0.08] transition-all group border border-white/5">
      <div className="flex items-center space-x-4">
        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all">
          {React.cloneElement(icon, { className: 'w-5 h-5' })}
        </div>
        <span className="font-bold text-sm tracking-tight">{label}</span>
      </div>
      <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-white transition-colors" />
    </button>
  );
}

function NotificationItem({ title, desc, time, active }: any) {
  return (
    <div className="flex space-x-4">
      <div className={cn(
        "w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0",
        active ? "bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]" : "bg-white/10"
      )}></div>
      <div className="flex-grow">
        <div className="flex items-center justify-between mb-1">
          <div className="text-xs font-bold text-white">{title}</div>
          <div className="text-[10px] text-gray-600 font-bold uppercase">{time}</div>
        </div>
        <div className="text-[11px] text-gray-500 leading-relaxed">{desc}</div>
      </div>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}

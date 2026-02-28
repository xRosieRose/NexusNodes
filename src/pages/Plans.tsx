import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Zap, Info, ChevronRight, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { supabase } from '../lib/supabase';
import { Plan } from '../types';

import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export function Plans() {
  const { isAdmin } = useAuth();
  const [isYearly, setIsYearly] = useState(false);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('plans').select('*');
      if (error) throw error;
      setPlans(data || []);
    } catch (err) {
      console.error('Error fetching plans:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculatePrice = (monthlyPrice: number) => {
    if (isYearly) {
      return Math.floor(monthlyPrice * 0.75); // 25% discount
    }
    return monthlyPrice;
  };

  return (
    <div className="pt-32 pb-24 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6">Choose Your Power</h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            Scalable Minecraft hosting for every stage of your community.
          </p>

          {isAdmin && (
            <div className="mb-12">
              <Link to="/admin" className="bg-white text-black px-8 py-3 rounded-xl font-black text-sm uppercase tracking-widest hover:bg-gray-200 transition-all">
                Edit Plans
              </Link>
            </div>
          )}

          {/* Toggle */}
          <div className="flex items-center justify-center space-x-4">
            <span className={cn("text-sm font-bold transition-colors", !isYearly ? "text-white" : "text-gray-500")}>Monthly</span>
            <button 
              onClick={() => setIsYearly(!isYearly)}
              className="w-14 h-8 bg-brand-light-gray rounded-full relative p-1 transition-colors"
            >
              <motion.div 
                animate={{ x: isYearly ? 24 : 0 }}
                className="w-6 h-6 bg-white rounded-full"
              />
            </button>
            <span className={cn("text-sm font-bold transition-colors", isYearly ? "text-white" : "text-gray-500")}>
              Yearly <span className="text-emerald-500 ml-1">(Save 25%)</span>
            </span>
          </div>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-white animate-spin opacity-20" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {plans.map((plan, i) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="group relative"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-b from-white/20 to-transparent rounded-3xl blur opacity-0 group-hover:opacity-100 transition duration-500"></div>
                <div className="relative glass rounded-3xl overflow-hidden border-white/5 group-hover:border-white/20 transition-all duration-500 flex flex-col h-full">
                  {/* Plan Image Header */}
                  <div className="h-48 relative overflow-hidden">
                    <img 
                      src={plan.image_url} 
                      alt={plan.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className={cn("absolute inset-0 bg-gradient-to-t from-brand-dark to-transparent opacity-80")}></div>
                    <div className="absolute bottom-4 left-6">
                      <h3 className="text-2xl font-black tracking-tighter">{plan.name}</h3>
                    </div>
                    <div className="absolute top-4 right-6">
                      <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-lg flex items-center justify-center border border-white/20">
                        <Zap className="w-5 h-5 text-white" />
                      </div>
                    </div>
                  </div>

                  <div className="p-8 flex-grow">
                    <div className="flex items-baseline mb-8">
                      <span className="text-4xl font-black tracking-tighter">₹{calculatePrice(plan.price_monthly)}</span>
                      <span className="text-gray-500 ml-2">/ {isYearly ? 'year' : 'month'}</span>
                    </div>

                    <ul className="space-y-4 mb-8">
                      <li className="flex items-center text-sm text-gray-300">
                        <Check className="w-4 h-4 mr-3 text-emerald-500" />
                        <span className="font-bold mr-2">{plan.ram}</span> RAM
                      </li>
                      <li className="flex items-center text-sm text-gray-300">
                        <Check className="w-4 h-4 mr-3 text-emerald-500" />
                        <span className="font-bold mr-2">{plan.cpu}</span>
                      </li>
                      <li className="flex items-center text-sm text-gray-300">
                        <Check className="w-4 h-4 mr-3 text-emerald-500" />
                        <span className="font-bold mr-2">{plan.disk}</span>
                      </li>
                      <li className="flex items-center text-sm text-gray-300">
                        <Check className="w-4 h-4 mr-3 text-emerald-500" />
                        Ryzen 9™ Performance
                      </li>
                      <li className="flex items-center text-sm text-gray-300">
                        <Check className="w-4 h-4 mr-3 text-emerald-500" />
                        1x Free Backup
                      </li>
                      <li className="flex items-center text-sm text-gray-300">
                        <Check className="w-4 h-4 mr-3 text-emerald-500" />
                        Asia, USA Locations
                      </li>
                    </ul>

                    <button 
                      onClick={() => {
                        if (plan.billing_url) {
                          window.open(plan.billing_url, '_blank');
                        } else {
                          alert('Billing panel for this plan is coming soon!');
                        }
                      }}
                      className="w-full py-4 bg-white text-black rounded-2xl font-black text-lg hover:bg-gray-200 transition-all active:scale-95 flex items-center justify-center"
                    >
                      Checkout
                      <ChevronRight className="ml-2 w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="mt-20 text-center p-12 glass rounded-[3rem] border-white/5"
        >
          <p className="text-gray-400 mb-6 font-medium">Built for performance, stability, and high-throughput workloads.</p>
          <div className="flex items-center justify-center space-x-2 text-white font-bold text-lg">
            <span>➜ Create a ticket to purchase.</span>
          </div>
          <div className="mt-4 text-gray-500 text-sm">— Team Nexus</div>
        </motion.div>
      </div>
    </div>
  );
}

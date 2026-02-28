import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Cpu, Globe, Shield, Zap, ChevronRight, Star, Users, Server, Database, HardDrive, Clock, Headphones, LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { supabase } from '../lib/supabase';

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

const stagger = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true },
  transition: { staggerChildren: 0.1 }
};

export function Home() {
  const [landingConfig, setLandingConfig] = useState({
    hero_image: "https://picsum.photos/seed/minecraft-landscape/1920/1080?blur=2",
    character_image: "https://picsum.photos/seed/minecraft-character/800/800",
    hero_title: "Next-Gen Minecraft Hosting",
    hero_subtitle: "Powerful. Stable. Built for serious servers. Experience zero lag with our Ryzen 9™ powered infrastructure.",
    features_title: "Advanced Features",
    features_subtitle: "For Serious Owners.",
    why_choose_title: "Why Choose NexusNodes?",
    why_choose_subtitle: "We provide the hardware and network you need to build the next big Minecraft community.",
    cta_title: "Ready to Start Your Journey?",
    cta_subtitle: "Join NexusNodes today and build the Minecraft server of your dreams with the best hardware in the industry."
  });

  useEffect(() => {
    const fetchLanding = async () => {
      const { data } = await supabase.from('landing_config').select('*');
      if (data) setLandingConfig(data);
    };
    fetchLanding();
  }, []);

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-20">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src={landingConfig.hero_image} 
            alt="Minecraft Landscape" 
            className="w-full h-full object-cover opacity-30"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-black via-brand-black/80 to-brand-black"></div>
        </div>

        {/* Animated Particles (Simplified) */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full opacity-20"
              initial={{ 
                x: Math.random() * 100 + "%", 
                y: Math.random() * 100 + "%" 
              }}
              animate={{ 
                y: [null, "-20%"],
                opacity: [0.2, 0.5, 0.2]
              }}
              transition={{ 
                duration: Math.random() * 10 + 10, 
                repeat: Infinity, 
                ease: "linear" 
              }}
            />
          ))}
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full">
          <div className="flex flex-row items-center gap-4 lg:gap-12">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="flex-1 lg:w-1/2"
            >
              <div className="inline-flex items-center space-x-2 glass px-3 py-1 rounded-full mb-6 border-white/10">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-emerald-500">Servers Online Now</span>
              </div>
              <h1 className="text-3xl sm:text-5xl md:text-7xl font-black tracking-tighter leading-tight mb-4 sm:mb-6">
                {landingConfig.hero_title.split(' ').map((word, i) => (
                  <React.Fragment key={i}>
                    {word === 'Minecraft' ? (
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500">
                        {word}
                      </span>
                    ) : word}
                    {' '}
                    {i === 0 && <br />}
                  </React.Fragment>
                ))}
              </h1>
              <p className="text-sm sm:text-xl text-gray-400 mb-6 sm:mb-10 max-w-lg leading-relaxed">
                {landingConfig.hero_subtitle}
              </p>
              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                <Link to="/plans" className="bg-white text-black px-4 sm:px-8 py-3 sm:py-4 rounded-xl font-bold text-sm sm:text-lg flex items-center justify-center hover:bg-gray-200 transition-all hover:scale-105 glow-white">
                  View Plans
                  <ChevronRight className="ml-1 sm:ml-2 w-4 h-4 sm:w-5 h-5" />
                </Link>
                <Link to="/login" className="glass px-4 sm:px-8 py-3 sm:py-4 rounded-xl font-bold text-sm sm:text-lg flex items-center justify-center glass-hover text-white">
                  Client Area
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="w-[40%] sm:w-1/2 relative lg:mt-0"
            >
              <div className="absolute inset-0 bg-white/10 blur-[40px] sm:blur-[100px] rounded-full"></div>
              <img 
                src={landingConfig.character_image} 
                alt="Minecraft Character" 
                className="relative z-10 w-full max-w-md mx-auto drop-shadow-2xl"
                referrerPolicy="no-referrer"
              />
              {/* Floating elements - hidden on very small screens to avoid clutter */}
              <motion.div 
                animate={{ y: [0, -20, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-0 right-0 sm:top-10 sm:right-10 glass p-2 sm:p-4 rounded-xl sm:rounded-2xl border-white/20 scale-75 sm:scale-100"
              >
                <Cpu className="w-4 h-4 sm:w-8 h-8 text-white" />
              </motion.div>
              <motion.div 
                animate={{ y: [0, 20, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute bottom-0 left-0 sm:bottom-10 sm:left-10 glass p-2 sm:p-4 rounded-xl sm:rounded-2xl border-white/20 scale-75 sm:scale-100"
              >
                <Shield className="w-4 h-4 sm:w-8 h-8 text-white" />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Why Choose Section */}
      <section className="py-24 bg-brand-dark relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            {...fadeInUp}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">{landingConfig.why_choose_title}</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">{landingConfig.why_choose_subtitle}</p>
          </motion.div>

          <motion.div 
            variants={stagger}
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6"
          >
            {[
              { icon: <Zap />, title: "Ryzen 9™ Performance", desc: "Top-tier single-core speeds." },
              { icon: <Globe />, title: "Asia & USA Locations", desc: "Low latency worldwide." },
              { icon: <Database />, title: "Free Backups", desc: "Your data is always safe." },
              { icon: <Zap />, title: "2Gbps Network", desc: "Blazing fast connectivity." },
              { icon: <Headphones />, title: "24/7 Support", desc: "We're here when you need us." }
            ].map((item, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                className="glass p-8 rounded-2xl border-white/5 hover:border-white/20 transition-all duration-300 group hover:-translate-y-2"
              >
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-white group-hover:text-black transition-colors">
                  {React.cloneElement(item.icon as React.ReactElement<any>, { className: "w-6 h-6" })}
                </div>
                <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div {...fadeInUp}>
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-8">
                {landingConfig.features_title} <br />
                <span className="text-gray-500">{landingConfig.features_subtitle}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {[
                  { icon: <Clock />, title: "Instant Deployment", desc: "Server ready in seconds." },
                  { icon: <Shield />, title: "DDoS Protection", desc: "Enterprise-grade security." },
                  { icon: <HardDrive />, title: "NVMe Storage", desc: "Fastest I/O performance." },
                  { icon: <LayoutDashboard />, title: "Advanced Panel", desc: "Custom-built control." },
                  { icon: <Database />, title: "Full FTP Access", desc: "Complete file control." },
                  { icon: <Users />, title: "Mod Support", desc: "One-click mod installers." }
                ].map((feature, i) => (
                  <div key={i} className="flex items-start space-x-4 p-4 rounded-xl hover:bg-white/5 transition-colors duration-300">
                    <div className="mt-1 text-white">{feature.icon}</div>
                    <div>
                      <h4 className="font-bold mb-1">{feature.title}</h4>
                      <p className="text-sm text-gray-500">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="glass p-2 rounded-3xl border-white/10 glow-white hover:scale-[1.02] transition-transform duration-500">
                <img 
                  src="https://picsum.photos/seed/panel-preview/800/600" 
                  alt="Control Panel Preview" 
                  className="rounded-2xl w-full"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-10 -left-10 glass p-6 rounded-2xl border-white/10 hidden md:block hover:scale-105 transition-transform duration-300">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center">
                    <Zap className="text-emerald-500 w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 uppercase font-bold">Server Status</div>
                    <div className="text-lg font-bold">99.9% Uptime</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-brand-dark overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">Trusted by Thousands</h2>
            <p className="text-gray-400">See what our community has to say about our hosting.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[...Array(3)].map((_, i) => (
              <motion.div 
                key={i} 
                whileHover={{ y: -10 }}
                className="glass p-8 rounded-2xl border-white/5 hover:border-white/20 hover:bg-white/5 transition-all duration-300"
              >
                <div className="flex text-yellow-500 mb-4">
                  {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-gray-300 mb-6 italic">"NexusNodes has been the most stable host I've ever used. My players never complain about lag anymore!"</p>
                <div className="flex items-center space-x-4">
                  <img src={`https://i.pravatar.cc/150?u=${i}`} alt="User" className="w-10 h-10 rounded-full" referrerPolicy="no-referrer" />
                  <div>
                    <div className="font-bold">Player_{i + 1}</div>
                    <div className="text-xs text-gray-500">Server Owner</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-white text-black p-12 md:p-20 rounded-[3rem] text-center relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-black/5 rounded-full -mr-32 -mt-32"></div>
            <div className="relative z-10">
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-6">{landingConfig.cta_title}</h2>
              <p className="text-xl mb-10 opacity-70 max-w-2xl mx-auto">{landingConfig.cta_subtitle}</p>
              <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                <Link to="/plans" className="bg-black text-white px-10 py-5 rounded-2xl font-bold text-xl hover:scale-105 transition-transform">
                  Get Started Now
                </Link>
                <a href="#" className="border-2 border-black px-10 py-5 rounded-2xl font-bold text-xl hover:bg-black hover:text-white transition-all">
                  Join Discord
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

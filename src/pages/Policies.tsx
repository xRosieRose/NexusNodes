import React from 'react';
import { motion } from 'motion/react';

export function PolicyPage({ title, lastUpdated, content }: { title: string, lastUpdated: string, content: React.ReactNode }) {
  return (
    <div className="pt-32 pb-24 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">{title}</h1>
          <div className="text-gray-500 text-sm font-bold uppercase tracking-widest">Last Updated: {lastUpdated}</div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="glass p-8 md:p-12 rounded-[2rem] border-white/5 prose prose-invert max-w-none"
        >
          {content}
        </motion.div>
      </div>
    </div>
  );
}

export function TermsOfService() {
  return (
    <PolicyPage 
      title="Terms of Service" 
      lastUpdated="February 28, 2026"
      content={
        <div className="space-y-8 text-gray-300 leading-relaxed">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Acceptance of Terms</h2>
            <p>By accessing and using NexusNodes hosting services, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Service Usage</h2>
            <p>Our services are intended for Minecraft server hosting. Any illegal activities, including but not limited to DDoS attacks, hosting malicious software, or unauthorized access to other systems, will result in immediate termination without refund.</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. Payments and Billing</h2>
            <p>All payments are processed securely. Subscriptions are billed on a recurring basis unless cancelled. Failure to pay will result in service suspension after a 3-day grace period.</p>
          </section>
        </div>
      }
    />
  );
}

export function PrivacyPolicy() {
  return (
    <PolicyPage 
      title="Privacy Policy" 
      lastUpdated="February 28, 2026"
      content={
        <div className="space-y-8 text-gray-300 leading-relaxed">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Data Collection</h2>
            <p>We collect minimal data required to provide our services, including your email address, billing information, and server logs for troubleshooting purposes.</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Data Security</h2>
            <p>We implement enterprise-grade security measures to protect your data. Your passwords are encrypted and never stored in plain text.</p>
          </section>
        </div>
      }
    />
  );
}

export function RefundPolicy() {
  return (
    <PolicyPage 
      title="Refund Policy" 
      lastUpdated="February 28, 2026"
      content={
        <div className="space-y-8 text-gray-300 leading-relaxed">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. 24-Hour Guarantee</h2>
            <p>We offer a full refund within the first 24 hours of purchase if you are not satisfied with our service, no questions asked.</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Exceptions</h2>
            <p>Refunds will not be issued for services terminated due to a violation of our Terms of Service.</p>
          </section>
        </div>
      }
    />
  );
}

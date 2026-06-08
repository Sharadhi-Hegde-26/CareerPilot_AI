
"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, 
  ShieldCheck, 
  Mic2, 
  ArrowRight,
  Sparkles,
  Command
} from 'lucide-react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { AnalyticsDashboard } from '@/components/dashboard/AnalyticsDashboard';
import { ProjectEvaluator } from '@/components/features/ProjectEvaluator';
import { ResumeOptimizer } from '@/components/features/ResumeOptimizer';
import { InterviewCoach } from '@/components/features/InterviewCoach';

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <AnalyticsDashboard />;
      case 'projects': return <ProjectEvaluator />;
      case 'resume': return <ResumeOptimizer />;
      case 'interview': return <InterviewCoach />;
      default: return <AnalyticsDashboard />;
    }
  };

  return (
    <main className="flex h-screen overflow-hidden bg-background">
      {/* LEFT PANEL: High Impact Marketing */}
      <section className="hidden xl:flex w-[35%] flex-col p-12 relative overflow-hidden border-r border-white/5 bg-[#080808]">
        {/* Animated Background Gradients */}
        <div className="absolute top-[-10%] left-[-10%] w-full h-full bg-primary/5 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-full h-full bg-secondary/5 blur-[120px] rounded-full animate-pulse delay-1000" />
        
        <header className="relative z-10 mb-20 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center glow-lavender">
            <Command className="text-background w-6 h-6" />
          </div>
          <h1 className="text-2xl font-headline font-bold tracking-tight">CareerPilot AI</h1>
        </header>

        <div className="relative z-10 flex-1 flex flex-col justify-center max-w-lg">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-primary mb-6">
              <Sparkles className="w-3 h-3" />
              <span>Next-Gen Career Intelligence</span>
            </div>
            <h2 className="text-5xl font-headline font-bold mb-6 leading-[1.1]">
              Your AI Copilot for <span className="text-gradient">Career Excellence</span>
            </h2>
            <p className="text-muted-foreground text-lg mb-12">
              Analyze Projects. Optimize Resumes. Master Interviews. Everything you need to land your dream role.
            </p>
          </motion.div>

          <div className="space-y-4">
            {[
              { title: 'Project Evaluation Agent', icon: Zap, color: 'lavender' },
              { title: 'Resume Intelligence Agent', icon: ShieldCheck, color: 'pink' },
              { title: 'AI Interview Coach', icon: Mic2, color: 'lavender' }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 + i * 0.1 }}
                whileHover={{ scale: 1.02, x: 5 }}
                className="glass-morphism p-5 rounded-2xl flex items-center gap-4 group cursor-pointer hover:bg-white/10 transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${feature.color === 'pink' ? 'bg-secondary/20 text-secondary' : 'bg-primary/20 text-primary'}`}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-white group-hover:text-primary transition-colors">{feature.title}</h3>
                  <p className="text-xs text-muted-foreground">Premium AI feedback & guidance.</p>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-white transition-colors" />
              </motion.div>
            ))}
          </div>
        </div>

        <footer className="relative z-10 mt-auto pt-10 text-xs text-muted-foreground">
          © 2024 CareerPilot AI. All systems operational.
        </footer>
      </section>

      {/* RIGHT PANEL: Dashboard */}
      <section className="flex-1 flex flex-col min-w-0 bg-background overflow-hidden relative">
        <div className="flex h-full">
          {/* Sidebar */}
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto bg-background/50 backdrop-blur-sm relative custom-scrollbar">
            {/* Top Navigation */}
            <div className="sticky top-0 z-20 h-16 px-8 flex items-center justify-between border-b border-border/50 bg-background/80 backdrop-blur-md">
              <div className="text-sm font-medium text-muted-foreground">
                Path: <span className="text-foreground capitalize">{activeTab.replace('-', ' ')}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-border flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                  <span className="text-xs font-medium">System Ready</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-secondary p-[1px]">
                  <div className="w-full h-full rounded-full bg-background flex items-center justify-center overflow-hidden">
                    <img 
                      src="https://picsum.photos/seed/user/40/40" 
                      alt="User" 
                      className="w-full h-full object-cover"
                      data-ai-hint="professional headshot"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Content Wrapper */}
            <div className="p-8 max-w-6xl mx-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  {renderContent()}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

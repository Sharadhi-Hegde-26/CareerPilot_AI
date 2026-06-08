
"use client";

import React from 'react';
import { 
  LayoutDashboard, 
  Briefcase, 
  FileText, 
  Mic2, 
  BarChart3, 
  Settings, 
  LogOut 
} from 'lucide-react';
import { cn } from '@/lib/utils';

type NavItem = {
  label: string;
  icon: React.ElementType;
  id: string;
};

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, id: 'dashboard' },
  { label: 'Project Evaluation', icon: Briefcase, id: 'projects' },
  { label: 'Resume Intelligence', icon: FileText, id: 'resume' },
  { label: 'Interview Coach', icon: Mic2, id: 'interview' },
  { label: 'Career Readiness', icon: BarChart3, id: 'readiness' },
];

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  return (
    <div className="w-64 border-r border-border/50 bg-card/30 flex flex-col p-6 h-full">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
          <div className="w-4 h-4 bg-background rounded-sm" />
        </div>
        <span className="font-headline font-bold text-lg tracking-tight">Pilot Hub</span>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
              activeTab === item.id 
                ? "bg-primary text-background font-medium shadow-lg shadow-primary/10" 
                : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
            )}
          >
            <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-background" : "text-muted-foreground group-hover:text-primary")} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-border/50 space-y-2">
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:bg-white/5 hover:text-foreground transition-all">
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all">
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}

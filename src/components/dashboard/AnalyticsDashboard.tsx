"use client";

import React from 'react';
import { 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Star, 
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Mic2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { cn } from '@/lib/utils';

const data = [
  { name: 'Week 1', score: 65 },
  { name: 'Week 2', score: 72 },
  { name: 'Week 3', score: 68 },
  { name: 'Week 4', score: 81 },
  { name: 'Week 5', score: 81 },
];

export function AnalyticsDashboard() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-headline font-bold mb-2">Welcome back, Alex</h2>
          <p className="text-muted-foreground">Your career performance is reaching new heights.</p>
        </div>
        <div className="px-4 py-2 rounded-2xl bg-primary/10 border border-primary/20 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
            <TrendingUp className="text-primary w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase text-muted-foreground tracking-wider">Overall Readiness</p>
            <p className="text-xl font-bold text-primary">81%</p>
          </div>
        </div>
      </div>

      {/* Top Row: Scores */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Overall Readiness', value: 81, icon: Star, color: 'text-primary' },
          { label: 'Resume Score', value: 82, icon: ShieldCheck, color: 'text-secondary' },
          { label: 'Interview Score', value: 78, icon: Mic2, color: 'text-blue-400' },
          { label: 'Project Score', value: 80, icon: Zap, color: 'text-amber-400' },
        ].map((stat, i) => (
          <Card key={i} className="bg-card/50 border-border/50">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <stat.icon className={cn("w-5 h-5", stat.color)} />
                <span className="text-xs text-green-400 flex items-center gap-1">
                  <ArrowUpRight className="w-3 h-3" /> +4.2%
                </span>
              </div>
              <div className="text-2xl font-bold">{stat.value}%</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 bg-card/50 border-border/50 overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-[80px] -mr-16 -mt-16 group-hover:bg-primary/20 transition-all" />
          <CardHeader>
            <CardTitle className="text-lg font-headline">Career Readiness</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center pt-2 pb-8">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  className="text-muted/30"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={440}
                  strokeDashoffset={440 - (440 * 81) / 100}
                  className="text-primary"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold">81%</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Mastery</span>
              </div>
            </div>
            <div className="w-full mt-8 space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Technical Skillset</span>
                  <span>80%</span>
                </div>
                <Progress value={80} className="h-1.5" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Soft Skills</span>
                  <span>82%</span>
                </div>
                <Progress value={82} className="h-1.5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 bg-card/50 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-headline">Performance Growth</CardTitle>
            <div className="flex gap-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <div className="w-2 h-2 rounded-full bg-primary" /> Progress
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#555" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#555" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#161616', borderColor: '#333', borderRadius: '12px' }}
                    itemStyle={{ color: '#C8B6FF' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="score" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorScore)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-lg font-headline flex items-center gap-2">
              <Clock className="w-5 h-5 text-secondary" /> Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {[
                { activity: 'Resume Intelligence Analysis', time: 'Just now', score: 82, type: 'success' },
                { activity: 'Mock Interview - Machine Learning', time: '2 hours ago', score: 78, type: 'warning' },
                { activity: 'Project Evaluation: Demo Project', time: 'Today', score: 80, type: 'success' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between border-b border-white/5 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center",
                      item.type === 'success' ? "bg-green-500/10 text-green-500" : "bg-amber-500/10 text-amber-500"
                    )}>
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{item.activity}</p>
                      <p className="text-xs text-muted-foreground">{item.time}</p>
                    </div>
                  </div>
                  <div className="font-semibold text-sm">{item.score}%</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-lg font-headline flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" /> AI Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                <p className="text-sm font-medium mb-1">Strengthen your Resume</p>
                <p className="text-xs text-muted-foreground">Add more quantifiable achievements in your Experience section to boost ATS score by ~15%.</p>
              </div>
              <div className="p-4 rounded-xl bg-secondary/5 border border-secondary/10">
                <p className="text-sm font-medium mb-1">Interview Practice</p>
                <p className="text-xs text-muted-foreground">You struggled with 'Machine Learning' theory. Focus on preventing overfitting in your next session.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

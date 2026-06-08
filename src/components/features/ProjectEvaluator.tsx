'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Briefcase, 
  Send, 
  Loader2, 
  Award, 
  TrendingUp, 
  Lightbulb,
  Zap,
  ShieldAlert,
  Search,
  BookOpen,
  Database,
  GitBranch,
  Layers,
  MessageSquare,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { evaluateProject, type ProjectEvaluationFeedbackOutput } from '@/ai/flows/project-evaluation-feedback';
import { cn } from '@/lib/utils';

const projectSchema = z.object({
  projectName: z.string().min(2, "Project name is required"),
  projectDescription: z.string().min(20, "Please provide a detailed description"),
  projectDocumentation: z.string().optional().or(z.literal("")),
  projectLink: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  targetRole: z.string().optional().or(z.literal("")),
});

type ProjectFormData = z.infer<typeof projectSchema>;

export function ProjectEvaluator() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ProjectEvaluationFeedbackOutput | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      projectName: '',
      projectDescription: '',
      projectDocumentation: '',
      projectLink: '',
      targetRole: '',
    }
  });

  const onSubmit = async (data: ProjectFormData) => {
    setLoading(true);
    try {
      // Clean up optional fields: convert empty strings to undefined so they are omitted/ignored by the backend schema
      const sanitizedData = {
        projectName: data.projectName,
        projectDescription: data.projectDescription,
        projectDocumentation: data.projectDocumentation?.trim() === "" ? undefined : data.projectDocumentation,
        projectLink: data.projectLink?.trim() === "" ? undefined : data.projectLink,
        targetRole: data.targetRole?.trim() === "" ? undefined : data.targetRole,
      };

      const response = await evaluateProject(sanitizedData);
      setResult(response);
    } catch (error) {
      console.error('Project evaluation failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-headline font-bold mb-2">DevDNA Project Mentor</h2>
          <p className="text-muted-foreground">Expert architectural review, viva preparation, and industry readiness evaluation.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* INPUT PANEL */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Search className="w-5 h-5 text-primary" /> Project Submission
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Project Name</label>
                  <Input {...register('projectName')} placeholder="e.g. Distributed Ledger System" className="bg-background/50" />
                  {errors.projectName && <p className="text-xs text-destructive">{errors.projectName.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Core Description</label>
                  <Textarea 
                    {...register('projectDescription')} 
                    placeholder="Describe functionality, tech stack, and core logic..." 
                    className="min-h-[120px] bg-background/50"
                  />
                  {errors.projectDescription && <p className="text-xs text-destructive">{errors.projectDescription.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Project Context / Code Snippets (Optional)</label>
                  <Textarea 
                    {...register('projectDocumentation')} 
                    placeholder="Paste architecture details, file structure, or key code snippets..." 
                    className="min-h-[150px] bg-background/50 text-xs font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Repo Link (Optional)</label>
                    <Input {...register('projectLink')} placeholder="https://github.com/user/repo" className="bg-background/50" />
                    {errors.projectLink && <p className="text-xs text-destructive">{errors.projectLink.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Target Role (Optional)</label>
                    <Input {...register('targetRole')} placeholder="Architect, Backend..." className="bg-background/50" />
                  </div>
                </div>

                <Button type="submit" disabled={loading} className="w-full bg-primary text-background font-bold py-6 rounded-xl text-lg shadow-lg shadow-primary/10">
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Analyzing Architecture...
                    </>
                  ) : (
                    <>
                      <Zap className="mr-2 h-5 w-5" />
                      Run Mentor Evaluation
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* RESULTS PANEL */}
        <div className="lg:col-span-7">
          {!result ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 glass-morphism rounded-3xl border-dashed border-border min-h-[600px]">
              <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center mb-6">
                <Briefcase className="w-8 h-8 text-muted-foreground opacity-20" />
              </div>
              <h3 className="text-xl font-headline font-bold mb-3">Mentor Awaiting Context</h3>
              <p className="text-sm text-muted-foreground max-w-sm">Provide your project details to receive a senior-level technical audit and viva preparation kit.</p>
            </div>
          ) : (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-700 pb-10">
              {/* Score Overview */}
              <Card className="bg-primary/5 border-primary/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6">
                  <div className="w-24 h-24 rounded-2xl bg-primary/10 flex flex-col items-center justify-center border border-primary/20 backdrop-blur-sm">
                    <span className="text-3xl font-black text-primary">{result.projectScore}</span>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">Score</span>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="font-headline flex items-center gap-2">
                    <Award className="w-6 h-6 text-primary" /> Evaluation Summary
                  </CardTitle>
                  <CardDescription>Comprehensive quality audit by DevDNA Mentor AI</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-4">
                    {[
                      { label: 'Innovation', val: result.metrics.innovation },
                      { label: 'Complexity', val: result.metrics.technicalComplexity },
                      { label: 'Scalability', val: result.metrics.scalability },
                      { label: 'UI/UX', val: result.metrics.uiUxQuality },
                      { label: 'Industry', val: result.metrics.industryReadiness }
                    ].map((m, i) => (
                      <div key={i} className="text-center p-2 rounded-xl bg-white/5 border border-white/5">
                        <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1">{m.label}</p>
                        <p className="text-lg font-bold text-primary">{m.val}/10</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Tabs defaultValue="analysis" className="w-full">
                <TabsList className="grid w-full grid-cols-3 bg-muted/50 p-1 mb-6">
                  <TabsTrigger value="analysis" className="data-[state=active]:bg-background">
                    <ClipboardList className="w-4 h-4 mr-2" /> Analysis
                  </TabsTrigger>
                  <TabsTrigger value="architecture" className="data-[state=active]:bg-background">
                    <Layers className="w-4 h-4 mr-2" /> Architecture
                  </TabsTrigger>
                  <TabsTrigger value="viva" className="data-[state=active]:bg-background">
                    <MessageSquare className="w-4 h-4 mr-2" /> Viva Prep
                  </TabsTrigger>
                </TabsList>

                {/* Analysis Tab */}
                <TabsContent value="analysis" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="bg-card/30 border-border/50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> Core Strengths
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {result.analysis.strengths.map((s, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex gap-2">
                              <span className="text-primary">•</span> {s}
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                    <Card className="bg-card/30 border-border/50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest text-destructive flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" /> Critical Weaknesses
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {result.analysis.weaknesses.map((w, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex gap-2">
                              <span className="text-destructive">!</span> {w}
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="bg-card/30 border-border/50">
                    <CardHeader>
                      <CardTitle className="text-sm font-bold uppercase tracking-widest text-amber-400 flex items-center gap-2">
                        <Lightbulb className="w-4 h-4" /> Improvement Strategy
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid gap-3">
                        {result.analysis.improvementSuggestions.map((rec, i) => (
                          <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                            <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                            <p className="text-xs text-foreground/90">{rec}</p>
                          </div>
                        ))}
                      </div>
                      <div className="pt-4 border-t border-white/5">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Missing Industry Features</p>
                        <div className="flex flex-wrap gap-2">
                          {result.analysis.missingFeatures.map((f, i) => (
                            <Badge key={i} variant="secondary" className="bg-white/5 border-white/10 text-[10px]">{f}</Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Architecture Tab */}
                <TabsContent value="architecture" className="space-y-6">
                  <Card className="bg-card/30 border-border/50">
                    <CardHeader>
                      <CardTitle className="text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                        <Layers className="w-4 h-4" /> Architectural Blueprint
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="p-4 rounded-xl bg-background/50 border border-white/5">
                        <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                          {result.technicalInsights.architectureExplanation}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <Database className="w-3 h-3" /> Database Optimization
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {result.technicalInsights.databaseDesignSuggestions.map((s, i) => (
                            <div key={i} className="p-3 rounded-lg bg-white/5 border border-white/5 text-[10px] text-foreground/80">
                              {s}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                        <div className="space-y-2">
                          <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <GitBranch className="w-3 h-3" /> Logic Flow
                          </h4>
                          <div className="p-3 rounded-lg bg-white/5 border border-white/5 font-mono text-[9px] text-primary/80 whitespace-pre-wrap">
                            {result.technicalInsights.flowchartLogic}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <Layers className="w-3 h-3" /> ER Relationships
                          </h4>
                          <div className="p-3 rounded-lg bg-white/5 border border-white/5 font-mono text-[9px] text-secondary/80 whitespace-pre-wrap">
                            {result.technicalInsights.erDiagramLogic}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Viva Prep Tab */}
                <TabsContent value="viva" className="space-y-6">
                  <Card className="bg-card/30 border-border/50">
                    <CardHeader>
                      <CardTitle className="text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                        <BookOpen className="w-4 h-4" /> Examiner's Viva Kit
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-4">
                        {result.academicSupport.vivaQuestions.map((v, i) => (
                          <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
                            <p className="text-xs font-bold text-primary">Q: {v.question}</p>
                            <p className="text-xs text-muted-foreground italic">A: {v.answer}</p>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-3 pt-6 border-t border-white/5">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-amber-400 flex items-center gap-2">
                          <TrendingUp className="w-3 h-3" /> Predicted Stress Questions
                        </h4>
                        <ul className="space-y-2">
                          {result.academicSupport.predictedExaminerQuestions.map((q, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex gap-2">
                              <span className="text-amber-400">?</span> {q}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-6 border-t border-white/5">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2 mb-3">
                          <FileText className="w-3 h-3" /> Project Report Abstract
                        </h4>
                        <div className="p-4 rounded-xl bg-background/50 text-[10px] text-muted-foreground leading-relaxed italic">
                          {result.academicSupport.projectReportSummary}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

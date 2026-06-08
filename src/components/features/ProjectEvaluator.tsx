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
  Search,
  BookOpen,
  Database,
  Layers,
  MessageSquare,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

const projectSchema = z.object({
  projectName: z.string().min(2, "Project name is required"),
  projectDescription: z.string().min(20, "Please provide a detailed description"),
  projectDocumentation: z.string().optional(),
  projectLink: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  targetRole: z.string().optional(),
});

type ProjectFormData = z.infer<typeof projectSchema>;

// Local rule-based evaluation logic
function evaluateProjectLocal(data: ProjectFormData) {
  const desc = data.projectDescription.toLowerCase();
  const name = data.projectName.toLowerCase();
  
  // Keyword density for scoring
  const techKeywords = ['react', 'next', 'typescript', 'database', 'sql', 'nosql', 'api', 'backend', 'frontend', 'ai', 'cloud', 'security', 'scalability', 'performance', 'docker'];
  const foundKeywords = techKeywords.filter(k => desc.includes(k) || name.includes(k));
  
  const baseScore = Math.min(60 + (foundKeywords.length * 5), 92);
  const innovation = Math.min(5 + (desc.length > 500 ? 3 : 1), 10);
  const complexity = Math.min(4 + Math.floor(foundKeywords.length / 2), 10);
  
  return {
    projectScore: baseScore,
    metrics: {
      innovation: innovation,
      technicalComplexity: complexity,
      scalability: Math.min(complexity + 1, 10),
      uiUxQuality: desc.includes('frontend') || desc.includes('ui') ? 8 : 6,
      industryReadiness: Math.min(foundKeywords.length, 10)
    },
    overview: {
      summary: `A robust ${foundKeywords.slice(0, 3).join(', ')} project focusing on ${data.projectName}.`,
      category: foundKeywords.includes('ai') ? 'Artificial Intelligence' : foundKeywords.includes('sql') ? 'Data Engineering' : 'Web Systems',
      targetIndustry: data.targetRole || 'Software Engineering'
    },
    analysis: {
      strengths: [
        "Strong use of modern tech stacks",
        "Clear problem definition and solution architecture",
        desc.includes('api') ? "Good API integration and data flow" : "Scalable system design"
      ],
      weaknesses: [
        !desc.includes('security') ? "Lack of explicit security implementation details" : "Complex deployment strategy",
        foundKeywords.length < 5 ? "Limited multi-platform support mentioned" : "Potentially high maintenance costs"
      ],
      improvementSuggestions: [
        "Integrate automated testing (Jest/Cypress)",
        "Optimize performance using caching (Redis)",
        "Implement detailed monitoring and logging"
      ],
      missingFeatures: ["OAuth Authentication", "CI/CD Pipeline", "Edge Computing support"]
    },
    technicalInsights: {
      architectureExplanation: "This project follows a decoupled architecture pattern, separating data management from the presentation layer. It utilizes a micro-services ready structure for long-term scalability.",
      databaseDesignSuggestions: [
        "Normalize primary data tables for consistency",
        "Implement indexing on frequently queried columns",
        "Consider a hybrid SQL/NoSQL approach for flexibility"
      ]
    },
    academicSupport: {
      vivaQuestions: [
        { question: "How do you handle data consistency in this system?", answer: "Consistency is managed via ACID transactions in the primary database and state synchronization across the frontend." },
        { question: "What was the biggest technical challenge?", answer: "Ensuring efficient data throughput between the server and client while maintaining low latency." },
        { question: "How can this project be scaled for millions of users?", answer: "By implementing horizontal scaling, load balancing, and database sharding." }
      ]
    }
  };
}

export function ProjectEvaluator() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { toast } = useToast();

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
    // Simulate processing
    setTimeout(() => {
      const evaluation = evaluateProjectLocal(data);
      setResult(evaluation);
      setLoading(false);
      toast({
        title: "Evaluation Complete",
        description: "Your project has been analyzed successfully.",
      });
    }, 1500);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-headline font-bold mb-2 text-gradient">DevDNA Project Analyzer</h2>
          <p className="text-muted-foreground">Local architectural review, viva preparation, and industry readiness evaluation.</p>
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
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Project Context (Optional)</label>
                  <Textarea 
                    {...register('projectDocumentation')} 
                    placeholder="Paste architecture details or file structure..." 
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
                      Run Evaluation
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
              <h3 className="text-xl font-headline font-bold mb-3">Analyzer Awaiting Context</h3>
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
                  <CardDescription>Comprehensive quality audit by DevDNA Mentor Engine</CardDescription>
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

              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-4 bg-muted/50 p-1 mb-6">
                  <TabsTrigger value="overview" className="data-[state=active]:bg-background">Overview</TabsTrigger>
                  <TabsTrigger value="analysis" className="data-[state=active]:bg-background">Analysis</TabsTrigger>
                  <TabsTrigger value="architecture" className="data-[state=active]:bg-background">Architecture</TabsTrigger>
                  <TabsTrigger value="viva" className="data-[state=active]:bg-background">Viva Prep</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                  <Card className="bg-card/30 border-border/50">
                    <CardHeader><CardTitle className="text-sm">Project Overview</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-muted-foreground">Summary</p>
                        <p className="text-sm">{result.overview.summary}</p>
                      </div>
                      <div className="flex gap-8">
                        <div>
                          <p className="text-[10px] font-bold uppercase text-muted-foreground">Category</p>
                          <Badge variant="secondary">{result.overview.category}</Badge>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase text-muted-foreground">Target Industry</p>
                          <Badge variant="outline">{result.overview.targetIndustry}</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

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
                          {result.analysis.strengths.map((s: string, i: number) => (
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
                          <AlertTriangle className="w-4 h-4" /> Weaknesses
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {result.analysis.weaknesses.map((w: string, i: number) => (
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
                        <Lightbulb className="w-4 h-4" /> Suggestions
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid gap-3">
                        {result.analysis.improvementSuggestions.map((rec: string, i: number) => (
                          <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                            <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                            <p className="text-xs text-foreground/90">{rec}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="architecture" className="space-y-6">
                  <Card className="bg-card/30 border-border/50">
                    <CardHeader>
                      <CardTitle className="text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                        <Layers className="w-4 h-4" /> Architecture & Database
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="p-4 rounded-xl bg-background/50 border border-white/5">
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {result.technicalInsights.architectureExplanation}
                        </p>
                      </div>
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <Database className="w-3 h-3" /> Database Optimization
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {result.technicalInsights.databaseDesignSuggestions.map((s: string, i: number) => (
                            <div key={i} className="p-3 rounded-lg bg-white/5 border border-white/5 text-[10px] text-foreground/80">
                              {s}
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="viva" className="space-y-6">
                  <Card className="bg-card/30 border-border/50">
                    <CardHeader>
                      <CardTitle className="text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                        <BookOpen className="w-4 h-4" /> Examiner's Viva Kit
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-4">
                        {result.academicSupport.vivaQuestions.map((v: any, i: number) => (
                          <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
                            <p className="text-xs font-bold text-primary">Q: {v.question}</p>
                            <p className="text-xs text-muted-foreground italic">A: {v.answer}</p>
                          </div>
                        ))}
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

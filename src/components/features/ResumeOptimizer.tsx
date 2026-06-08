"use client";

import React, { useState, useRef } from 'react';
import { 
  FileText, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  Target,
  BarChart3,
  FileSearch,
  Zap,
  Layout,
  ListChecks,
  ChevronRight,
  Loader2,
  Trash2,
  XCircle,
  AlertTriangle,
  Award,
  Search
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { resumeOptimizationFeedback, type ResumeOptimizationFeedbackOutput } from '@/ai/flows/resume-optimization-feedback';

export function ResumeOptimizer() {
  const [loading, setLoading] = useState(false);
  const [activeMode, setActiveMode] = useState<'ats' | 'match'>('ats');
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState<ResumeOptimizationFeedbackOutput | null>(null);

  const runAnalysis = async () => {
    if (!resumeText) return;
    
    setLoading(true);
    try {
      const response = await resumeOptimizationFeedback({
        resumeContent: resumeText,
        jobDescription: activeMode === 'ats' ? 'Standard software engineering ATS compliance check' : jobDescription,
      });
      setResult(response);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-headline font-bold mb-2">DevDNA ATS Evaluator</h2>
          <p className="text-muted-foreground">Strict senior-level resume analysis and compliance auditing.</p>
        </div>
      </div>

      <Tabs defaultValue="ats" className="w-full" onValueChange={(v) => { setActiveMode(v as 'ats' | 'match'); setResult(null); }}>
        <TabsList className="grid w-full grid-cols-2 max-w-md bg-muted/50 p-1 mb-8">
          <TabsTrigger value="ats" className="rounded-md data-[state=active]:bg-background data-[state=active]:text-primary">
            <FileSearch className="w-4 h-4 mr-2" /> ATS Scanner
          </TabsTrigger>
          <TabsTrigger value="match" className="rounded-md data-[state=active]:bg-background data-[state=active]:text-secondary">
            <Target className="w-4 h-4 mr-2" /> Job Match Analysis
          </TabsTrigger>
        </TabsList>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* INPUT PANEL */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" /> 
                  Resume Intelligence
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Resume Content</label>
                  <Textarea 
                    placeholder="Paste full resume text here for strict evaluation..."
                    className="min-h-[250px] bg-background/50 border-border text-sm"
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                  />
                </div>

                {activeMode === 'match' && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Target Job Description</label>
                    <Textarea 
                      placeholder="Paste job description for skill-gap matching..."
                      className="min-h-[200px] bg-background/50 border-border text-sm"
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                    />
                  </div>
                )}

                <Button 
                  onClick={runAnalysis} 
                  disabled={loading || !resumeText || (activeMode === 'match' && !jobDescription)}
                  className={cn(
                    "w-full py-6 rounded-xl font-bold transition-all shadow-lg text-lg",
                    activeMode === 'ats' ? "bg-primary text-background" : "bg-secondary text-background"
                  )}
                >
                  {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <><Sparkles className="mr-2 h-5 w-5" /> Run DevDNA Audit</>}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* RESULTS PANEL */}
          <div className="lg:col-span-7">
            {!result ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 glass-morphism rounded-3xl border-dashed border-border min-h-[500px]">
                <Search className="w-16 h-16 text-muted-foreground mb-6 opacity-20" />
                <h3 className="text-xl font-headline font-bold mb-3">Audit Awaiting Data</h3>
                <p className="text-sm text-muted-foreground max-w-sm">Provide your resume details to initiate a strict senior-level ATS audit.</p>
              </div>
            ) : (
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700 pb-10">
                {/* Score Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <Card className="bg-white/5 border-border/50 text-center py-6">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">ATS Score</p>
                    <p className={cn("text-6xl font-bold", result.ats_analysis.ats_score > 70 ? "text-primary" : "text-amber-400")}>
                      {result.ats_analysis.ats_score}%
                    </p>
                    <Badge variant="outline" className="mt-3 border-white/10">{result.improvements.placement_readiness}</Badge>
                  </Card>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { l: 'Keywords', v: result.ats_analysis.keyword_match },
                      { l: 'Skills', v: result.ats_analysis.skills_match },
                      { l: 'Experience', v: result.ats_analysis.experience_match },
                      { l: 'Formatting', v: result.ats_analysis.formatting_score }
                    ].map((m, i) => (
                      <div key={i} className="bg-white/5 border border-white/5 p-2 px-4 rounded-xl flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase text-muted-foreground">{m.l}</span>
                        <span className="text-sm font-mono font-bold text-primary">{m.v}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Card className="bg-card/50 border-border/50">
                  <CardContent className="p-6 space-y-8">
                    {/* Skills & Keywords */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-red-400 flex items-center gap-2">
                          <XCircle className="w-4 h-4" /> Missing Keywords
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.ats_analysis.missing_keywords.map((kw, i) => (
                            <Badge key={i} variant="secondary" className="bg-red-500/10 text-red-400 border-red-400/20">{kw}</Badge>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-amber-400 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" /> Missing Skills
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.ats_analysis.missing_skills.map((s, i) => (
                            <Badge key={i} variant="secondary" className="bg-amber-500/10 text-amber-400 border-amber-400/20">{s}</Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Strengths & Red Flags */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-white/5">
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> Top Strengths
                        </h4>
                        <ul className="space-y-2">
                          {result.ats_analysis.strengths.slice(0, 4).map((s, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex gap-2">
                              <span className="text-primary">•</span> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-destructive flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" /> Red Flags
                        </h4>
                        <ul className="space-y-2">
                          {result.ats_analysis.red_flags.map((rf, i) => (
                            <li key={i} className="text-xs text-destructive/80 flex gap-2">
                              <span className="text-destructive">!</span> {rf}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Recommendations */}
                    <div className="pt-8 border-t border-white/5">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-green-400 flex items-center gap-2 mb-4">
                        <Award className="w-4 h-4" /> Hiring Manager Suggestions
                      </h4>
                      <div className="grid gap-3">
                        {result.improvements.resume_suggestions.map((rec, i) => (
                          <div key={i} className="flex items-start gap-3 p-4 rounded-2xl bg-white/5 border border-white/5 group hover:bg-white/10 transition-colors">
                            <ChevronRight className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                            <p className="text-xs text-foreground/90 leading-relaxed">{rec}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </Tabs>
    </div>
  );
}

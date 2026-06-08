"use client";

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  FileText, 
  Search, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  BarChart3,
  Target
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// Define shape for demo result
interface ResumeDemoResult {
  atsScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  jobReadinessScore: number;
  recommendations: string[];
}

const resumeSchema = z.object({
  resumeContent: z.string().min(50, "Resume content is too short"),
  jobDescription: z.string().min(50, "Job description is too short"),
});

type ResumeFormData = z.infer<typeof resumeSchema>;

export function ResumeOptimizer() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResumeDemoResult | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<ResumeFormData>({
    resolver: zodResolver(resumeSchema)
  });

  const onSubmit = async (data: ResumeFormData) => {
    setLoading(true);
    // Simulate API call for demo
    setTimeout(() => {
      setResult({
        atsScore: 82,
        matchedSkills: ["Python", "SQL", "Machine Learning"],
        missingSkills: ["Power BI", "Cloud Computing"],
        jobReadinessScore: 78,
        recommendations: [
          "Add more quantified achievements",
          "Include relevant certifications",
          "Highlight project impact"
        ]
      });
      setLoading(false);
    }, 1200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="font-headline">Resume Intelligence</CardTitle>
          <CardDescription>Optimize your resume for ATS compliance and role-specific relevance using AI.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Your Resume Content</label>
              <Textarea 
                {...register('resumeContent')} 
                placeholder="Paste your full resume text here..." 
                className="min-h-[150px] font-mono text-xs"
              />
              {errors.resumeContent && <p className="text-xs text-destructive">{errors.resumeContent.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Target Job Description</label>
              <Textarea 
                {...register('jobDescription')} 
                placeholder="Paste the target job description here..." 
                className="min-h-[150px] font-mono text-xs"
              />
              {errors.jobDescription && <p className="text-xs text-destructive">{errors.jobDescription.message}</p>}
            </div>

            <Button type="submit" disabled={loading} className="w-full bg-secondary hover:bg-secondary/90 text-background font-bold py-6 rounded-xl transition-all shadow-lg shadow-secondary/10">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Calibrating AI Intelligence...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Optimize for ATS
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {result ? (
          <div className="animate-in slide-in-from-right duration-500 space-y-6">
            <Card className="bg-secondary/5 border-secondary/20">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="font-headline">Analysis Report</CardTitle>
                  <CardDescription>Generated feedback for your profile</CardDescription>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-3xl font-bold text-secondary">{result.atsScore}%</span>
                  <span className="text-[10px] uppercase tracking-tighter text-muted-foreground">ATS Score</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                    <p className="text-2xl font-bold text-primary">{result.jobReadinessScore}%</p>
                    <p className="text-[10px] uppercase text-muted-foreground">Job Readiness</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                    <p className="text-2xl font-bold text-secondary">{result.matchedSkills.length}/{result.matchedSkills.length + result.missingSkills.length}</p>
                    <p className="text-[10px] uppercase text-muted-foreground">Skills Match</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2 mb-3">
                      <CheckCircle2 className="w-4 h-4" /> Matched Skills
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {result.matchedSkills.map((s, i) => (
                        <Badge key={i} variant="secondary" className="bg-primary/20 text-primary border-primary/20">{s}</Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-widest text-destructive flex items-center gap-2 mb-3">
                      <AlertCircle className="w-4 h-4" /> Missing Skills
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {result.missingSkills.map((s, i) => (
                        <Badge key={i} variant="outline" className="text-muted-foreground border-border">{s}</Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/10">
                  <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <Target className="w-4 h-4 text-secondary" /> Recommendations
                  </h4>
                  <ul className="space-y-2">
                    {result.recommendations.map((s, i) => (
                      <li key={i} className="text-xs text-muted-foreground flex gap-2">
                        <span className="text-secondary">•</span> {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-12 glass-morphism rounded-2xl border-dashed">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6">
              <FileText className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-headline font-semibold mb-2">Resume Intelligence</h3>
            <p className="text-sm text-muted-foreground max-w-xs">Upload your materials to receive a detailed breakdown of your job-market compatibility.</p>
          </div>
        )}
      </div>
    </div>
  );
}

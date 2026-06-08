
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
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { resumeOptimizationFeedback, type ResumeOptimizationFeedbackOutput } from '@/ai/flows/resume-optimization-feedback';
import { cn } from '@/lib/utils';

const resumeSchema = z.object({
  resumeContent: z.string().min(50, "Resume content is too short"),
  jobDescription: z.string().min(50, "Job description is too short"),
});

type ResumeFormData = z.infer<typeof resumeSchema>;

export function ResumeOptimizer() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResumeOptimizationFeedbackOutput | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<ResumeFormData>({
    resolver: zodResolver(resumeSchema)
  });

  const onSubmit = async (data: ResumeFormData) => {
    setLoading(true);
    try {
      const optimization = await resumeOptimizationFeedback(data);
      setResult(optimization);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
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
                <div className="text-3xl font-bold text-secondary">{result.overallScore}%</div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="text-sm font-semibold mb-2">General Feedback</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{result.generalFeedback}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-secondary flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" /> ATS Compliance
                    </h4>
                    <ul className="space-y-2">
                      {result.atsComplianceSuggestions.map((s, i) => (
                        <li key={i} className="text-xs text-muted-foreground flex gap-2">
                          <span className="text-secondary">•</span> {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                      <Search className="w-4 h-4" /> Job Specifics
                    </h4>
                    <ul className="space-y-2">
                      {result.jobSpecificSuggestions.map((s, i) => (
                        <li key={i} className="text-xs text-muted-foreground flex gap-2">
                          <span className="text-primary">•</span> {s}
                        </li>
                      ))}
                    </ul>
                  </div>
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

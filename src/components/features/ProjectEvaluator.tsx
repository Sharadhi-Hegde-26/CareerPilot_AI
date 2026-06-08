"use client";

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Briefcase, 
  Send, 
  Loader2, 
  Target, 
  Award, 
  TrendingUp, 
  Lightbulb,
  Zap,
  ShieldAlert,
  BarChart
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

// Define the shape for our demo result
interface ProjectDemoResult {
  overallScore: number;
  innovationScore: number;
  marketPotential: number;
  technicalComplexity: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

const projectSchema = z.object({
  projectName: z.string().min(2, "Project name is required"),
  projectDescription: z.string().min(20, "Please provide a detailed description"),
  projectLink: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  targetRole: z.string().optional(),
});

type ProjectFormData = z.infer<typeof projectSchema>;

export function ProjectEvaluator() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ProjectDemoResult | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema)
  });

  const onSubmit = async (data: ProjectFormData) => {
    setLoading(true);
    // Simulate API call for demo
    setTimeout(() => {
      setResult({
        overallScore: 80,
        innovationScore: 8.5,
        marketPotential: 8.0,
        technicalComplexity: 7.5,
        strengths: [
          "Solves a real-world problem",
          "Good scalability potential",
          "Strong AI integration"
        ],
        weaknesses: [
          "Competitive market",
          "Requires continuous model improvement"
        ],
        recommendations: [
          "Add analytics dashboard",
          "Improve user personalization",
          "Expand integration options"
        ]
      });
      setLoading(false);
    }, 1200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="font-headline">Analyze Your Project</CardTitle>
          <CardDescription>Submit your project details for an AI-powered evaluation of its market impact and technical relevance.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Project Name</label>
              <Input {...register('projectName')} placeholder="e.g. AI Portfolio Dashboard" />
              {errors.projectName && <p className="text-xs text-destructive">{errors.projectName.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea 
                {...register('projectDescription')} 
                placeholder="What did you build? Technologies used? Challenges solved?" 
                className="min-h-[120px]"
              />
              {errors.projectDescription && <p className="text-xs text-destructive">{errors.projectDescription.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Target Role (Optional)</label>
                <Input {...register('targetRole')} placeholder="e.g. Fullstack Engineer" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Link (Optional)</label>
                <Input {...register('projectLink')} placeholder="https://github.com/..." />
                {errors.projectLink && <p className="text-xs text-destructive">{errors.projectLink.message}</p>}
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary/90 text-background font-bold py-6 rounded-xl transition-all shadow-lg shadow-primary/10">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing Impact...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Evaluate Project
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {result ? (
          <div className="animate-in slide-in-from-right duration-500">
            <Card className="bg-primary/5 border-primary/20 mb-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                  <span className="text-2xl font-bold text-primary">{result.overallScore}</span>
                </div>
              </div>
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                  <Award className="w-5 h-5 text-primary" /> Evaluation Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Innovation</p>
                      <p className="text-lg font-bold text-primary">{result.innovationScore}/10</p>
                    </div>
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Market Potential</p>
                      <p className="text-lg font-bold text-secondary">{result.marketPotential}/10</p>
                    </div>
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Complexity</p>
                      <p className="text-lg font-bold text-blue-400">{result.technicalComplexity}/10</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold flex items-center gap-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-primary" /> Strengths
                    </h4>
                    <ul className="grid gap-2">
                      {result.strengths.map((s, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex gap-2">
                          <span className="text-primary">✓</span> {s}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold flex items-center gap-2 mb-2">
                      <ShieldAlert className="w-4 h-4 text-destructive" /> Weaknesses
                    </h4>
                    <ul className="grid gap-2">
                      {result.weaknesses.map((w, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex gap-2">
                          <span className="text-destructive">!</span> {w}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold flex items-center gap-2 mb-2">
                      <Lightbulb className="w-4 h-4 text-amber-400" /> Recommendations
                    </h4>
                    <ul className="grid gap-2">
                      {result.recommendations.map((suggestion, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex gap-2">
                          <span className="text-amber-400">•</span> {suggestion}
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
              <Briefcase className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-headline font-semibold mb-2">Ready to Evaluate?</h3>
            <p className="text-sm text-muted-foreground max-w-xs">Fill out the form to see how your project stacks up against industry standards.</p>
          </div>
        )}
      </div>
    </div>
  );
}

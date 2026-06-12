'use client';

import React, { useState, useRef, useEffect } from 'react';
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
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldAlert,
  Target,
  Code2,
  Rocket,
  ArrowRight,
  Bot,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const projectSchema = z.object({
  projectName: z.string().min(2, "Project name is required"),
  projectDescription: z.string().min(20, "Please provide a detailed description"),
  projectDocumentation: z.string().optional(),
  projectLink: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  targetRole: z.string().optional(),
});

type ProjectFormData = z.infer<typeof projectSchema>;

interface ChatMessage {
  role: 'ai' | 'user';
  content: string;
}

// CareerSwarm AI Local Engine
function evaluateProjectCareerSwarm(data: ProjectFormData) {
  const desc = data.projectDescription.toLowerCase();
  const name = data.projectName.toLowerCase();
  
  // Keyword density for scoring
  const techKeywords = ['react', 'next', 'typescript', 'database', 'sql', 'nosql', 'api', 'backend', 'frontend', 'ai', 'cloud', 'security', 'scalability', 'performance', 'docker', 'blockchain', 'iot', 'kubernetes'];
  const foundKeywords = techKeywords.filter(k => desc.includes(k) || name.includes(k));
  
  // STRICT SCORING RULES
  // Innovation Score (0-10)
  let innovation = 3; // Default common
  if (foundKeywords.includes('ai') || foundKeywords.includes('blockchain') || foundKeywords.includes('iot')) innovation += 2;
  if (desc.length > 800) innovation += 1;
  if (foundKeywords.length > 8) innovation += 1;
  innovation = Math.min(innovation, 8); // Extremely rare to get 9-10

  // Market Potential (0-10)
  let market = 4;
  if (desc.includes('market') || desc.includes('user') || desc.includes('demand')) market += 2;
  if (foundKeywords.includes('cloud') || foundKeywords.includes('scalability')) market += 1;
  market = Math.min(market, 8);

  // Technical Complexity (0-10)
  let complexity = 3;
  complexity += Math.floor(foundKeywords.length / 2);
  complexity = Math.min(complexity, 9);

  // Verdict calculation
  const avg = (innovation + market + complexity) / 3;
  let verdict = 'Average';
  if (avg > 7) verdict = 'Excellent';
  else if (avg > 5.5) verdict = 'Good';
  else if (avg < 4) verdict = 'Poor';

  return {
    summary: `CareerSwarm AI Analysis: This is a ${foundKeywords.length > 5 ? 'technically diverse' : 'straightforward'} application of ${foundKeywords.slice(0, 2).join(' and ')} to address ${data.projectName}.`,
    innovationScore: innovation,
    marketPotential: market,
    technicalComplexity: complexity,
    strengths: [
      foundKeywords.length > 4 ? "Broad technology stack integration" : "Focused use-case targeting",
      desc.includes('api') ? "External service integration readiness" : "Modular code structure potential",
      "Clear identification of core user problem",
      innovation > 6 ? "High novelty in proposed solution" : "Feasible implementation path"
    ],
    weaknesses: [
      innovation < 5 ? "High market saturation for similar ideas" : "Potentially complex user onboarding",
      complexity > 7 ? "Significant maintenance overhead" : "Limited edge-case handling described",
      !desc.includes('security') ? "Lack of explicit data security protocols" : "Scalability bottlenecks in current description",
      "Generic competitive differentiation"
    ],
    missingFeatures: [
      "Real-time analytics dashboard",
      "Automated testing suite (CI/CD)",
      "Advanced user personalization engine",
      "Comprehensive API documentation"
    ],
    techStack: foundKeywords.length > 0 ? foundKeywords.slice(0, 5) : ['Node.js', 'React', 'PostgreSQL'],
    futureScope: "Integration with predictive AI models and expansion into multi-platform mobile support for wider accessibility.",
    verdict: verdict as 'Poor' | 'Average' | 'Good' | 'Excellent'
  };
}

export function ProjectEvaluator() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [userQuery, setUserQuery] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chat]);

  const onSubmit = async (data: ProjectFormData) => {
    setLoading(true);
    setTimeout(() => {
      const evaluation = evaluateProjectCareerSwarm(data);
      setResult(evaluation);
      setChat([
        { role: 'ai', content: `Project evaluated. I am CareerSwarm AI. Your project "${data.projectName}" has been reviewed with a verdict of ${evaluation.verdict}. You can ask me about the architecture, database, or deployment strategy.` }
      ]);
      setLoading(false);
      toast({
        title: "CareerSwarm Analysis Complete",
        description: "Review your critical audit and discuss implementation.",
      });
    }, 1500);
  };

  const handleSendMessage = () => {
    if (!userQuery.trim() || !result) return;
    
    const query = userQuery.toLowerCase();
    const newUserMsg: ChatMessage = { role: 'user', content: userQuery };
    setChat(prev => [...prev, newUserMsg]);
    setUserQuery('');

    // Local persona-driven response logic
    setTimeout(() => {
      let response = "I've analyzed that aspect. Based on your project, you should prioritize a decoupled microservices architecture for long-term scalability. Avoid monoliths if you expect high concurrent traffic.";
      
      if (query.includes('database') || query.includes('db')) {
        response = `For "${result.techStack[0]}" integration, use a relational DB like PostgreSQL for structured data consistency. Use Redis for caching frequently accessed project objects to reduce latency.`;
      } else if (query.includes('api')) {
        response = "Implement RESTful endpoints with JWT authentication. Ensure all API calls are rate-limited to prevent abuse and maintain server health.";
      } else if (query.includes('deployment') || query.includes('cloud')) {
        response = "Containerize your project with Docker. Deploy using a CI/CD pipeline to AWS or Vercel. For high availability, consider a load balancer.";
      } else if (query.includes('weakness')) {
        response = `Your main weakness is ${result.weaknesses[0].toLowerCase()}. You need a more unique selling proposition to stand out from common solutions.`;
      } else if (query.includes('how') || query.includes('implementation')) {
        response = "Start by building the core MVP. Focus on the data schema first. Once the backend is robust, layer the UI. Don't waste time on secondary features yet.";
      }

      setChat(prev => [...prev, { role: 'ai', content: response }]);
    }, 800);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center glow-lavender">
            <ShieldAlert className="text-primary w-6 h-6" />
          </div>
          <div>
            <h2 className="text-3xl font-headline font-bold mb-1">CareerSwarm AI</h2>
            <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Strict Technical Evaluator & Startup Mentor</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* INPUT PANEL */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Search className="w-5 h-5 text-primary" /> Critical Submission
              </CardTitle>
              <CardDescription>Submit your project for an honest, high-stakes review.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Project Name</label>
                  <Input {...register('projectName')} placeholder="e.g. Real-time Supply Chain Tracker" className="bg-background/50" />
                  {errors.projectName && <p className="text-xs text-destructive">{errors.projectName.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Detailed Description</label>
                  <Textarea 
                    {...register('projectDescription')} 
                    placeholder="Describe functionality, target users, and innovation..." 
                    className="min-h-[120px] bg-background/50"
                  />
                  {errors.projectDescription && <p className="text-xs text-destructive">{errors.projectDescription.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Tech Stack / Documentation (Optional)</label>
                    <Textarea 
                      {...register('projectDocumentation')} 
                      placeholder="Paste core logic or architecture..." 
                      className="min-h-[100px] bg-background/50 text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Live/Repo Link</label>
                    <Input {...register('projectLink')} placeholder="https://github.com..." className="bg-background/50" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Target Role</label>
                    <Input {...register('targetRole')} placeholder="Architect, Founder..." className="bg-background/50" />
                  </div>
                </div>

                <Button type="submit" disabled={loading} className="w-full bg-primary text-background font-bold py-6 rounded-xl text-lg shadow-lg shadow-primary/10 transition-all hover:scale-[1.02]">
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Critical Review In Progress...
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="mr-2 h-5 w-5" />
                      Evaluate Project
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* RESULTS PANEL */}
        <div className="lg:col-span-7 space-y-6">
          {!result ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 glass-morphism rounded-3xl border-dashed border-border min-h-[600px]">
              <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center mb-6">
                <Briefcase className="w-8 h-8 text-muted-foreground opacity-20" />
              </div>
              <h3 className="text-xl font-headline font-bold mb-3">Analyzer Awaiting Project</h3>
              <p className="text-sm text-muted-foreground max-w-sm">Provide your project details to receive a senior-level audit, realistic scoring, and implementation mentoring.</p>
            </div>
          ) : (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-700 pb-10">
              {/* Verdict Header */}
              <Card className={cn(
                "border-2 relative overflow-hidden",
                result.verdict === 'Excellent' ? "bg-green-500/5 border-green-500/20" :
                result.verdict === 'Good' ? "bg-primary/5 border-primary/20" :
                result.verdict === 'Average' ? "bg-amber-500/5 border-amber-500/20" : "bg-red-500/5 border-red-500/20"
              )}>
                <div className="absolute top-0 right-0 p-6">
                  <div className={cn(
                    "px-4 py-2 rounded-xl font-black uppercase text-xl border",
                    result.verdict === 'Excellent' ? "text-green-500 border-green-500/30 bg-green-500/10" :
                    result.verdict === 'Good' ? "text-primary border-primary/30 bg-primary/10" :
                    result.verdict === 'Average' ? "text-amber-500 border-amber-500/30 bg-amber-500/10" : "text-red-500 border-red-500/30 bg-red-500/10"
                  )}>
                    {result.verdict}
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="font-headline flex items-center gap-2">
                    <Target className="w-6 h-6 text-primary" /> CareerSwarm Verdict
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm italic text-foreground/80 leading-relaxed max-w-md">"{result.summary}"</p>
                  <div className="grid grid-cols-3 gap-4 mt-6">
                    <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                      <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1">Innovation</p>
                      <p className="text-xl font-black text-primary">{result.innovationScore}/10</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                      <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1">Market</p>
                      <p className="text-xl font-black text-primary">{result.marketPotential}/10</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                      <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1">Complexity</p>
                      <p className="text-xl font-black text-primary">{result.technicalComplexity}/10</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Tabs defaultValue="audit" className="w-full">
                <TabsList className="grid w-full grid-cols-3 bg-muted/50 p-1 mb-6">
                  <TabsTrigger value="audit" className="data-[state=active]:bg-background">Critical Audit</TabsTrigger>
                  <TabsTrigger value="implementation" className="data-[state=active]:bg-background">Mentoring</TabsTrigger>
                  <TabsTrigger value="viva" className="data-[state=active]:bg-background">Viva / Discussion</TabsTrigger>
                </TabsList>

                <TabsContent value="audit" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="bg-card/30 border-border/50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest text-destructive flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" /> Hard Weaknesses
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-3">
                          {result.weaknesses.map((w: string, i: number) => (
                            <li key={i} className="text-xs text-muted-foreground flex gap-2">
                              <span className="text-red-500 font-bold">!</span> {w}
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                    <Card className="bg-card/30 border-border/50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> Core Strengths
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-3">
                          {result.strengths.map((s: string, i: number) => (
                            <li key={i} className="text-xs text-muted-foreground flex gap-2">
                              <span className="text-primary font-bold">•</span> {s}
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="bg-card/30 border-border/50">
                    <CardHeader>
                      <CardTitle className="text-sm font-bold uppercase tracking-widest text-amber-400 flex items-center gap-2">
                        <Layers className="w-4 h-4" /> Missing Key Features
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {result.missing_features?.map((f: string, i: number) => (
                        <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full bg-amber-400/50" />
                          <p className="text-xs text-foreground/80">{f}</p>
                        </div>
                      )) || result.missingFeatures.map((f: string, i: number) => (
                        <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full bg-amber-400/50" />
                          <p className="text-xs text-foreground/80">{f}</p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="implementation" className="space-y-6">
                  <Card className="bg-card/30 border-border/50">
                    <CardHeader>
                      <CardTitle className="text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                        <Code2 className="w-4 h-4" /> Tech Stack & Roadmap
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="flex flex-wrap gap-2">
                        {result.techStack.map((tech: string, i: number) => (
                          <Badge key={i} variant="secondary" className="px-3 py-1 bg-primary/10 text-primary border-primary/20">{tech}</Badge>
                        ))}
                      </div>
                      <div className="space-y-4">
                        <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                          <h4 className="text-[10px] font-bold uppercase text-muted-foreground mb-2 flex items-center gap-2">
                            <Rocket className="w-3 h-3 text-secondary" /> Future Scope
                          </h4>
                          <p className="text-xs text-foreground/80 leading-relaxed">{result.futureScope}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="viva" className="space-y-6">
                  <Card className="bg-card/30 border-border/50 h-[450px] flex flex-col">
                    <CardHeader className="flex-shrink-0">
                      <CardTitle className="text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                        <MessageSquare className="w-4 h-4" /> Discussion with CareerSwarm
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden pt-0">
                      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                        {chat.map((msg, i) => (
                          <div key={i} className={cn("flex gap-3", msg.role === 'user' ? "flex-row-reverse" : "flex-row")}>
                            <div className={cn(
                              "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border",
                              msg.role === 'ai' ? "bg-card border-border text-primary" : "bg-primary text-background"
                            )}>
                              {msg.role === 'ai' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                            </div>
                            <div className={cn(
                              "p-3 rounded-2xl text-xs leading-relaxed max-w-[80%]",
                              msg.role === 'ai' ? "bg-white/5 border border-white/5" : "bg-primary text-background font-medium"
                            )}>
                              {msg.content}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2 pt-4 border-t border-white/5">
                        <Input 
                          placeholder="Ask about architecture, database..." 
                          value={userQuery}
                          onChange={(e) => setUserQuery(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                          className="bg-background/50 h-10 text-xs"
                        />
                        <Button size="icon" onClick={handleSendMessage} className="h-10 w-10 shrink-0">
                          <ArrowRight className="w-4 h-4" />
                        </Button>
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

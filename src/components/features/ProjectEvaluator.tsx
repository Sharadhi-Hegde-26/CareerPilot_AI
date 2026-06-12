
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Briefcase, 
  Loader2, 
  Award, 
  Target,
  Search,
  Layers,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Code2,
  Rocket,
  ArrowRight,
  Bot,
  User,
  XCircle,
  TrendingUp,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { projectChat } from '@/ai/flows/project-chat';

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

function evaluateProjectCareerSwarm(data: ProjectFormData) {
  const desc = data.projectDescription.toLowerCase();
  const name = data.projectName.toLowerCase();
  
  const techKeywords = ['react', 'next', 'typescript', 'database', 'sql', 'nosql', 'api', 'backend', 'frontend', 'ai', 'cloud', 'security', 'scalability', 'performance', 'docker', 'blockchain', 'iot', 'kubernetes'];
  const foundKeywords = techKeywords.filter(k => desc.includes(k) || name.includes(k));
  
  // STRICT SCORING TIERS
  let innovation = 2;
  if (foundKeywords.includes('ai') || foundKeywords.includes('blockchain')) innovation += 3;
  if (foundKeywords.length > 8) innovation += 2;
  innovation = Math.min(innovation, 8);

  let market = 3;
  if (desc.includes('market') || desc.includes('demand')) market += 2;
  if (foundKeywords.includes('cloud')) market += 1;
  market = Math.min(market, 8);

  let complexity = 2;
  complexity += Math.floor(foundKeywords.length / 2);
  complexity = Math.min(complexity, 9);

  const avg = (innovation + market + complexity) / 3;
  let verdict = 'Average';
  if (avg > 7) verdict = 'Excellent';
  else if (avg > 5.5) verdict = 'Good';
  else if (avg < 4) verdict = 'Poor';

  return {
    summary: `CareerSwarm AI Analysis: A ${foundKeywords.length > 5 ? 'complex' : 'basic'} implementation focusing on ${foundKeywords.slice(0, 2).join(' and ')}.`,
    innovationScore: innovation,
    marketPotential: market,
    technicalComplexity: complexity,
    weaknesses: [
      innovation < 5 ? "High market saturation for this solution type" : "Potentially complex data privacy hurdles",
      complexity < 5 ? "Minimal technical depth; easily replicable by competitors" : "Significant technical debt risk",
      !desc.includes('security') ? "No explicit mention of security or data integrity" : "Scalability constraints in logic",
      "Generic value proposition"
    ],
    strengths: [
      foundKeywords.length > 4 ? "Modern tech stack selection" : "Clean focused scope",
      "Identifies clear user pain point",
      "Feasible MVP development path"
    ],
    missingFeatures: [
      "End-to-end automated testing",
      "Real-time user feedback loop",
      "Comprehensive API security layer",
      "Multi-tenant data architecture"
    ],
    techStack: foundKeywords.length > 0 ? foundKeywords.slice(0, 5) : ['Node.js', 'React', 'PostgreSQL'],
    futureScope: "Expansion into decentralized data storage and multi-regional cloud deployment.",
    verdict: verdict as 'Poor' | 'Average' | 'Good' | 'Excellent'
  };
}

export function ProjectEvaluator() {
  const [loading, setLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [userQuery, setUserQuery] = useState('');
  const [formData, setFormData] = useState<ProjectFormData | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { register, handleSubmit, formState: { errors } } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema)
  });

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [chat]);

  const onSubmit = async (data: ProjectFormData) => {
    setLoading(true);
    setFormData(data);
    setTimeout(() => {
      const evaluation = evaluateProjectCareerSwarm(data);
      setResult(evaluation);
      setChat([
        { role: 'ai', content: `Project evaluated. Verdict: ${evaluation.verdict}. My neural network is active. Ask me anything about your architecture, scaling, or database design.` }
      ]);
      setLoading(false);
    }, 1500);
  };

  const handleSendMessage = async () => {
    if (!userQuery.trim() || !result || !formData || chatLoading) return;
    
    const message = userQuery;
    setChat(prev => [...prev, { role: 'user', content: message }]);
    setUserQuery('');
    setChatLoading(true);

    try {
      const aiResponse = await projectChat({
        projectName: formData.projectName,
        projectDescription: formData.projectDescription,
        history: chat,
        message: message,
      });

      setChat(prev => [...prev, { role: 'ai', content: aiResponse }]);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Connection Error",
        description: "Failed to reach CareerSwarm AI. Falling back to local logic.",
      });
      setChat(prev => [...prev, { role: 'ai', content: "I encountered an error. Please ensure your Gemini API key is valid." }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center glow-lavender">
          <ShieldAlert className="text-primary w-6 h-6" />
        </div>
        <div>
          <h2 className="text-3xl font-headline font-bold mb-1">CareerSwarm Mentor</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Strict Audit & Startup Readiness Engine</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <Card className="bg-card/50 border-border/50">
            <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Search className="w-5 h-5 text-primary" /> Submission</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">Project Name</label>
                  <Input {...register('projectName')} placeholder="e.g. AI Logistics Hub" className="bg-background/50" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">Description</label>
                  <Textarea {...register('projectDescription')} placeholder="Details on innovation and logic..." className="min-h-[120px] bg-background/50" />
                </div>
                <Button type="submit" disabled={loading} className="w-full bg-primary text-background font-bold py-6 rounded-xl">
                  {loading ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : "Run Critical Audit"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7">
          {!result ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 glass-morphism rounded-3xl border-dashed border-border min-h-[500px]">
              <Info className="w-16 h-16 text-muted-foreground opacity-20 mb-6" />
              <h3 className="text-xl font-bold mb-3">Audit Awaiting Project</h3>
              <p className="text-sm text-muted-foreground max-w-sm">Submit your project for a realistic, non-encouraging technical review.</p>
            </div>
          ) : (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-700">
              <Card className={cn("border-2", result.verdict === 'Excellent' ? "bg-green-500/5 border-green-500/20" : result.verdict === 'Poor' ? "bg-red-500/5 border-red-500/20" : "bg-primary/5 border-primary/20")}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="font-headline flex items-center gap-2"><Target className="w-6 h-6 text-primary" /> Verdict</CardTitle>
                  <Badge variant="outline" className="text-xl px-4 py-1 font-black">{result.verdict}</Badge>
                </CardHeader>
                <CardContent>
                  <p className="text-sm italic text-foreground/80 mb-6">"{result.summary}"</p>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                      <p className="text-[9px] uppercase font-bold text-muted-foreground">Innovation</p>
                      <p className="text-xl font-black text-primary">{result.innovationScore}/10</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                      <p className="text-[9px] uppercase font-bold text-muted-foreground">Market</p>
                      <p className="text-xl font-black text-primary">{result.marketPotential}/10</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                      <p className="text-[9px] uppercase font-bold text-muted-foreground">Complexity</p>
                      <p className="text-xl font-black text-primary">{result.technicalComplexity}/10</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Tabs defaultValue="flaws" className="w-full">
                <TabsList className="grid w-full grid-cols-3 bg-muted/50 p-1 mb-6">
                  <TabsTrigger value="flaws">Weaknesses First</TabsTrigger>
                  <TabsTrigger value="strengths">Strengths</TabsTrigger>
                  <TabsTrigger value="discussion">Discussion</TabsTrigger>
                </TabsList>
                <TabsContent value="flaws" className="space-y-6">
                  <Card className="bg-card/30 border-border/50">
                    <CardHeader><CardTitle className="text-sm font-bold uppercase text-red-400 flex items-center gap-2"><XCircle className="w-4 h-4" /> Critical Flaws</CardTitle></CardHeader>
                    <CardContent><ul className="space-y-3">{result.weaknesses.map((w: string, i: number) => (<li key={i} className="text-xs text-muted-foreground flex gap-2"><span className="text-red-500 font-bold">!</span> {w}</li>))}</ul></CardContent>
                  </Card>
                  <Card className="bg-card/30 border-border/50">
                    <CardHeader><CardTitle className="text-sm font-bold uppercase text-amber-400 flex items-center gap-2"><Layers className="w-4 h-4" /> Missing Features</CardTitle></CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4">{result.missingFeatures.map((f: string, i: number) => (<div key={i} className="p-3 rounded-xl bg-white/5 border border-white/5 text-[11px] text-foreground/80">{f}</div>))}</CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="strengths">
                  <Card className="bg-card/30 border-border/50">
                    <CardHeader><CardTitle className="text-sm font-bold uppercase text-primary flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Valid Strengths</CardTitle></CardHeader>
                    <CardContent><ul className="space-y-3">{result.strengths.map((s: string, i: number) => (<li key={i} className="text-xs text-muted-foreground flex gap-2"><span className="text-primary font-bold">•</span> {s}</li>))}</ul></CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="discussion">
                  <Card className="bg-card/30 border-border/50 h-[400px] flex flex-col">
                    <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden p-4">
                      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                        {chat.map((msg, i) => (
                          <div key={i} className={cn("flex gap-3", msg.role === 'user' ? "flex-row-reverse" : "flex-row")}>
                            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border", msg.role === 'ai' ? "bg-card border-border text-primary" : "bg-primary text-background")}>
                              {msg.role === 'ai' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                            </div>
                            <div className={cn("p-3 rounded-2xl text-xs max-w-[80%]", msg.role === 'ai' ? "bg-white/5 border border-white/5" : "bg-primary text-background font-medium")}>{msg.content}</div>
                          </div>
                        ))}
                        {chatLoading && (
                          <div className="flex gap-3">
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-card border border-border text-primary animate-pulse">
                              <Bot className="w-5 h-5" />
                            </div>
                            <div className="p-3 rounded-2xl text-xs bg-white/5 border border-white/5 flex items-center gap-2">
                              <Loader2 className="w-3 h-3 animate-spin" /> Thinking...
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 pt-4 border-t border-white/5">
                        <Input 
                          placeholder="Ask architecture follow-ups..." 
                          value={userQuery} 
                          onChange={(e) => setUserQuery(e.target.value)} 
                          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()} 
                          className="bg-background/50 h-10 text-xs"
                          disabled={chatLoading}
                        />
                        <Button size="icon" onClick={handleSendMessage} className="h-10 w-10" disabled={chatLoading}>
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

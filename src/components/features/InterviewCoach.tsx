"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic2, 
  Send, 
  Loader2, 
  User, 
  Bot, 
  Star,
  RefreshCcw,
  Sparkles,
  Award,
  AlertTriangle,
  Zap,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { aiMockInterviewCoaching, type AIMockInterviewCoachingOutput } from '@/ai/flows/ai-mock-interview-coaching';
import { Badge } from '@/components/ui/badge';

interface Message {
  role: 'ai' | 'user';
  content: string;
  analysis?: AIMockInterviewCoachingOutput['interview_analysis'];
  improvements?: AIMockInterviewCoachingOutput['improvements'];
}

export function InterviewCoach() {
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [isStarted, setIsStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const startInterview = async () => {
    setLoading(true);
    setIsStarted(true);
    try {
      const response = await aiMockInterviewCoaching({
        jobDescription,
        resume: resumeText,
      });
      setMessages([{ role: 'ai', content: response.nextQuestion }]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    const newMessages = [...messages, { role: 'user', content: userMsg }] as Message[];
    setMessages(newMessages);
    setLoading(true);

    try {
      const history = messages.filter(m => m.role !== 'user' || messages.indexOf(m) < messages.length).map((m, idx) => {
        if (m.role === 'ai' && messages[idx + 1]?.role === 'user') {
          return { question: m.content, answer: messages[idx + 1].content };
        }
        return null;
      }).filter(Boolean) as { question: string, answer: string }[];

      const response = await aiMockInterviewCoaching({
        jobDescription,
        resume: resumeText,
        conversationHistory: history,
        lastUserAnswer: userMsg,
      });

      setMessages(prev => {
        const updated = [...prev];
        const lastUserMsgIdx = updated.length - 1;
        updated[lastUserMsgIdx] = { 
          ...updated[lastUserMsgIdx], 
          analysis: response.interview_analysis,
          improvements: response.improvements
        };
        return [...updated, { role: 'ai', content: response.nextQuestion }];
      });

      if (response.interviewCompleted) {
        setCompleted(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!isStarted) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center space-y-8 animate-in fade-in duration-500">
        <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto glow-lavender border border-primary/20">
          <Mic2 className="w-10 h-10 text-primary" />
        </div>
        <div className="space-y-4">
          <h2 className="text-4xl font-headline font-bold">DevDNA AI Interviewer</h2>
          <p className="text-muted-foreground text-lg">Strict evaluation from a senior hiring manager perspective. Practice real-world scenarios with deep linguistic analysis.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Job Description</CardTitle>
              <CardDescription>Tailor the interview to a specific role.</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea 
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste job description here..."
                className="min-h-[150px]"
              />
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Your Resume</CardTitle>
              <CardDescription>Provide your details for personalized questions.</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea 
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume text here..."
                className="min-h-[150px]"
              />
            </CardContent>
          </Card>
        </div>
        <Button onClick={startInterview} disabled={loading} className="w-full max-w-md bg-primary text-background font-bold py-6 rounded-xl text-lg">
          {loading ? <Loader2 className="animate-spin" /> : <><Zap className="mr-2 h-5 w-5" /> Initiate Mock Session</>}
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-12rem)]">
      {/* CHAT AREA */}
      <div className="lg:col-span-8 flex flex-col gap-4">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto space-y-8 pr-4 custom-scrollbar pb-10"
        >
          {messages.map((m, i) => (
            <div key={i} className={cn("flex gap-4", m.role === 'user' ? "flex-row-reverse" : "flex-row")}>
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border",
                m.role === 'ai' ? "bg-card border-border text-primary" : "bg-primary text-background"
              )}>
                {m.role === 'ai' ? <Bot className="w-6 h-6" /> : <User className="w-6 h-6" />}
              </div>
              <div className="flex flex-col gap-3 max-w-[85%]">
                <div className={cn(
                  "p-5 rounded-2xl text-sm leading-relaxed shadow-sm",
                  m.role === 'ai' ? "bg-card border border-border" : "bg-primary text-background font-medium"
                )}>
                  {m.content}
                </div>
                
                {m.analysis && (
                  <Card className="bg-white/5 border border-white/10 overflow-hidden">
                    <CardHeader className="bg-white/5 py-3 px-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                          <Zap className="w-3 h-3" /> Strict Analysis
                        </span>
                        <Badge variant="outline" className="text-[10px] font-mono">
                          Score: {m.analysis.overall_score}/100
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 space-y-6">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                          { label: 'Technical', val: m.analysis.technical_accuracy },
                          { label: 'Relevance', val: m.analysis.relevance },
                          { label: 'Comm.', val: m.analysis.communication },
                          { label: 'Confidence', val: m.analysis.confidence },
                          { label: 'Grammar', val: m.analysis.grammar },
                          { label: 'Vocabulary', val: m.analysis.vocabulary },
                          { label: 'Conciseness', val: m.analysis.conciseness },
                          { label: 'Readiness', val: m.analysis.interview_readiness }
                        ].map((stat, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="flex justify-between text-[10px] text-muted-foreground uppercase font-semibold">
                              <span>{stat.label}</span>
                              <span>{stat.val}%</span>
                            </div>
                            <Progress value={stat.val} className="h-1" />
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-white/5">
                        <div className="space-y-2">
                          <h4 className="text-[10px] font-bold uppercase tracking-widest text-amber-400 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Filler Words
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(m.analysis.filler_words).map(([word, count]) => (
                              <Badge key={word} variant="secondary" className={cn("text-[10px] bg-white/5", count > 0 && "text-amber-400 border-amber-400/30")}>
                                {word.replace('_', ' ')}: {count}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        {m.improvements && (
                          <div className="space-y-2">
                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-green-400 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Better Alternative
                            </h4>
                            <p className="text-xs text-muted-foreground italic line-clamp-3">"{m.improvements.sample_better_answer}"</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-card border border-border text-primary flex items-center justify-center animate-pulse">
                <Bot className="w-6 h-6" />
              </div>
              <div className="bg-card p-4 rounded-2xl border border-border flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span className="text-xs text-muted-foreground">DevDNA Coach is evaluating your response...</span>
              </div>
            </div>
          )}
        </div>

        {!completed && (
          <div className="pt-4 flex gap-2">
            <Textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Provide your answer transcript here..."
              className="min-h-[80px] bg-card border-border rounded-2xl"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <Button onClick={handleSend} disabled={loading || !input.trim()} className="h-auto px-6 bg-primary text-background rounded-2xl">
              <Send className="w-6 h-6" />
            </Button>
          </div>
        )}
      </div>

      {/* SIDEBAR ANALYSIS */}
      <div className="lg:col-span-4 space-y-6">
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-lg font-headline flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" /> Hiring Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {messages.filter(m => m.analysis).length > 0 ? (
              <>
                <div className="text-center p-6 rounded-2xl bg-white/5 border border-white/10">
                  <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground mb-1">Probability of Hire</p>
                  <p className="text-5xl font-bold text-primary">
                    {messages.findLast(m => m.improvements)?.improvements?.hiring_probability ?? 0}%
                  </p>
                  <Badge variant="outline" className="mt-3 border-primary/30 text-primary">
                    {messages.findLast(m => m.improvements)?.improvements?.placement_readiness ?? 'Evaluating...'}
                  </Badge>
                </div>

                <div className="space-y-4">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary">Critical Mistakes Detected</h4>
                  <div className="space-y-2">
                    {messages.findLast(m => m.improvements)?.improvements?.interview_mistakes.slice(0, 3).map((mistake, i) => (
                      <div key={i} className="flex gap-2 text-xs text-muted-foreground">
                        <XCircle className="w-3.5 h-3.5 text-destructive shrink-0 mt-0.5" />
                        <span>{mistake}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="py-10 text-center text-muted-foreground italic text-xs">
                Complete a response to see hiring metrics.
              </div>
            )}
          </CardContent>
        </Card>

        {completed && (
          <Button onClick={() => window.location.reload()} variant="outline" className="w-full rounded-xl py-6 border-dashed border-primary/30 text-primary">
            <RefreshCcw className="mr-2 w-4 h-4" /> Reset Mock Interview
          </Button>
        )}
      </div>
    </div>
  );
}

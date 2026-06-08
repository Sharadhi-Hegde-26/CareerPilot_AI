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
  Award
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

interface Message {
  role: 'ai' | 'user';
  content: string;
  feedback?: string;
  detailedScores?: {
    accuracy: number;
    communication: number;
    grammar: number;
    completeness: number;
  };
  recommendations?: string[];
}

export function InterviewCoach() {
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [jobDescription, setJobDescription] = useState('');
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
    // Simulate initial question for demo
    setTimeout(() => {
      setMessages([{ role: 'ai', content: "What is overfitting in machine learning?" }]);
      setLoading(false);
    }, 1000);
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    // Simulate AI feedback for demo
    setTimeout(() => {
      setMessages(prev => {
        const updated = [...prev];
        const lastIdx = updated.length - 1;
        updated[lastIdx] = { 
          ...updated[lastIdx], 
          detailedScores: {
            accuracy: 8,
            communication: 8,
            grammar: 9,
            completeness: 7
          },
          feedback: "Good explanation. You clearly understand the core concept.",
          recommendations: [
            "Add a real-world example to illustrate the concept",
            "Explain prevention techniques like regularization or dropout"
          ]
        };
        return [...updated, { role: 'ai', content: "Great. Now, could you explain the difference between L1 and L2 regularization?" }];
      });
      setLoading(false);
      // For demo purposes, we can mark completed after 1 response
      // setCompleted(true); 
    }, 1500);
  };

  if (!isStarted) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center space-y-8 animate-in fade-in duration-500">
        <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto glow-lavender border border-primary/20">
          <Mic2 className="w-10 h-10 text-primary" />
        </div>
        <div className="space-y-4">
          <h2 className="text-4xl font-headline font-bold">Mock Interview Coaching</h2>
          <p className="text-muted-foreground text-lg">Practice real-world interview scenarios with our advanced AI coach. Receive real-time feedback and performance scores.</p>
        </div>
        
        <Card className="bg-card/50 border-border/50 text-left">
          <CardHeader>
            <CardTitle className="text-lg">What are you preparing for?</CardTitle>
            <CardDescription>Optional: Add a job description to tailor the questions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea 
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste job description or role title here..."
              className="min-h-[120px]"
            />
            <Button onClick={startInterview} disabled={loading} className="w-full bg-primary text-background font-bold py-6 rounded-xl">
              {loading ? <Loader2 className="animate-spin" /> : <><Sparkles className="mr-2" /> Start Mock Interview</>}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-12rem)]">
      <div className="lg:col-span-2 flex flex-col gap-4">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto space-y-6 pr-4 custom-scrollbar"
        >
          {messages.map((m, i) => (
            <div key={i} className={cn("flex gap-4", m.role === 'user' ? "flex-row-reverse" : "flex-row")}>
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                m.role === 'ai' ? "bg-primary/20 text-primary" : "bg-secondary/20 text-secondary"
              )}>
                {m.role === 'ai' ? <Bot className="w-6 h-6" /> : <User className="w-6 h-6" />}
              </div>
              <div className="flex flex-col gap-2 max-w-[80%]">
                <div className={cn(
                  "p-4 rounded-2xl text-sm leading-relaxed",
                  m.role === 'ai' ? "bg-card/80 border border-border" : "bg-primary text-background font-medium"
                )}>
                  {m.content}
                </div>
                
                {m.detailedScores && (
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-muted-foreground space-y-3">
                    <div className="flex items-center justify-between font-semibold text-primary mb-2">
                      <span className="flex items-center gap-1"><Sparkles className="w-3 h-3" /> AI Coaching Feedback</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>Accuracy</span><span>{m.detailedScores.accuracy}/10</span></div>
                        <Progress value={m.detailedScores.accuracy * 10} className="h-1" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>Communication</span><span>{m.detailedScores.communication}/10</span></div>
                        <Progress value={m.detailedScores.communication * 10} className="h-1" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>Grammar</span><span>{m.detailedScores.grammar}/10</span></div>
                        <Progress value={m.detailedScores.grammar * 10} className="h-1" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>Completeness</span><span>{m.detailedScores.completeness}/10</span></div>
                        <Progress value={m.detailedScores.completeness * 10} className="h-1" />
                      </div>
                    </div>

                    <p className="mt-3 text-foreground/80">{m.feedback}</p>
                    
                    {m.recommendations && (
                      <ul className="space-y-1 mt-2">
                        {m.recommendations.map((rec, ri) => (
                          <li key={ri} className="flex gap-2">
                            <span className="text-primary">•</span> {rec}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary/20 text-primary flex items-center justify-center animate-pulse">
                <Bot className="w-6 h-6" />
              </div>
              <div className="bg-card/80 p-4 rounded-2xl border border-border flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span className="text-xs text-muted-foreground">AI Coach is thinking...</span>
              </div>
            </div>
          )}
        </div>

        {!completed && (
          <div className="pt-4 flex gap-2">
            <Textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your answer here..."
              className="min-h-[60px] resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <Button onClick={handleSend} disabled={loading || !input.trim()} className="h-auto px-6 bg-primary text-background rounded-xl">
              <Send className="w-5 h-5" />
            </Button>
          </div>
        )}

        {completed && (
          <div className="p-8 text-center glass-morphism rounded-2xl border-dashed border-primary/20">
            <h3 className="text-xl font-headline font-bold mb-2">Interview Completed!</h3>
            <p className="text-sm text-muted-foreground mb-6">You've successfully finished this mock session. Check your performance summary on the right.</p>
            <Button onClick={() => window.location.reload()} variant="outline" className="rounded-xl">
              <RefreshCcw className="mr-2 w-4 h-4" /> Start New Session
            </Button>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-lg font-headline flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" /> Overall Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-muted-foreground">Session Performance</span>
                <span>80%</span>
              </div>
              <Progress value={80} className="h-2" />
            </div>
            
            <div className="pt-6 border-t border-border/50">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary mb-4">Live Insights</h4>
              <div className="space-y-4">
                <div className="flex gap-3 text-xs leading-relaxed text-muted-foreground">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <p>Keep your technical definitions concise. You are doing great!</p>
                </div>
                <div className="flex gap-3 text-xs leading-relaxed text-muted-foreground">
                  <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-1.5 shrink-0" />
                  <p>Try using the STAR method for behavioral questions.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic2, 
  Send, 
  Loader2, 
  CheckCircle2, 
  User, 
  Bot, 
  ChevronRight,
  Star,
  RefreshCcw,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { aiMockInterviewCoaching, type AIMockInterviewCoachingOutput } from '@/ai/flows/ai-mock-interview-coaching';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

interface Message {
  role: 'ai' | 'user';
  content: string;
  feedback?: string;
  score?: number;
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
    try {
      const response = await aiMockInterviewCoaching({
        jobDescription: jobDescription || undefined,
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
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const history = messages.reduce((acc: any[], m, i) => {
        if (m.role === 'ai' && messages[i+1]?.role === 'user') {
          acc.push({ question: m.content, answer: messages[i+1].content });
        }
        return acc;
      }, []);

      const response = await aiMockInterviewCoaching({
        jobDescription: jobDescription || undefined,
        conversationHistory: history,
        lastUserAnswer: userMsg,
      });

      setMessages(prev => {
        const last = prev[prev.length - 1];
        const updated = [...prev];
        updated[prev.length - 1] = { ...last, feedback: response.feedback, score: response.score };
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
                
                {m.feedback && (
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-muted-foreground space-y-2">
                    <div className="flex items-center justify-between font-semibold text-primary">
                      <span className="flex items-center gap-1"><Sparkles className="w-3 h-3" /> AI Coaching Feedback</span>
                      <span className="px-2 py-0.5 rounded bg-primary/20 text-[10px]">{m.score}/10 Score</span>
                    </div>
                    <p>{m.feedback}</p>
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
              <Star className="w-5 h-5 text-amber-400" /> Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-muted-foreground">Clarity & Structure</span>
                <span>{messages.filter(m => m.score).length > 0 ? (messages.reduce((acc, m) => acc + (m.score || 0), 0) / messages.filter(m => m.score).length * 10).toFixed(0) : 0}%</span>
              </div>
              <Progress value={messages.filter(m => m.score).length > 0 ? (messages.reduce((acc, m) => acc + (m.score || 0), 0) / messages.filter(m => m.score).length * 10) : 0} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-muted-foreground">Technical Depth</span>
                <span>85%</span>
              </div>
              <Progress value={85} className="h-2" />
            </div>
            
            <div className="pt-6 border-t border-border/50">
              <h4 className="text-xs font-bold uppercase tracking-widest text-primary mb-4">Coach Insights</h4>
              <div className="space-y-4">
                <div className="flex gap-3 text-xs leading-relaxed text-muted-foreground">
                  <div className="w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0" />
                  <p>Your answers are strong but could benefit from more specific examples using the STAR method.</p>
                </div>
                <div className="flex gap-3 text-xs leading-relaxed text-muted-foreground">
                  <div className="w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0" />
                  <p>Great confidence in your communication. Keep the momentum!</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

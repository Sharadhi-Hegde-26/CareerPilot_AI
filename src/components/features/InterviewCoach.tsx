"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic2, 
  Square, 
  Play,
  Loader2, 
  User, 
  Bot, 
  RefreshCcw,
  Award,
  Zap,
  CheckCircle2,
  Volume2,
  AlertCircle,
  XCircle,
  Lightbulb,
  Target
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface Message {
  role: 'ai' | 'user';
  content: string;
  analysis?: any;
  audioUrl?: string;
}

const QUESTION_BANK = [
  "What is overfitting in machine learning and how can you prevent it?",
  "Explain the difference between SQL and NoSQL databases.",
  "What are React hooks and why do we use them?",
  "Describe the concept of REST APIs and status codes.",
  "How do you optimize a website's performance?"
];

const IDEAL_ANSWERS: Record<string, string> = {
  "What is overfitting in machine learning and how can you prevent it?": "Overfitting occurs when a model learns the training data too well, capturing noise and details that don't generalize to new data. You prevent it using techniques like cross-validation, regularization (L1/L2), pruning in decision trees, adding more training data, or using dropout layers in neural networks. A balanced model should have low bias and low variance.",
  "Explain the difference between SQL and NoSQL databases.": "SQL databases are relational, table-based, and use structured query language with a predefined schema (e.g., PostgreSQL). They are best for complex queries and ACID compliance. NoSQL databases are non-relational, document or key-value based (e.g., MongoDB), and have dynamic schemas. They excel in scalability and handling unstructured data.",
  "What are React hooks and why do we use them?": "React hooks (like useState, useEffect) are functions that let you 'hook into' React state and lifecycle features from functional components. We use them because they allow for better logic reuse without the complexity of class components, higher-order components, or render props. They make code cleaner and more readable.",
  "Describe the concept of REST APIs and status codes.": "REST (Representational State Transfer) is an architectural style for networked applications using HTTP. Key principles include statelessness and resource-based URLs. Status codes indicate the result: 200 (OK), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 404 (Not Found), and 500 (Internal Server Error).",
  "How do you optimize a website's performance?": "Optimization involves reducing bundle sizes via code splitting/tree shaking, optimizing images (WebP, lazy loading), utilizing CDN for static assets, implementing browser caching, minimizing HTTP requests, and optimizing critical rendering paths (deferring non-essential JS)."
};

export function InterviewCoach() {
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      
      recognitionRef.current.onresult = (event: any) => {
        let fullTranscript = '';
        // Iterate through all results to build the complete text history
        for (let i = 0; i < event.results.length; i++) {
          fullTranscript += event.results[i][0].transcript;
        }
        setTranscript(fullTranscript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'no-speech') {
          // Keep recording but notify user
          toast({
            title: "Microphone Silent",
            description: "No speech detected. Please speak up.",
          });
        }
      };
    }
  }, [toast]);

  const startInterview = () => {
    setLoading(true);
    setIsStarted(true);
    setTimeout(() => {
      setMessages([{ role: 'ai', content: QUESTION_BANK[0] }]);
      setLoading(false);
    }, 800);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      setTranscript('');

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
      };

      mediaRecorderRef.current.start();
      recognitionRef.current?.start();
      setIsRecording(true);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Microphone Access Denied",
        description: "Please enable microphone access to practice voice interviews.",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleSubmit = () => {
    if (!transcript.trim() || loading) return;

    const currentQuestion = QUESTION_BANK[qIndex];
    const userMsg = transcript;
    const currentAudio = audioUrl;
    setMessages(prev => [...prev, { role: 'user', content: userMsg, audioUrl: currentAudio || undefined }]);
    setLoading(true);
    setAudioUrl(null);
    setTranscript('');

    // STRICT FAANG EVALUATION LOGIC
    setTimeout(() => {
      const words = userMsg.trim().split(/\s+/);
      const wordCount = words.length;
      const lowerAnswer = userMsg.toLowerCase();
      
      let techScore = 0;
      let commScore = 0;
      let confScore = 70;
      let strengths = [];
      let weaknesses = [];

      // Scoring Tiers
      if (wordCount < 10) {
        techScore = 15;
        commScore = 20;
        weaknesses.push("Answer is too brief (less than 10 words)");
      } else if (wordCount < 30) {
        techScore = 45;
        commScore = 50;
        weaknesses.push("Lacks sufficient detail for a senior-level role");
      } else {
        techScore = 75;
        commScore = 80;
        strengths.push("Good length and structural flow");
      }

      // Keyword Verification (Strict)
      const questionKeywords: Record<string, string[]> = {
        "overfitting": ["generalize", "noise", "regularization", "dropout", "variance"],
        "sql": ["relational", "schema", "acid", "postgres", "queries"],
        "hooks": ["functional", "state", "lifecycle", "reuse", "cleaner"],
        "rest": ["stateless", "http", "resource", "urls", "status"],
        "optimize": ["splitting", "cdn", "caching", "bundle", "requests"]
      };

      const category = Object.keys(questionKeywords).find(k => currentQuestion.toLowerCase().includes(k)) || "";
      const matchedKeywords = questionKeywords[category]?.filter(k => lowerAnswer.includes(k)) || [];
      
      techScore = Math.min(techScore + (matchedKeywords.length * 5), 92);
      if (matchedKeywords.length > 3) strengths.push("Strong use of technical terminology");
      if (matchedKeywords.length < 2) weaknesses.push("Missing core technical concepts");

      // Confidence Penalties
      const fillers = ["um", "uh", "like", "basically", "actually", "you know"];
      const foundFillers = fillers.filter(f => lowerAnswer.includes(f));
      confScore -= foundFillers.length * 5;
      if (foundFillers.length > 2) weaknesses.push("Excessive use of filler words");

      const overall = Math.floor((techScore + commScore + confScore) / 3);
      let verdict = 'Poor';
      if (overall > 85) verdict = 'Excellent';
      else if (overall > 70) verdict = 'Good';
      else if (overall > 50) verdict = 'Average';

      const analysis = {
        technical_accuracy: techScore,
        communication: commScore,
        confidence: confScore,
        overall_score: overall,
        verdict,
        strengths: strengths.slice(0, 3),
        weaknesses: weaknesses.slice(0, 3),
        missing: ["Real-world application example", "Edge-case handling"],
        ideal: IDEAL_ANSWERS[currentQuestion],
        filler_words: {
          um: lowerAnswer.split('um').length - 1,
          uh: lowerAnswer.split('uh').length - 1,
          like: lowerAnswer.split('like').length - 1,
          you_know: lowerAnswer.split('you know').length - 1,
          basically: lowerAnswer.split('basically').length - 1,
          actually: lowerAnswer.split('actually').length - 1
        }
      };

      setMessages(prev => {
        const updated = [...prev];
        const lastIdx = updated.length - 1;
        updated[lastIdx] = { ...updated[lastIdx], analysis };
        
        const nextIdx = qIndex + 1;
        if (nextIdx >= QUESTION_BANK.length) {
          setCompleted(true);
          return [...updated, { role: 'ai', content: "Interview cycle complete. I've analyzed your performance through the lens of a FAANG lead. Review your metrics and the ideal answers provided." }];
        }
        
        setQIndex(nextIdx);
        return [...updated, { role: 'ai', content: QUESTION_BANK[nextIdx] }];
      });
      
      setLoading(false);
    }, 2000);
  };

  if (!isStarted) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center space-y-8 animate-in fade-in duration-500">
        <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto glow-lavender border border-primary/20">
          <Target className="w-10 h-10 text-primary" />
        </div>
        <div className="space-y-4">
          <h2 className="text-4xl font-headline font-bold">FAANG Interview Mentor</h2>
          <p className="text-muted-foreground text-lg">Strict FAANG-level evaluation. No inflated scores. Only high-stakes feedback.</p>
        </div>
        <Button onClick={startInterview} className="w-full max-w-md bg-primary text-background font-bold py-6 rounded-xl text-lg group">
          <Zap className="mr-2 h-5 w-5 group-hover:animate-pulse" /> Begin Mock Session
        </Button>
      </div>
    );
  }

  const lastMsgWithAnalysis = messages.findLast(m => m.analysis);
  const lastAnalysis = lastMsgWithAnalysis?.analysis;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-12rem)]">
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-8 pr-4 custom-scrollbar pb-10">
          {messages.map((m, i) => (
            <div key={i} className={cn("flex gap-4", m.role === 'user' ? "flex-row-reverse" : "flex-row")}>
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border", m.role === 'ai' ? "bg-card border-border text-primary" : "bg-primary text-background")}>
                {m.role === 'ai' ? <Bot className="w-6 h-6" /> : <User className="w-6 h-6" />}
              </div>
              <div className={cn("flex flex-col gap-2 max-w-[85%]", m.role === 'user' && "items-end")}>
                <div className={cn("p-5 rounded-2xl text-sm leading-relaxed shadow-sm", m.role === 'ai' ? "bg-card border border-border" : "bg-primary text-background font-medium")}>
                  {m.content}
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-card border border-border text-primary flex items-center justify-center animate-pulse"><Bot className="w-6 h-6" /></div>
              <div className="bg-card p-4 rounded-2xl border border-border flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span className="text-xs text-muted-foreground">Strict Recruiter Evaluation...</span>
              </div>
            </div>
          )}
        </div>

        {!completed && (
          <div className="bg-card border border-border rounded-3xl p-6 shadow-xl">
            <div className="flex flex-col items-center justify-center space-y-6">
              {isRecording ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center animate-pulse relative">
                    <div className="absolute inset-0 rounded-full border-4 border-red-500/20 scale-150 animate-ping" />
                    <Mic2 className="w-8 h-8 text-red-500" />
                  </div>
                  <Button variant="destructive" size="lg" onClick={stopRecording} className="rounded-full px-8 py-6">
                    <Square className="w-5 h-5 mr-2" /> Finish Answer
                  </Button>
                  <p className="text-xs text-red-400 font-medium animate-pulse">Recording full audio... speak clearly.</p>
                </div>
              ) : (
                <div className="w-full flex flex-col items-center gap-4">
                  {!audioUrl ? (
                    <Button onClick={startRecording} className="w-20 h-20 rounded-full bg-primary text-background hover:scale-105 transition-transform shadow-xl shadow-primary/20">
                      <Mic2 className="w-10 h-10" />
                    </Button>
                  ) : (
                    <div className="w-full space-y-4">
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                        <p className="text-[10px] font-bold uppercase text-muted-foreground mb-2 flex items-center gap-1">
                          <Volume2 className="w-3 h-3" /> Transcript Review
                        </p>
                        <p className="text-sm text-foreground/90 italic">"{transcript || 'No transcript generated.'}"</p>
                      </div>
                      <div className="flex gap-3">
                        <Button variant="outline" onClick={() => { setAudioUrl(null); setTranscript(''); }} className="flex-1 rounded-xl py-6 border-dashed border-primary/30">
                          <RefreshCcw className="w-4 h-4 mr-2" /> Re-record
                        </Button>
                        <Button onClick={handleSubmit} className="flex-2 px-12 py-6 rounded-xl bg-primary text-background font-bold">
                          Submit to Recruiter
                        </Button>
                      </div>
                    </div>
                  )}
                  {!audioUrl && <p className="text-xs text-muted-foreground">Click the mic to record your full answer</p>}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-5 space-y-6">
        <Card className="bg-card/50 border-border/50">
          <CardHeader><CardTitle className="text-lg font-headline flex items-center gap-2"><Award className="w-5 h-5 text-amber-400" /> FAANG Audit</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            {lastAnalysis ? (
              <div className="space-y-6 animate-in fade-in duration-500">
                <div className="text-center p-6 rounded-2xl bg-white/5 border border-white/10 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-2">
                    <Badge variant="outline" className={cn(
                      "text-[10px] font-black uppercase",
                      lastAnalysis.verdict === 'Excellent' ? "text-green-500 border-green-500/30" :
                      lastAnalysis.verdict === 'Good' ? "text-primary border-primary/30" : "text-amber-500 border-amber-500/30"
                    )}>{lastAnalysis.verdict}</Badge>
                  </div>
                  <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground mb-1">Recruiter Ready Score</p>
                  <p className="text-5xl font-bold text-primary">{lastAnalysis.overall_score}%</p>
                </div>

                <div className="space-y-4">
                   <div className="space-y-1">
                      <div className="flex justify-between text-[10px] uppercase font-bold text-muted-foreground"><span>Technical Accuracy</span><span>{lastAnalysis.technical_accuracy}%</span></div>
                      <Progress value={lastAnalysis.technical_accuracy} className="h-1 bg-white/5" />
                   </div>
                   <div className="space-y-1">
                      <div className="flex justify-between text-[10px] uppercase font-bold text-muted-foreground"><span>Communication</span><span>{lastAnalysis.communication}%</span></div>
                      <Progress value={lastAnalysis.communication} className="h-1 bg-white/5" />
                   </div>
                   <div className="space-y-1">
                      <div className="flex justify-between text-[10px] uppercase font-bold text-muted-foreground"><span>Confidence</span><span>{lastAnalysis.confidence}%</span></div>
                      <Progress value={lastAnalysis.confidence} className="h-1 bg-white/5" />
                   </div>
                </div>

                <div className="p-4 rounded-xl bg-muted/20 border border-white/5">
                  <p className="text-[10px] font-bold uppercase text-muted-foreground mb-3">Filler Word Count</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(lastAnalysis.filler_words).map(([word, count]) => (
                      <Badge key={word} variant="secondary" className="bg-white/5 hover:bg-white/10 transition-colors">
                        <span className="capitalize">{word.replace('_', ' ')}:</span>
                        <span className="ml-1 text-primary">{count as number}</span>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase text-red-400 flex items-center gap-1"><XCircle className="w-3 h-3" /> Weaknesses</p>
                    {lastAnalysis.weaknesses.map((w: string, i: number) => (
                      <p key={i} className="text-[10px] text-muted-foreground">• {w}</p>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase text-green-400 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Strengths</p>
                    {lastAnalysis.strengths.map((s: string, i: number) => (
                      <p key={i} className="text-[10px] text-muted-foreground">• {s}</p>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                  <p className="text-[10px] font-bold uppercase text-primary mb-2 flex items-center gap-1"><Lightbulb className="w-3 h-3" /> Ideal Answer Reference</p>
                  <p className="text-[11px] text-foreground/80 leading-relaxed italic">"{lastAnalysis.ideal}"</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-10 opacity-30 text-center">
                <AlertCircle className="w-10 h-10 mb-2" />
                <p className="text-xs">Provide an answer to start the FAANG audit.</p>
              </div>
            )}
          </CardContent>
        </Card>
        {completed && <Button onClick={() => window.location.reload()} variant="outline" className="w-full rounded-xl py-6 border-dashed border-primary/30 text-primary"><RefreshCcw className="mr-2 w-4 h-4" /> Start New Session</Button>}
      </div>
    </div>
  );
}

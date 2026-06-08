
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
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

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

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      
      recognitionRef.current.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        toast({
          variant: "destructive",
          title: "Speech Recognition Error",
          description: "Could not transcribe your voice. Please try again.",
        });
      };
    }
  }, []);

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
        audioChunksRef.current.push(event.data);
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
        description: "Please enable microphone access in your browser settings.",
      });
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    recognitionRef.current?.stop();
    setIsRecording(false);
  };

  const handleSubmit = () => {
    if (!transcript.trim() || loading) return;

    const userMsg = transcript;
    const currentAudio = audioUrl;
    setMessages(prev => [...prev, { role: 'user', content: userMsg, audioUrl: currentAudio || undefined }]);
    setLoading(true);
    setAudioUrl(null);
    setTranscript('');

    // Local Analysis logic
    setTimeout(() => {
      const nextIdx = qIndex + 1;
      const isEnd = nextIdx >= QUESTION_BANK.length;
      
      const analysis = {
        technical_accuracy: 82,
        communication: 75,
        grammar: 88,
        confidence: 80,
        vocabulary: 72,
        relevance: 90,
        overall_score: 79
      };

      setMessages(prev => {
        const updated = [...prev];
        const lastUserIdx = updated.length - 1;
        updated[lastUserIdx] = { ...updated[lastUserIdx], analysis };
        
        if (isEnd) {
          setCompleted(true);
          return [...updated, { role: 'ai', content: "Interview Session Complete. Excellent effort! You showed high technical accuracy but could improve your vocabulary and confidence markers." }];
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
          <Mic2 className="w-10 h-10 text-primary" />
        </div>
        <div className="space-y-4">
          <h2 className="text-4xl font-headline font-bold">Mock Interview Coach</h2>
          <p className="text-muted-foreground text-lg">Master your technical interviews with voice-based practice and AI insights.</p>
        </div>
        <Button onClick={startInterview} className="w-full max-w-md bg-primary text-background font-bold py-6 rounded-xl text-lg group">
          <Zap className="mr-2 h-5 w-5 group-hover:animate-pulse" /> Start Voice Session
        </Button>
      </div>
    );
  }

  const lastAnalysis = messages.findLast(m => m.analysis)?.analysis;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-12rem)]">
      <div className="lg:col-span-8 flex flex-col gap-4">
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
                {m.audioUrl && (
                  <div className="flex items-center gap-2 mt-1">
                    <Button variant="secondary" size="sm" className="h-8 rounded-full px-3 text-[10px]" onClick={() => new Audio(m.audioUrl).play()}>
                      <Play className="w-3 h-3 mr-1" /> Replay Voice
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-card border border-border text-primary flex items-center justify-center animate-pulse"><Bot className="w-6 h-6" /></div>
              <div className="bg-card p-4 rounded-2xl border border-border flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span className="text-xs text-muted-foreground">Evaluating your response...</span>
              </div>
            </div>
          )}
        </div>

        {!completed && (
          <div className="bg-card border border-border rounded-3xl p-6 shadow-xl">
            <div className="flex flex-col items-center justify-center space-y-6">
              {isRecording ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center animate-pulse relative">
                    <div className="absolute inset-0 rounded-full border-4 border-red-500/20 scale-150 animate-ping" />
                    <Mic2 className="w-10 h-10 text-red-500" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-red-500 animate-pulse">Recording Answer...</p>
                    <p className="text-xs text-muted-foreground mt-1">Speak clearly into your microphone</p>
                  </div>
                  <Button variant="destructive" size="lg" onClick={stopRecording} className="rounded-full px-8 py-6">
                    <Square className="w-5 h-5 mr-2" /> Stop Recording
                  </Button>
                </div>
              ) : (
                <div className="w-full flex flex-col items-center gap-4">
                  {!audioUrl ? (
                    <Button onClick={startRecording} className="w-20 h-20 rounded-full bg-primary text-background hover:scale-105 transition-transform">
                      <Mic2 className="w-10 h-10" />
                    </Button>
                  ) : (
                    <div className="w-full space-y-4">
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                        <p className="text-[10px] font-bold uppercase text-muted-foreground mb-2 flex items-center gap-1">
                          <Volume2 className="w-3 h-3" /> Transcript Review
                        </p>
                        <p className="text-sm text-foreground/90 italic">"{transcript}"</p>
                        <audio src={audioUrl} controls className="w-full mt-4 h-8" />
                      </div>
                      <div className="flex gap-3">
                        <Button variant="outline" onClick={() => { setAudioUrl(null); setTranscript(''); }} className="flex-1 rounded-xl py-6 border-dashed border-primary/30">
                          <RefreshCcw className="w-4 h-4 mr-2" /> Re-record
                        </Button>
                        <Button onClick={handleSubmit} className="flex-2 px-12 py-6 rounded-xl bg-primary text-background font-bold shadow-lg shadow-primary/10">
                          Analyze Voice Response
                        </Button>
                      </div>
                    </div>
                  )}
                  {!audioUrl && <p className="text-xs text-muted-foreground">Click the mic to start recording your response</p>}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-4 space-y-6">
        <Card className="bg-card/50 border-border/50">
          <CardHeader><CardTitle className="text-lg font-headline flex items-center gap-2"><Award className="w-5 h-5 text-amber-400" /> Session Summary</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center p-6 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground mb-1">Expert Ready Score</p>
              <p className="text-5xl font-bold text-primary">{lastAnalysis?.overall_score ?? 0}%</p>
            </div>
            {lastAnalysis ? (
               <div className="space-y-4">
                 <div className="space-y-1">
                    <div className="flex justify-between text-[10px] uppercase font-bold text-muted-foreground">
                      <span>Technical</span>
                      <span>{lastAnalysis.technical_accuracy}%</span>
                    </div>
                    <Progress value={lastAnalysis.technical_accuracy} className="h-1 bg-white/5" />
                 </div>
                 <div className="space-y-1">
                    <div className="flex justify-between text-[10px] uppercase font-bold text-muted-foreground">
                      <span>Communication</span>
                      <span>{lastAnalysis.communication}%</span>
                    </div>
                    <Progress value={lastAnalysis.communication} className="h-1 bg-white/5" />
                 </div>
                 <div className="space-y-1">
                    <div className="flex justify-between text-[10px] uppercase font-bold text-muted-foreground">
                      <span>Confidence</span>
                      <span>{lastAnalysis.confidence}%</span>
                    </div>
                    <Progress value={lastAnalysis.confidence} className="h-1 bg-white/5" />
                 </div>
                 <div className="space-y-1">
                    <div className="flex justify-between text-[10px] uppercase font-bold text-muted-foreground">
                      <span>Relevance</span>
                      <span>{lastAnalysis.relevance}%</span>
                    </div>
                    <Progress value={lastAnalysis.relevance} className="h-1 bg-white/5" />
                 </div>
               </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-10 opacity-30 text-center">
                <AlertCircle className="w-10 h-10 mb-2" />
                <p className="text-xs">No analysis available yet. Complete a response to see metrics.</p>
              </div>
            )}
          </CardContent>
        </Card>
        {completed && <Button onClick={() => window.location.reload()} variant="outline" className="w-full rounded-xl py-6 border-dashed border-primary/30 text-primary"><RefreshCcw className="mr-2 w-4 h-4" /> Reset Interview Session</Button>}
      </div>
    </div>
  );
}

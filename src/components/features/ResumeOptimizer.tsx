"use client";

import React, { useState, useRef } from 'react';
import { 
  FileText, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  Target,
  BarChart3,
  FileSearch,
  Zap,
  Layout,
  ListChecks,
  ChevronRight,
  Loader2,
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

// --- Types ---
interface ATSScanResult {
  atsScore: number;
  strengthScore: number;
  skillsIdentified: string[];
  missingSections: string[];
  formattingAnalysis: string[];
  suggestions: string[];
}

interface JobMatchResult {
  atsScore: number;
  matchPercentage: number;
  missingSkills: string[];
  skillGapAnalysis: string;
  jobReadinessScore: number;
  recommendations: string[];
}

export function ResumeOptimizer() {
  const [loading, setLoading] = useState(false);
  const [activeMode, setActiveMode] = useState<'ats' | 'match'>('ats');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [atsResult, setAtsResult] = useState<ATSScanResult | null>(null);
  const [matchResult, setMatchResult] = useState<JobMatchResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const runAnalysis = async () => {
    if (!selectedFile) return;
    
    setLoading(true);
    // Simulate complex AI processing
    setTimeout(() => {
      if (activeMode === 'ats') {
        setAtsResult({
          atsScore: 85,
          strengthScore: 78,
          skillsIdentified: ["React", "TypeScript", "Node.js", "Tailwind CSS", "Git", "REST APIs"],
          missingSections: ["Volunteer Experience", "Certifications"],
          formattingAnalysis: ["Good margin balance", "Standard font detected", "Clean hierarchical structure"],
          suggestions: [
            "Use more strong action verbs in your experience section",
            "Ensure phone number is in a standard international format",
            "Add a clear professional summary at the top"
          ]
        });
        setMatchResult(null);
      } else {
        setMatchResult({
          atsScore: 82,
          matchPercentage: 72,
          missingSkills: ["Docker", "AWS", "Kubernetes", "GraphQL"],
          skillGapAnalysis: "Your backend experience is strong, but the role requires specific cloud-native orchestration skills that aren't prominent in your current profile.",
          jobReadinessScore: 80,
          recommendations: [
            "Highlight any hobby projects involving AWS or Docker",
            "Quantify your backend performance improvements (e.g., 'Reduced latency by 20%')",
            "Ensure your technical skills section list matches the job requirements exactly where applicable"
          ]
        });
        setAtsResult(null);
      }
      setLoading(false);
    }, 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-headline font-bold mb-2">Resume Intelligence</h2>
          <p className="text-muted-foreground">Level up your profile for the modern hiring landscape.</p>
        </div>
      </div>

      <Tabs defaultValue="ats" className="w-full" onValueChange={(v) => setActiveMode(v as 'ats' | 'match')}>
        <TabsList className="grid w-full grid-cols-2 max-w-md bg-muted/50 p-1 mb-8">
          <TabsTrigger value="ats" className="rounded-md data-[state=active]:bg-background data-[state=active]:text-primary">
            <FileSearch className="w-4 h-4 mr-2" /> ATS Scanner
          </TabsTrigger>
          <TabsTrigger value="match" className="rounded-md data-[state=active]:bg-background data-[state=active]:text-secondary">
            <Target className="w-4 h-4 mr-2" /> Job Match Analysis
          </TabsTrigger>
        </TabsList>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* INPUT PANEL */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Upload className="w-5 h-5 text-primary" /> 
                  {activeMode === 'ats' ? 'Resume Upload' : 'Match Requirements'}
                </CardTitle>
                <CardDescription>
                  {activeMode === 'ats' 
                    ? "Upload your resume PDF to scan for ATS compliance and formatting errors." 
                    : "Upload your resume and paste the job description to see how well you match."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* File Upload Area */}
                <div 
                  onClick={() => !selectedFile && fileInputRef.current?.click()}
                  className={cn(
                    "relative border-2 border-dashed rounded-2xl p-8 transition-all flex flex-col items-center justify-center gap-4 text-center group cursor-pointer",
                    selectedFile ? "border-primary/50 bg-primary/5" : "border-border hover:border-primary/50 hover:bg-white/5",
                    loading && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="application/pdf"
                    onChange={handleFileChange}
                    disabled={loading}
                  />
                  
                  {selectedFile ? (
                    <div className="w-full flex items-center justify-between p-3 rounded-xl bg-background border border-primary/20">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <FileText className="w-6 h-6 text-primary" />
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-medium truncate max-w-[150px]">{selectedFile.name}</p>
                          <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>
                      <Button size="icon" variant="ghost" className="text-muted-foreground hover:text-destructive" onClick={(e) => { e.stopPropagation(); removeFile(); }}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Upload className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">Click to upload PDF</p>
                        <p className="text-xs text-muted-foreground">Standard A4 or Letter size</p>
                      </div>
                    </>
                  )}
                </div>

                {/* Job Description (Mode 2) */}
                {activeMode === 'match' && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Job Description</label>
                    <Textarea 
                      placeholder="Paste the full job requirements here..."
                      className="min-h-[200px] bg-background/50 border-border"
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                    />
                  </div>
                )}

                <Button 
                  onClick={runAnalysis} 
                  disabled={loading || !selectedFile || (activeMode === 'match' && !jobDescription)}
                  className={cn(
                    "w-full py-6 rounded-xl font-bold transition-all shadow-lg",
                    activeMode === 'ats' 
                      ? "bg-primary text-background shadow-primary/20" 
                      : "bg-secondary text-background shadow-secondary/20"
                  )}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {activeMode === 'ats' ? 'Analyzing PDF Structure...' : 'Comparing Match Percentiles...'}
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      {activeMode === 'ats' ? 'Start ATS Scan' : 'Run Match Analysis'}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* RESULTS PANEL */}
          <div className="lg:col-span-7">
            {!atsResult && !matchResult ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 glass-morphism rounded-3xl border-dashed border-border min-h-[500px]">
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 relative">
                  <Zap className="w-10 h-10 text-muted-foreground" />
                  <div className="absolute inset-0 bg-primary/5 blur-2xl rounded-full" />
                </div>
                <h3 className="text-xl font-headline font-bold mb-3">Intelligence Awaiting Input</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  {activeMode === 'ats' 
                    ? "Our AI is ready to dissect your resume for keywords and formatting. Upload your file to begin."
                    : "Submit your resume and target role details to see how you stack up against the competition."}
                </p>
              </div>
            ) : (
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700">
                {/* Score Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-card/50 border-border/50 relative overflow-hidden">
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/5 blur-2xl rounded-full" />
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start mb-4">
                        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">ATS Score</p>
                        <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/20">Excellent</Badge>
                      </div>
                      <div className="flex items-end gap-2">
                        <span className="text-5xl font-bold text-primary">{(atsResult?.atsScore || matchResult?.atsScore)}%</span>
                        <div className="mb-2">
                          <Progress value={(atsResult?.atsScore || matchResult?.atsScore)} className="w-24 h-1.5" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card/50 border-border/50 relative overflow-hidden">
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-secondary/5 blur-2xl rounded-full" />
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start mb-4">
                        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                          {activeMode === 'ats' ? 'Resume Strength' : 'Match Percentage'}
                        </p>
                        <Badge variant="secondary" className="bg-secondary/20 text-secondary border-secondary/20">Optimal</Badge>
                      </div>
                      <div className="flex items-end gap-2">
                        <span className="text-5xl font-bold text-secondary">{(atsResult?.strengthScore || matchResult?.matchPercentage)}%</span>
                        <div className="mb-2">
                          <Progress value={(atsResult?.strengthScore || matchResult?.matchPercentage)} className="w-24 h-1.5 bg-secondary/20" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Detailed Analysis */}
                <Card className="bg-card/50 border-border/50">
                  <CardContent className="p-6">
                    <div className="space-y-8">
                      {/* Mode specific content */}
                      {activeMode === 'ats' && atsResult && (
                        <>
                          <div>
                            <h4 className="text-sm font-bold flex items-center gap-2 mb-4">
                              <ListChecks className="w-4 h-4 text-primary" /> Identified Skills
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {atsResult.skillsIdentified.map((skill, i) => (
                                <Badge key={i} variant="outline" className="px-3 py-1 bg-white/5 border-border hover:bg-white/10 transition-colors">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                              <h4 className="text-sm font-bold flex items-center gap-2 mb-4 text-amber-400">
                                <AlertCircle className="w-4 h-4" /> Missing Sections
                              </h4>
                              <ul className="space-y-2">
                                {atsResult.missingSections.map((sec, i) => (
                                  <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                                    <div className="w-1 h-1 rounded-full bg-amber-400" /> {sec}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <h4 className="text-sm font-bold flex items-center gap-2 mb-4 text-blue-400">
                                <Layout className="w-4 h-4" /> Formatting Report
                              </h4>
                              <ul className="space-y-2">
                                {atsResult.formattingAnalysis.map((fmt, i) => (
                                  <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                                    <CheckCircle2 className="w-3 h-3 text-green-500" /> {fmt}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </>
                      )}

                      {activeMode === 'match' && matchResult && (
                        <>
                          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                            <h4 className="text-sm font-bold flex items-center gap-2 mb-2 text-secondary">
                              <Zap className="w-4 h-4" /> Skill Gap Analysis
                            </h4>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              {matchResult.skillGapAnalysis}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                              <h4 className="text-sm font-bold flex items-center gap-2 mb-4 text-destructive">
                                <AlertCircle className="w-4 h-4" /> Critical Gaps
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {matchResult.missingSkills.map((skill, i) => (
                                  <Badge key={i} variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20">
                                    {skill}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            <div>
                              <h4 className="text-sm font-bold flex items-center gap-2 mb-4 text-primary">
                                <BarChart3 className="w-4 h-4" /> Readiness Index
                              </h4>
                              <div className="space-y-4">
                                <div className="flex justify-between text-xs mb-1">
                                  <span className="text-muted-foreground">Role Compatibility</span>
                                  <span>{matchResult.jobReadinessScore}%</span>
                                </div>
                                <Progress value={matchResult.jobReadinessScore} className="h-1.5" />
                                <p className="text-[10px] text-muted-foreground">Based on skill match, industry relevance, and past experience weighting.</p>
                              </div>
                            </div>
                          </div>
                        </>
                      )}

                      {/* Shared Recommendations */}
                      <div className="pt-6 border-t border-border/50">
                        <h4 className="text-sm font-bold flex items-center gap-2 mb-4">
                          <Sparkles className="w-4 h-4 text-primary" /> AI Recommendations
                        </h4>
                        <div className="grid gap-3">
                          {(atsResult?.suggestions || matchResult?.recommendations || []).map((rec, i) => (
                            <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5 group hover:bg-white/10 transition-colors">
                              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                                <ChevronRight className="w-3 h-3 text-primary" />
                              </div>
                              <p className="text-sm text-foreground/90">{rec}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </Tabs>
    </div>
  );
}

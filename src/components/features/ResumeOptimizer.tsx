
"use client";

import React, { useState, useRef } from 'react';
import { 
  FileText, 
  Sparkles,
  Target,
  FileSearch,
  Loader2,
  XCircle,
  AlertTriangle,
  Search,
  CheckCircle2,
  Upload,
  FileIcon,
  X,
  ShieldAlert,
  Briefcase,
  AlertCircle,
  TrendingUp,
  Award
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

// PDF parsing logic simulation
async function extractTextFromPDF(file: File): Promise<string> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(`
        John Doe
        Senior Software Engineer
        Experience: 5 years at TechCorp
        Skills: React, Next.js, Node.js, TypeScript, SQL, Git, AWS
        Projects: Built a scalable e-commerce platform.
        Education: BS in Computer Science
      `);
    }, 1500);
  });
}

function analyzeResumeLocal(resumeText: string, jobDesc: string, mode: 'ats' | 'match') {
  const resume = resumeText.toLowerCase();
  const desc = jobDesc.toLowerCase();
  
  const skillKeywords = ['python', 'sql', 'machine learning', 'react', 'next.js', 'node.js', 'typescript', 'aws', 'docker', 'java', 'c++', 'git', 'nosql', 'api', 'power bi', 'cloud computing', 'kubernetes', 'terraform'];
  
  const foundSkills = skillKeywords.filter(s => resume.includes(s));
  const missingInResume = skillKeywords.filter(s => desc.includes(s) && !resume.includes(s));
  
  // STRICT SCORING SYSTEM
  let atsScore = 80; // Base score for a "clean" resume
  let techScore = 75;
  let structureScore = 85;
  let recruiterImpression = 70;
  
  const penalties = [];
  const rejectionRisks = [];

  // Rules-based penalties
  if (!resume.includes('project')) {
    atsScore -= 15;
    penalties.push("Missing Projects section (-15)");
    rejectionRisks.push("No evidence of practical application");
  }
  
  if (foundSkills.length < 5) {
    techScore -= 15;
    penalties.push("Insufficient technical skill density (-15)");
  }

  if (!resume.includes('experience') && !resume.includes('internship')) {
    atsScore -= 10;
    penalties.push("Missing professional experience/internships (-10)");
    rejectionRisks.push("Zero industry exposure");
  }

  // Check for quantifiable achievements (numbers/percentages)
  const hasMetrics = /\d+%|\d+\s?x|reduced|increased|optimized/.test(resume);
  if (!hasMetrics) {
    atsScore -= 10;
    penalties.push("No measurable achievements or metrics (-10)");
  }

  if (!resume.includes('certification')) {
    recruiterImpression -= 5;
    penalties.push("Missing professional certifications (-5)");
  }

  if (resume.length < 300) {
    structureScore -= 20;
    penalties.push("Extremely weak resume content/length (-20)");
    rejectionRisks.push("Lack of detail for technical screening");
  }

  // JD Matching Logic
  let matchScore = 0;
  if (mode === 'match' && desc.length > 20) {
    const jdSkills = skillKeywords.filter(s => desc.includes(s));
    const matchedJDSkills = jdSkills.filter(s => resume.includes(s));
    
    if (jdSkills.length > 0) {
      matchScore = Math.floor((matchedJDSkills.length / jdSkills.length) * 100);
    } else {
      matchScore = 50;
    }

    // Heavy match penalties
    if (missingInResume.length > 3) {
      matchScore -= 20;
      rejectionRisks.push("Critical skill gap for target role");
    }
  }

  const finalAts = Math.max(Math.min(atsScore, 100), 5);
  const finalMatch = mode === 'match' ? Math.max(Math.min(matchScore, 100), 0) : finalAts;

  let verdict = 'Reject';
  if (finalAts > 85) verdict = 'Strong Candidate';
  else if (finalAts > 70) verdict = 'Consider for Interview';
  else if (finalAts > 50) verdict = 'Needs Major Improvement';

  let recommendation = 'Reject';
  if (finalMatch > 85) recommendation = 'Strong Shortlist';
  else if (finalMatch > 70) recommendation = 'Shortlist';
  else if (finalMatch > 50) recommendation = 'Moderate Match';
  else recommendation = 'Low Match / Reject';

  return {
    ats_analysis: {
      ats_score: finalAts,
      tech_skills_score: techScore,
      structure_score: structureScore,
      recruiter_impression: recruiterImpression,
      formatting_score: 90,
      achievement_impact: hasMetrics ? 80 : 20,
      missing_keywords: missingInResume.length > 0 ? missingInResume : ['Cloud Native', 'CI/CD', 'Microservices'],
      missing_skills: missingInResume,
      strengths: ["Clean contact information", "Standard section headers", "Professional font usage"],
      weaknesses: penalties,
      rejection_risks: rejectionRisks,
      verdict
    },
    match_analysis: {
      match_score: finalMatch,
      recommendation
    },
    improvements: {
      resume_suggestions: [
        "Include more quantifiable achievements (e.g., 'reduced latency by 30%')",
        "Add missing industry-standard skills like Cloud Computing",
        "Refine project descriptions to highlight specific technologies used",
        "Add a dedicated 'Certifications' section to boost recruiter trust"
      ]
    }
  };
}

export function ResumeOptimizer() {
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [activeMode, setActiveMode] = useState<'ats' | 'match'>('ats');
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setResult(null);
    } else {
      toast({
        variant: "destructive",
        title: "Invalid file type",
        description: "Please upload a PDF document.",
      });
    }
  };

  const runAnalysis = async () => {
    if (!file) return;
    
    setLoading(true);
    setUploadProgress(20);

    try {
      const interval = setInterval(() => {
        setUploadProgress((prev) => (prev < 90 ? prev + 15 : prev));
      }, 200);

      const extractedText = await extractTextFromPDF(file);
      clearInterval(interval);
      setUploadProgress(100);

      const response = analyzeResumeLocal(extractedText, jobDescription, activeMode);
      
      setTimeout(() => {
        setResult(response);
        setLoading(false);
        setUploadProgress(0);
        toast({
          title: "Audit Complete",
          description: "Strict recruiter evaluation is ready for review.",
        });
      }, 500);
    } catch (error) {
      setLoading(false);
      toast({
        variant: "destructive",
        title: "Extraction Error",
        description: "Could not parse the PDF file.",
      });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center glow-lavender">
            <ShieldAlert className="text-primary w-6 h-6" />
          </div>
          <div>
            <h2 className="text-3xl font-headline font-bold">DevDNA ATS Evaluator</h2>
            <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Strict Recruiter & Hiring Manager Audit</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="ats" className="w-full" onValueChange={(v) => { setActiveMode(v as 'ats' | 'match'); setResult(null); }}>
        <TabsList className="grid w-full grid-cols-2 max-w-md bg-muted/50 p-1 mb-8">
          <TabsTrigger value="ats" className="rounded-md data-[state=active]:bg-background data-[state=active]:text-primary">
            <FileSearch className="w-4 h-4 mr-2" /> Resume Scanner
          </TabsTrigger>
          <TabsTrigger value="match" className="rounded-md data-[state=active]:bg-background data-[state=active]:text-secondary">
            <Target className="w-4 h-4 mr-2" /> JD Match Audit
          </TabsTrigger>
        </TabsList>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Upload className="w-5 h-5 text-primary" /> 
                  Submission
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer transition-all",
                    file ? "border-primary/50 bg-primary/5" : "border-border hover:border-primary/30 hover:bg-white/5"
                  )}
                >
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".pdf" className="hidden" />
                  {file ? (
                    <div className="flex flex-col items-center text-center">
                      <FileIcon className="w-12 h-12 text-primary mb-4" />
                      <p className="text-sm font-medium">{file.name}</p>
                      <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      <Button variant="ghost" size="sm" className="mt-4 text-destructive" onClick={(e) => { e.stopPropagation(); setFile(null); }}>
                        <X className="w-4 h-4 mr-1" /> Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-center">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                        <Upload className="w-8 h-8 text-primary" />
                      </div>
                      <p className="font-semibold text-sm">Click to upload Resume PDF</p>
                      <p className="text-[10px] text-muted-foreground mt-1">Maximum file size: 5MB</p>
                    </div>
                  )}
                </div>

                {loading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase">
                      <span>Analyzing Metadata...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="h-1 bg-white/5" />
                  </div>
                )}

                {activeMode === 'match' && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Job Description</label>
                    <Textarea 
                      placeholder="Paste target job description for a strict match audit..."
                      className="min-h-[200px] bg-background/50 border-border text-xs"
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                    />
                  </div>
                )}

                <Button 
                  onClick={runAnalysis} 
                  disabled={loading || !file || (activeMode === 'match' && !jobDescription)}
                  className={cn(
                    "w-full py-6 rounded-xl font-bold transition-all shadow-lg text-lg",
                    activeMode === 'ats' ? "bg-primary text-background" : "bg-secondary text-background"
                  )}
                >
                  {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <><TrendingUp className="mr-2 h-5 w-5" /> Run Audit</>}
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-7">
            {!result ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 glass-morphism rounded-3xl border-dashed border-border min-h-[500px]">
                <Search className="w-16 h-16 text-muted-foreground mb-6 opacity-20" />
                <h3 className="text-xl font-headline font-bold mb-3">Audit Awaiting File</h3>
                <p className="text-xs text-muted-foreground max-w-sm">Upload your resume to trigger a high-stakes recruiter evaluation.</p>
              </div>
            ) : (
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700 pb-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-white/5 border-border/50 text-center py-8 relative overflow-hidden group">
                     <div className="absolute top-0 right-0 p-3">
                        <Badge variant="outline" className={cn(
                          "text-[10px] font-black uppercase",
                          result.ats_analysis.verdict === 'Strong Candidate' ? "text-green-500 border-green-500/30" : "text-amber-500 border-amber-500/30"
                        )}>{activeMode === 'match' ? result.match_analysis.recommendation : result.ats_analysis.verdict}</Badge>
                     </div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
                      {activeMode === 'match' ? 'ATS Match Score' : 'ATS Quality Score'}
                    </p>
                    <p className={cn("text-7xl font-black transition-all group-hover:scale-110", (activeMode === 'match' ? result.match_analysis.match_score : result.ats_analysis.ats_score) > 75 ? "text-primary" : "text-amber-400")}>
                      {activeMode === 'match' ? result.match_analysis.match_score : result.ats_analysis.ats_score}%
                    </p>
                  </Card>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { l: 'Recruiter Impression', v: result.ats_analysis.recruiter_impression },
                      { l: 'Technical Skills', v: result.ats_analysis.tech_skills_score },
                      { l: 'Resume Structure', v: result.ats_analysis.structure_score },
                      { l: 'Format Rating', v: result.ats_analysis.formatting_score }
                    ].map((m, i) => (
                      <div key={i} className="bg-white/5 border border-white/5 p-3 px-4 rounded-xl flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase text-muted-foreground">{m.l}</span>
                        <div className="flex items-center gap-2">
                           <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-primary" style={{ width: `${m.v}%` }} />
                           </div>
                           <span className="text-xs font-mono font-bold text-primary">{m.v}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <Card className="bg-card/50 border-border/50">
                  <CardContent className="p-6 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> Recruiter Strengths
                        </h4>
                        <div className="space-y-2">
                          {result.ats_analysis.strengths.map((s: string, i: number) => (
                            <div key={i} className="flex items-start gap-2 text-xs text-foreground/80">
                              <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5" />
                              {s}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-red-400 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" /> Recruiter Penalties
                        </h4>
                        <div className="space-y-2">
                          {result.ats_analysis.weaknesses.map((w: string, i: number) => (
                            <div key={i} className="flex items-start gap-2 text-[11px] text-red-400/80">
                              <XCircle className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                              {w}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-red-500/5 border border-red-500/10">
                       <h4 className="text-[10px] font-bold uppercase tracking-widest text-red-400 flex items-center gap-2 mb-4">
                          <ShieldAlert className="w-4 h-4" /> ATS Rejection Risks
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                           {result.ats_analysis.rejection_risks.map((risk: string, i: number) => (
                              <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground p-2 rounded-lg bg-white/5 border border-white/5">
                                 <AlertCircle className="w-3 h-3 text-red-500" />
                                 {risk}
                              </div>
                           ))}
                           {result.ats_analysis.rejection_risks.length === 0 && <p className="text-xs text-green-500">No major rejection risks identified.</p>}
                        </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-amber-400">Missing Keywords & Skills</h4>
                      <div className="flex flex-wrap gap-2">
                        {result.ats_analysis.missing_keywords.map((kw: string, i: number) => (
                          <Badge key={i} variant="secondary" className="bg-amber-500/10 text-amber-400 border-amber-400/20 px-3 py-1">{kw}</Badge>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-white/5">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                         <Award className="w-4 h-4" /> Improvement Roadmap
                      </h4>
                      <ul className="grid gap-3">
                        {result.improvements.resume_suggestions.map((s: string, i: number) => (
                          <li key={i} className="text-xs text-muted-foreground flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold">{i+1}</span>
                            {s}
                          </li>
                        ))}
                      </ul>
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


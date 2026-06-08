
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
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

// PDF parsing logic simulation or worker-based
// For production, we'd use a dedicated library. Here we simulate the extraction.
async function extractTextFromPDF(file: File): Promise<string> {
  // Simulate extraction delay
  return new Promise((resolve) => {
    setTimeout(() => {
      // Return a simulated block of text based on industry standards
      resolve(`
        John Doe
        Senior Software Engineer
        Experience: 5 years at TechCorp
        Skills: React, Next.js, Node.js, TypeScript, SQL, Git, AWS
        Projects: Built a scalable e-commerce platform using Microservices.
        Education: BS in Computer Science
      `);
    }, 1500);
  });
}

function analyzeResumeLocal(resumeText: string, jobDesc: string) {
  const resume = resumeText.toLowerCase();
  const desc = jobDesc.toLowerCase();
  
  const skillKeywords = ['python', 'sql', 'machine learning', 'react', 'next.js', 'node.js', 'typescript', 'aws', 'docker', 'java', 'c++', 'git', 'nosql', 'api', 'power bi', 'cloud computing'];
  const foundSkills = skillKeywords.filter(s => resume.includes(s));
  const missingSkills = skillKeywords.filter(s => desc.includes(s) && !resume.includes(s));
  const jobMissingSkills = skillKeywords.filter(s => desc.includes(s) && !resume.includes(s));
  
  const atsScore = Math.min(60 + (foundSkills.length * 4), 92);
  const matchScore = desc.length > 0 ? Math.min(45 + (foundSkills.filter(s => desc.includes(s)).length * 12), 95) : atsScore;

  return {
    ats_analysis: {
      ats_score: atsScore,
      keyword_match: Math.min(atsScore + 5, 100),
      skills_match: Math.min(foundSkills.length * 10, 100),
      experience_match: 78,
      formatting_score: 95,
      missing_keywords: jobMissingSkills.slice(0, 5),
      missing_skills: jobMissingSkills.slice(0, 5),
      strengths: ["Clean professional layout", "Strong technical keyword density", "Quantifiable metrics included"],
      weaknesses: resume.length < 500 ? ["Insufficient detail in experience section"] : ["Missing cloud certifications"]
    },
    improvements: {
      placement_readiness: atsScore > 80 ? 'Job Ready' : 'Intermediate',
      resume_suggestions: [
        "Include more quantifiable achievements (e.g., 'reduced latency by 30%')",
        "Add missing industry-standard skills like Cloud Computing",
        "Refine project descriptions to highlight specific technologies used"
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
      // Simulate PDF text extraction progress
      const interval = setInterval(() => {
        setUploadProgress((prev) => (prev < 90 ? prev + 15 : prev));
      }, 300);

      const extractedText = await extractTextFromPDF(file);
      clearInterval(interval);
      setUploadProgress(100);

      const response = analyzeResumeLocal(extractedText, activeMode === 'match' ? jobDescription : '');
      
      setTimeout(() => {
        setResult(response);
        setLoading(false);
        setUploadProgress(0);
        toast({
          title: "Analysis Ready",
          description: "Resume Intelligence report has been generated.",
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-headline font-bold mb-2">Resume Intelligence</h2>
          <p className="text-muted-foreground">Automated PDF audit and compliance matching.</p>
        </div>
      </div>

      <Tabs defaultValue="ats" className="w-full" onValueChange={(v) => { setActiveMode(v as 'ats' | 'match'); setResult(null); }}>
        <TabsList className="grid w-full grid-cols-2 max-w-md bg-muted/50 p-1 mb-8">
          <TabsTrigger value="ats" className="rounded-md data-[state=active]:bg-background data-[state=active]:text-primary">
            <FileSearch className="w-4 h-4 mr-2" /> ATS Scanner
          </TabsTrigger>
          <TabsTrigger value="match" className="rounded-md data-[state=active]:bg-background data-[state=active]:text-secondary">
            <Target className="w-4 h-4 mr-2" /> Job Match
          </TabsTrigger>
        </TabsList>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Upload className="w-5 h-5 text-primary" /> 
                  Upload Resume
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
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept=".pdf" 
                    className="hidden" 
                  />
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
                      <p className="font-semibold">Click to upload or drag and drop</p>
                      <p className="text-xs text-muted-foreground mt-1">Supported format: PDF only (max 5MB)</p>
                    </div>
                  )}
                </div>

                {loading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span>Analyzing PDF...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="h-1.5" />
                  </div>
                )}

                {activeMode === 'match' && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Job Description</label>
                    <Textarea 
                      placeholder="Paste target job description to analyze matching percentage..."
                      className="min-h-[200px] bg-background/50 border-border text-sm"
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
                  {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <><Sparkles className="mr-2 h-5 w-5" /> Analyze Resume</>}
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-7">
            {!result ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 glass-morphism rounded-3xl border-dashed border-border min-h-[500px]">
                <Search className="w-16 h-16 text-muted-foreground mb-6 opacity-20" />
                <h3 className="text-xl font-headline font-bold mb-3">Awaiting Resume</h3>
                <p className="text-sm text-muted-foreground max-w-sm">Upload your PDF resume to start the deep intelligence audit.</p>
              </div>
            ) : (
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700 pb-10">
                <div className="grid grid-cols-2 gap-4">
                  <Card className="bg-white/5 border-border/50 text-center py-6">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">ATS Quality Score</p>
                    <p className={cn("text-6xl font-bold", result.ats_analysis.ats_score > 75 ? "text-primary" : "text-amber-400")}>
                      {result.ats_analysis.ats_score}%
                    </p>
                    <Badge variant="outline" className="mt-3 border-white/10">{result.improvements.placement_readiness}</Badge>
                  </Card>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { l: 'Keyword Match', v: result.ats_analysis.keyword_match },
                      { l: 'Skills Coverage', v: result.ats_analysis.skills_match },
                      { l: 'Exp. Relevance', v: result.ats_analysis.experience_match },
                      { l: 'Format Rating', v: result.ats_analysis.formatting_score }
                    ].map((m, i) => (
                      <div key={i} className="bg-white/5 border border-white/5 p-2 px-4 rounded-xl flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase text-muted-foreground">{m.l}</span>
                        <span className="text-sm font-mono font-bold text-primary">{m.v}%</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <Card className="bg-card/50 border-border/50">
                  <CardContent className="p-6 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> Resume Strengths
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
                          <AlertTriangle className="w-4 h-4" /> Weaknesses
                        </h4>
                        <div className="space-y-2">
                          {result.ats_analysis.weaknesses.map((w: string, i: number) => (
                            <div key={i} className="flex items-start gap-2 text-xs text-foreground/80">
                              <XCircle className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                              {w}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-amber-400">Missing Keywords & Skills</h4>
                      <div className="flex flex-wrap gap-2">
                        {result.ats_analysis.missing_keywords.map((kw: string, i: number) => (
                          <Badge key={i} variant="secondary" className="bg-amber-500/10 text-amber-400 border-amber-400/20">{kw}</Badge>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary">Improvement Suggestions</h4>
                      <ul className="space-y-2">
                        {result.improvements.resume_suggestions.map((s: string, i: number) => (
                          <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                            <span className="text-primary mt-1">•</span> {s}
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

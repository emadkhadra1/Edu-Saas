import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGenerateExamWithAi, useGetAiCredits } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Loader2, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Progress } from "@/components/ui/progress";
import { GenerateExamInputType, GenerateExamInputDifficulty, GenerateExamInputLanguage } from "@workspace/api-client-react";

export default function TeacherAI() {
  const { data: aiCredits } = useGetAiCredits({ userId: "t1" });
  const generateExam = useGenerateExamWithAi();
  
  const [formData, setFormData] = useState({
    subject: "",
    topic: "",
    questionsCount: 5,
    type: "mcq" as GenerateExamInputType,
    difficulty: "medium" as GenerateExamInputDifficulty,
    language: "en" as GenerateExamInputLanguage
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    generateExam.mutate({ data: formData });
  };

  return (
    <DashboardLayout role="teacher">
      <div className="space-y-6 max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Sparkles className="h-8 w-8 text-primary" />
              AI Assistant
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Generate content instantly using AI / توليد المحتوى فوراً باستخدام الذكاء الاصطناعي</p>
          </div>
          
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 w-full sm:w-64">
            <div className="flex justify-between text-sm font-medium mb-2">
              <span>Credits Available</span>
              <span className={aiCredits?.remainingCredits! < 10 ? "text-destructive" : "text-primary"}>
                {aiCredits?.remainingCredits ?? 0}
              </span>
            </div>
            <Progress value={((aiCredits?.remainingCredits ?? 0) / (aiCredits?.totalCredits ?? 1)) * 100} className="h-2" />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-4 border-primary/20 bg-gradient-to-b from-white to-primary/5 dark:from-slate-900 dark:to-primary/10">
            <CardHeader>
              <CardTitle>Exam Generator</CardTitle>
              <CardDescription>Generate a complete quiz in seconds</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleGenerate} className="space-y-4">
                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Input 
                    placeholder="e.g., Mathematics" 
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Specific Topic</Label>
                  <Input 
                    placeholder="e.g., Quadratic Equations" 
                    value={formData.topic}
                    onChange={(e) => setFormData({...formData, topic: e.target.value})}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Questions</Label>
                    <Input 
                      type="number" 
                      min={1} 
                      max={20} 
                      value={formData.questionsCount}
                      onChange={(e) => setFormData({...formData, questionsCount: parseInt(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Language</Label>
                    <Select value={formData.language} onValueChange={(v: GenerateExamInputLanguage) => setFormData({...formData, language: v})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="ar">Arabic</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Difficulty</Label>
                  <Select value={formData.difficulty} onValueChange={(v: GenerateExamInputDifficulty) => setFormData({...formData, difficulty: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full gap-2 mt-4" disabled={generateExam.isPending || !formData.subject || !formData.topic}>
                  {generateExam.isPending ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Generating...</>
                  ) : (
                    <><Sparkles className="h-4 w-4" /> Generate Magic</>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-8 border-dashed">
            {generateExam.isSuccess ? (
              <div className="h-full min-h-[400px] flex flex-col p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold">{generateExam.data.title}</h3>
                  <Button size="sm">Save to Exams</Button>
                </div>
                <div className="space-y-6 flex-1 overflow-auto">
                  {generateExam.data.questions.map((q, i) => (
                    <div key={i} className="space-y-3 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                      <p className="font-medium text-sm flex gap-2">
                        <span className="text-primary">{i + 1}.</span> {q.question}
                      </p>
                      {q.options && q.options.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-6">
                          {q.options.map((opt, j) => (
                            <div key={j} className={`p-2 text-sm rounded border ${opt === q.correctAnswer ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 text-emerald-700 dark:text-emerald-400' : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800'}`}>
                              {opt}
                              {opt === q.correctAnswer && <CheckCircle2 className="inline ml-2 h-4 w-4 text-emerald-500" />}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 p-8 text-center space-y-4">
                <div className="h-16 w-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <Sparkles className="h-8 w-8 text-slate-300" />
                </div>
                <div>
                  <p className="font-medium text-slate-600 dark:text-slate-300">No content generated yet</p>
                  <p className="text-sm">Fill out the form on the left and let AI do the heavy lifting.</p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}

'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation } from '@tanstack/react-query';
import { CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { ModuleEvaluation, EvaluationQuestion as EvalQuestion } from '@/types/registration';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { FloatTextarea } from '@/components/ui/float-textarea';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { EvaluationQuestion } from '@/components/registration/evaluation-question';
import { Badge } from '@/components/ui/badge';

const EVALUATION_QUESTIONS: EvalQuestion[] = [
  // Teaching Quality (Q1-Q10)
  { id: 1, text: 'The lecturer demonstrates thorough knowledge of the subject matter', category: 'Teaching Quality', required: true },
  { id: 2, text: 'The lecturer explains concepts clearly and effectively', category: 'Teaching Quality', required: true },
  { id: 3, text: 'The lecturer is well-prepared for each class', category: 'Teaching Quality', required: true },
  { id: 4, text: 'The lecturer encourages student participation and questions', category: 'Teaching Quality', required: true },
  { id: 5, text: 'The lecturer provides helpful feedback on assignments', category: 'Teaching Quality', required: true },
  { id: 6, text: 'The lecturer is accessible outside of class time', category: 'Teaching Quality', required: true },
  { id: 7, text: 'The lecturer uses effective teaching methods', category: 'Teaching Quality', required: true },
  { id: 8, text: 'The lecturer relates theory to practical applications', category: 'Teaching Quality', required: true },
  { id: 9, text: 'The lecturer manages class time effectively', category: 'Teaching Quality', required: true },
  { id: 10, text: 'The lecturer creates an inclusive learning environment', category: 'Teaching Quality', required: true },

  // Course Content (Q11-Q20)
  { id: 11, text: 'The course content is relevant and up-to-date', category: 'Course Content', required: true },
  { id: 12, text: 'The course objectives are clearly stated', category: 'Course Content', required: true },
  { id: 13, text: 'The course material is appropriately challenging', category: 'Course Content', required: true },
  { id: 14, text: 'The course content aligns with the stated objectives', category: 'Course Content', required: true },
  { id: 15, text: 'The recommended textbooks and resources are helpful', category: 'Course Content', required: true },
  { id: 16, text: 'The course enhances my understanding of the subject', category: 'Course Content', required: true },
  { id: 17, text: 'The course provides practical skills I can apply', category: 'Course Content', required: true },
  { id: 18, text: 'The course workload is manageable', category: 'Course Content', required: true },
  { id: 19, text: 'The course covers important topics comprehensively', category: 'Course Content', required: true },
  { id: 20, text: 'The course prepares me well for future courses/career', category: 'Course Content', required: true },

  // Assessment (Q21-Q28)
  { id: 21, text: 'Assessment methods are fair and appropriate', category: 'Assessment', required: true },
  { id: 22, text: 'Assessment criteria are clearly communicated', category: 'Assessment', required: true },
  { id: 23, text: 'Assignments help reinforce learning objectives', category: 'Assessment', required: true },
  { id: 24, text: 'Feedback on assessments is timely', category: 'Assessment', required: true },
  { id: 25, text: 'Feedback on assessments is constructive', category: 'Assessment', required: true },
  { id: 26, text: 'Examinations accurately test course content', category: 'Assessment', required: true },
  { id: 27, text: 'The grading system is transparent', category: 'Assessment', required: true },
  { id: 28, text: 'Assessment difficulty is appropriate for the level', category: 'Assessment', required: true },

  // Resources (Q29-Q32)
  { id: 29, text: 'Learning materials provided are adequate', category: 'Resources', required: true },
  { id: 30, text: 'Online resources and platforms are effectively used', category: 'Resources', required: true },
  { id: 31, text: 'Library resources for this course are sufficient', category: 'Resources', required: true },
  { id: 32, text: 'Technical facilities (labs/equipment) are adequate', category: 'Resources', required: true },

  // General (Q33-Q34)
  { id: 33, text: 'Overall, I am satisfied with this course', category: 'General', required: true },
  { id: 34, text: 'I would recommend this course to other students', category: 'General', required: true },
];

export default function ModuleEvaluationPage() {
  const { user } = useAuthStore();
  const [selectedSemester, setSelectedSemester] = useState('');
  const [selectedModule, setSelectedModule] = useState<ModuleEvaluation | null>(null);
  const [ratings, setRatings] = useState<(number | null)[]>(Array(34).fill(null));
  const [comments, setComments] = useState('');
  const [currentSection, setCurrentSection] = useState(0);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const sections = ['Teaching Quality', 'Course Content', 'Assessment', 'Resources', 'General'];
  const questionsBySection = EVALUATION_QUESTIONS.reduce((acc, q) => {
    if (!acc[q.category]) acc[q.category] = [];
    acc[q.category].push(q);
    return acc;
  }, {} as Record<string, EvalQuestion[]>);

  // Fetch modules to evaluate
  const { data: modules, isLoading } = useQuery({
    queryKey: ['evaluation-modules', selectedSemester],
    queryFn: async () => {
      if (!selectedSemester) return [];
      const response = await fetch(`/api/registration/evaluation/modules/${selectedSemester}`);
      if (!response.ok) throw new Error('Failed to fetch modules');
      return response.json();
    },
    enabled: !!selectedSemester,
  });

  // Submit evaluation mutation
  const evaluateMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/registration/evaluation/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: user?.StudentID,
          moduleCode: selectedModule?.moduleCode,
          semester: selectedSemester,
          ratings: ratings.filter((r): r is number => r !== null),
          comments,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to submit evaluation');
      }

      return response.json();
    },
    onSuccess: () => {
      toast.success('Evaluation Submitted', {
        description: 'Thank you for your feedback!',
      });
      setSelectedModule(null);
      setRatings(Array(34).fill(null));
      setComments('');
      setCurrentSection(0);
      setShowConfirmDialog(false);
    },
    onError: (error: Error) => {
      toast.error('Submission Failed', {
        description: error.message,
      });
    },
  });

  const currentSectionQuestions = questionsBySection[sections[currentSection]] || [];
  const progress = (ratings.filter((r) => r !== null).length / 34) * 100;
  const allAnswered = ratings.every((r) => r !== null);

  const handleNext = () => {
    if (currentSection < sections.length - 1) {
      setCurrentSection(currentSection + 1);
    }
  };

  const handlePrevious = () => {
    if (currentSection > 0) {
      setCurrentSection(currentSection - 1);
    }
  };

  const handleSubmit = () => {
    if (!allAnswered) {
      toast.error('Incomplete Evaluation', {
        description: 'Please answer all questions before submitting.',
      });
      return;
    }
    setShowConfirmDialog(true);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6 max-w-4xl">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-4xl">
      {/* Breadcrumbs */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/registration">Registration</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Module Evaluation</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Page Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Module Evaluation
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Help us improve by evaluating your modules
        </p>
      </motion.div>

      {!selectedModule ? (
        <>
          {/* Semester Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Select Semester</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a semester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2024/First">2024 First Semester</SelectItem>
                  <SelectItem value="2024/Second">2024 Second Semester</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Modules List */}
          {selectedSemester && modules && (
            <div className="space-y-4">
              {modules.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <CheckCircle className="h-12 w-12 text-green-500 mb-3" />
                    <p className="text-sm text-muted-foreground">No modules to evaluate</p>
                  </CardContent>
                </Card>
              ) : (
                modules.map((module: ModuleEvaluation) => (
                  <Card key={module.moduleCode}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-bold">{module.moduleCode}</h3>
                            {module.isEvaluated && (
                              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                Evaluated
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{module.moduleName}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">Lecturer: {module.lecturer}</p>
                        </div>
                        <Button
                          onClick={() => setSelectedModule(module)}
                          disabled={module.isEvaluated}
                          variant={module.isEvaluated ? 'outline' : 'default'}
                        >
                          {module.isEvaluated ? 'Completed' : 'Evaluate'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </>
      ) : (
        <>
          {/* Evaluation Form */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>
                    {selectedModule.moduleCode} - {selectedModule.moduleName}
                  </CardTitle>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Lecturer: {selectedModule.lecturer}
                  </p>
                </div>
                <Button variant="outline" onClick={() => setSelectedModule(null)}>
                  Cancel
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Progress</span>
                  <span className="font-medium">{Math.round(progress)}% Complete</span>
                </div>
                <Progress value={progress} />
              </div>

              {/* Section Navigation */}
              <div className="flex gap-2 overflow-x-auto pb-2">
                {sections.map((section, index) => (
                  <Button
                    key={section}
                    variant={currentSection === index ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCurrentSection(index)}
                    className="whitespace-nowrap"
                  >
                    {section}
                  </Button>
                ))}
              </div>

              {/* Questions */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{sections[currentSection]}</h3>
                {currentSectionQuestions.map((question) => (
                  <EvaluationQuestion
                    key={question.id}
                    questionNumber={question.id}
                    questionText={question.text}
                    value={ratings[question.id - 1]}
                    onChange={(value) => {
                      const newRatings = [...ratings];
                      newRatings[question.id - 1] = value;
                      setRatings(newRatings);
                    }}
                    required={question.required}
                    category={question.category}
                  />
                ))}
              </div>

              {/* Additional Comments (last section only) */}
              {currentSection === sections.length - 1 && (
                <FloatTextarea
                  label="Additional Comments (Optional)"
                  value={comments}
                  onChange={setComments}
                  rows={4}
                  maxLength={1000}
                  showCount
                />
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentSection === 0}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                {currentSection < sections.length - 1 ? (
                  <Button onClick={handleNext}>
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                ) : (
                  <Button onClick={handleSubmit} disabled={!allAnswered}>
                    Submit Evaluation
                  </Button>
                )}
              </div>

              {/* Anonymous Notice */}
              <div className="text-center text-xs text-gray-500 dark:text-gray-400 pt-4 border-t">
                Your evaluation is completely anonymous and will help improve the quality of education.
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Evaluation</DialogTitle>
            <DialogDescription>
              Are you sure you want to submit your evaluation? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              Cancel
            </Button>
            <Button onClick={() => evaluateMutation.mutate()} disabled={evaluateMutation.isPending}>
              {evaluateMutation.isPending ? 'Submitting...' : 'Submit'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

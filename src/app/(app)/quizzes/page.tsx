
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Wand2, Loader2, CheckCircle, XCircle, RotateCw, History } from 'lucide-react';
import { generateQuiz } from '@/ai/flows/ai-quiz-generation';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type Question = {
  question: string;
  options?: string[];
  answer: string;
};

type Quiz = {
  questions: Question[];
};

type PastScore = {
    notes: string;
    score: number;
    date: string;
}

export default function QuizzesPage() {
  const [notes, setNotes] = useState('');
  const [quizType, setQuizType] = useState('multiple choice');
  const [numberOfQuestions, setNumberOfQuestions] = useState('5');
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [showResultsDialog, setShowResultsDialog] = useState(false);
  const [pastScores, setPastScores] = useState<PastScore[]>([]);

  const { toast } = useToast();

  useEffect(() => {
    try {
        const storedScores = localStorage.getItem('quizScores');
        if (storedScores) {
            setPastScores(JSON.parse(storedScores));
        }
    } catch (error) {
        console.error("Could not retrieve scores from local storage", error);
    }
  }, []);

  const handleGenerateQuiz = async () => {
    if (!notes) return;
    setLoading(true);
    setQuiz(null);
    setSubmitted(false);
    setUserAnswers({});
    setScore(0);

    try {
      const result = await generateQuiz({
        notes,
        quizType: quizType as 'multiple choice' | 'true/false' | 'short answer',
        numberOfQuestions: parseInt(numberOfQuestions, 10),
      });
      setQuiz(result);
    } catch (error: any) {
      console.error('Failed to generate quiz:', error);
      const errorMessage = error.message || 'There was a problem generating your quiz. Please try again.';
      let errorDescription = 'There was a problem generating your quiz. Please try again.';

      if (errorMessage.includes('503 Service Unavailable')) {
        errorDescription = 'The AI service is temporarily unavailable. Please wait a moment and try again.';
      }

      toast({
        variant: 'destructive',
        title: 'Error Generating Quiz',
        description: errorDescription,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionIndex: number, answer: string) => {
    setUserAnswers((prev) => ({ ...prev, [questionIndex]: answer }));
  };

  const handleSubmitQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(userAnswers).length !== quiz?.questions.length) {
        toast({
            variant: 'destructive',
            title: 'Incomplete Quiz',
            description: 'Please answer all questions before submitting.'
        });
        return;
    }
    let correctAnswers = 0;
    quiz?.questions.forEach((q, index) => {
      if (q.answer.toLowerCase().trim() === userAnswers[index]?.toLowerCase().trim()) {
        correctAnswers++;
      }
    });
    const finalScore = (correctAnswers / (quiz?.questions.length || 1)) * 100;
    setScore(finalScore);
    setSubmitted(true);
    setShowResultsDialog(true);
    
    // Save to local storage
    try {
        const newScore: PastScore = {
            notes: notes.substring(0, 50) + (notes.length > 50 ? '...' : ''),
            score: finalScore,
            date: new Date().toISOString(),
        };
        const updatedScores = [newScore, ...pastScores];
        localStorage.setItem('quizScores', JSON.stringify(updatedScores));
        setPastScores(updatedScores);
    } catch (error) {
        console.error("Could not save score to local storage", error);
    }
  };
  
  const resetQuiz = () => {
    setQuiz(null);
    setSubmitted(false);
    setUserAnswers({});
    setScore(0);
    setNotes('');
  }

  const getOptionClass = (questionIndex: number, option: string) => {
    if (!submitted) return '';
    const question = quiz!.questions[questionIndex];
    const isCorrect = option.toLowerCase().trim() === question.answer.toLowerCase().trim();
    const isUserChoice = userAnswers[questionIndex]?.toLowerCase().trim() === option.toLowerCase().trim();

    if (isCorrect) return 'text-green-600 font-medium';
    if (isUserChoice && !isCorrect) return 'text-red-600 line-through';
    return 'text-muted-foreground';
  };
  
  const getAnswerIcon = (questionIndex: number) => {
    if (!submitted) return null;
    const question = quiz!.questions[questionIndex];
    const isCorrect = question.answer.toLowerCase().trim() === userAnswers[questionIndex]?.toLowerCase().trim();
    
    if (isCorrect) {
      return <CheckCircle className="h-5 w-5 text-green-500 ml-2" />;
    } else {
      return <XCircle className="h-5 w-5 text-red-500 ml-2" />;
    }
  }


  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Generate a Quiz</CardTitle>
              <CardDescription>Create a quiz from your study materials.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="notes">Notes or Text</Label>
                <Textarea
                  id="notes"
                  placeholder="Paste your notes here..."
                  className="min-h-[200px]"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={loading || !!quiz}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quiz-type">Quiz Type</Label>
                <Select value={quizType} onValueChange={setQuizType} disabled={loading || !!quiz}>
                  <SelectTrigger id="quiz-type">
                    <SelectValue placeholder="Select a quiz type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="multiple choice">Multiple Choice</SelectItem>
                    <SelectItem value="true/false">True/False</SelectItem>
                    <SelectItem value="short answer">Short Answer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="num-questions">Number of Questions</Label>
                <Select value={numberOfQuestions} onValueChange={setNumberOfQuestions} disabled={loading || !!quiz}>
                  <SelectTrigger id="num-questions">
                    <SelectValue placeholder="Select number" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="15">15</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleGenerateQuiz} disabled={loading || !notes || !!quiz} className="w-full">
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                Generate Quiz
              </Button>
               {quiz && (
                 <Button onClick={resetQuiz} variant="outline" className="w-full">
                    <RotateCw className="mr-2 h-4 w-4" />
                    Start Over
                  </Button>
               )}
            </CardContent>
          </Card>
           <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2"><History className="h-5 w-5"/> Past Quiz Results</CardTitle>
              <CardDescription>Your recent quiz scores are stored locally.</CardDescription>
            </CardHeader>
            <CardContent>
                {pastScores.length > 0 ? (
                    <ul className="space-y-4 text-sm">
                        {pastScores.slice(0, 5).map((item, index) => (
                            <li key={index}>
                                <div className="flex justify-between items-center">
                                    <p className="font-medium truncate pr-4" title={item.notes}>Quiz on "{item.notes}"</p>
                                    <p className={cn("font-bold", item.score > 80 ? 'text-green-600' : item.score > 50 ? 'text-yellow-600' : 'text-red-600')}>{item.score.toFixed(0)}%</p>
                                </div>
                                <p className="text-muted-foreground text-xs">{new Date(item.date).toLocaleString()}</p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No past scores found.</p>
                )}
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Card className="min-h-[500px]">
            <CardHeader>
              <CardTitle className="font-headline">Your Quiz</CardTitle>
              <CardDescription>
                {submitted ? `You scored ${score.toFixed(0)}%! Review your answers below.` : 'Test your knowledge.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading && (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground pt-16">
                  <Loader2 className="h-8 w-8 animate-spin mb-4"/>
                  <p>Generating your quiz...</p>
                </div>
              )}
              {!loading && !quiz && (
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground pt-16">
                  <p>Your generated quiz will appear here.</p>
                  <p className="text-sm">Fill out the form and click "Generate Quiz" to begin.</p>
                </div>
              )}
              {!loading && quiz && (
                <form onSubmit={handleSubmitQuiz} className="space-y-8">
                  {quiz.questions.map((q, index) => (
                    <div key={index}>
                      <p className="font-medium mb-4 flex items-center">{index + 1}. {q.question} {getAnswerIcon(index)}</p>
                      {q.options && q.options.length > 0 && (
                        <RadioGroup onValueChange={(value) => handleAnswerChange(index, value)} disabled={submitted} value={userAnswers[index]}>
                          {q.options.map((option, i) => (
                            <div key={i} className="flex items-center space-x-2">
                              <RadioGroupItem value={option} id={`q${index}-o${i}`} />
                              <Label htmlFor={`q${index}-o${i}`} className={cn("cursor-pointer", getOptionClass(index, option))}>
                                {option}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      )}
                      {quizType === 'true/false' && !q.options && (
                          <RadioGroup onValueChange={(value) => handleAnswerChange(index, value)} disabled={submitted} value={userAnswers[index]}>
                              <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="True" id={`q${index}-o-true`} />
                                  <Label htmlFor={`q${index}-o-true`} className={cn("cursor-pointer", getOptionClass(index, "True"))}>True</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="False" id={`q${index}-o-false`} />
                                  <Label htmlFor={`q${index}-o-false`} className={cn("cursor-pointer", getOptionClass(index, "False"))}>False</Label>
                              </div>
                          </RadioGroup>
                      )}
                      {quizType === 'short answer' && !q.options && (
                        <Textarea 
                          placeholder="Your answer..." 
                          onChange={(e) => handleAnswerChange(index, e.target.value)}
                          disabled={submitted}
                          value={userAnswers[index] || ''}
                        />
                      )}
                       {submitted && userAnswers[index]?.toLowerCase().trim() !== q.answer.toLowerCase().trim() && (
                          <p className="text-sm text-green-600 mt-2">Correct answer: {q.answer}</p>
                        )}
                    </div>
                  ))}
                  {!submitted && <Button type="submit">Submit Quiz</Button>}
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      <AlertDialog open={showResultsDialog} onOpenChange={setShowResultsDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-headline text-center text-2xl">Quiz Results</AlertDialogTitle>
            <div className="text-center text-sm text-muted-foreground">
              <p>You scored</p>
              <div className={cn("text-4xl font-bold my-4", score > 80 ? 'text-green-600' : score > 50 ? 'text-yellow-600' : 'text-red-600')}>{score.toFixed(0)}%</div>
              <p>Review your answers to see where you can improve.</p>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowResultsDialog(false)}>Close</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

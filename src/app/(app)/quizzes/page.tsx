
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Wand2, Loader2 } from 'lucide-react';

type Question = {
  question: string;
  options?: string[];
  answer: string;
};

type Quiz = {
  questions: Question[];
};

export default function QuizzesPage() {
  const [notes, setNotes] = useState('');
  const [quizType, setQuizType] = useState('multiple choice');
  const [numberOfQuestions, setNumberOfQuestions] = useState('5');
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(false);

  const generateQuiz = () => {
    if (!notes) return;
    setLoading(true);
    setQuiz(null);
    // Mock AI generation
    setTimeout(() => {
      const mockQuiz: Quiz = {
        questions: [
          { question: "What is the powerhouse of the cell?", options: ["Nucleus", "Mitochondrion", "Ribosome", "Chloroplast"], answer: "Mitochondrion" },
          { question: "True or False: The Earth is flat.", answer: "False" },
          { question: "Who wrote 'Hamlet'?", answer: "William Shakespeare" },
          { question: "What is H2O?", options: ["Hydrogen Peroxide", "Water", "Salt", "Oxygen"], answer: "Water" },
          { question: "True or False: The sun revolves around the Earth.", answer: "False" },
        ],
      };
      
      const filteredQuestions = mockQuiz.questions.filter(q => {
        if (quizType === 'multiple choice') return !!q.options;
        if (quizType === 'true/false') return !q.options && (q.answer.toLowerCase() === 'true' || q.answer.toLowerCase() === 'false');
        if (quizType === 'short answer') return !q.options && q.answer.toLowerCase() !== 'true' && q.answer.toLowerCase() !== 'false';
        return false;
      }).slice(0, parseInt(numberOfQuestions));
      
      setQuiz({ questions: filteredQuestions.length > 0 ? filteredQuestions : [mockQuiz.questions[2]] }); 
      setLoading(false);
    }, 2000);
  };

  return (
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
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quiz-type">Quiz Type</Label>
              <Select value={quizType} onValueChange={setQuizType}>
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
               <Select value={numberOfQuestions} onValueChange={setNumberOfQuestions}>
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
            <Button onClick={generateQuiz} disabled={loading || !notes} className="w-full">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
              Generate Quiz
            </Button>
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-2">
        <Card className="min-h-[500px]">
          <CardHeader>
            <CardTitle className="font-headline">Your Quiz</CardTitle>
            <CardDescription>Test your knowledge.</CardDescription>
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
              <form className="space-y-8">
                {quiz.questions.map((q, index) => (
                  <div key={index}>
                    <p className="font-medium mb-4">{index + 1}. {q.question}</p>
                    {quizType === 'multiple choice' && q.options && (
                      <RadioGroup>
                        {q.options.map((option, i) => (
                          <div key={i} className="flex items-center space-x-2">
                            <RadioGroupItem value={option} id={`q${index}-o${i}`} />
                            <Label htmlFor={`q${index}-o${i}`}>{option}</Label>
                          </div>
                        ))}
                      </RadioGroup>
                    )}
                    {quizType === 'true/false' && (
                        <RadioGroup>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="True" id={`q${index}-o-true`} />
                                <Label htmlFor={`q${index}-o-true`}>True</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="False" id={`q${index}-o-false`} />
                                <Label htmlFor={`q${index}-o-false`}>False</Label>
                            </div>
                        </RadioGroup>
                    )}
                    {quizType === 'short answer' && (
                      <Textarea placeholder="Your answer..." />
                    )}
                  </div>
                ))}
                <Button type="submit">Submit Quiz</Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

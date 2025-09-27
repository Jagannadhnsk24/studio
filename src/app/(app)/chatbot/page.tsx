
'use client';

import { useState, useRef, useEffect } from 'react';
import { answerStudyQuestion } from '@/ai/flows/ai-chatbot-study-questions';
import { summarizePdf } from '@/ai/flows/ai-summarize-pdfs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Bot, FileText, Loader2, Send, Upload, User } from 'lucide-react';

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'bot';
};

type UploadedFile = {
  name: string;
  content: string; // This will hold the summary
};

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! How can I help you study today? You can ask me questions or upload your notes for summarization.',
      sender: 'bot',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector(
        'div[data-radix-scroll-area-viewport]'
      );
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast({
        variant: 'destructive',
        title: 'Invalid File Type',
        description: 'Please upload a PDF file.',
      });
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const pdfDataUri = reader.result as string;

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          text: `Summarizing ${file.name}...`,
          sender: 'bot',
        },
      ]);
      setLoading(true);

      try {
        const { summary } = await summarizePdf({ pdfDataUri });
        const newFile = { name: file.name, content: summary };
        setUploadedFiles((prev) => [...prev, newFile]);
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            text: `Here is a summary of ${file.name}:\n\n${summary}`,
            sender: 'bot',
          },
        ]);
      } catch (error) {
        console.error('Failed to summarize PDF:', error);
        toast({
          variant: 'destructive',
          title: 'Summarization Failed',
          description: 'There was an error summarizing your document.',
        });
        setMessages((prev) =>
          prev.filter((m) => !m.text.startsWith('Summarizing'))
        );
      } finally {
        setLoading(false);
      }
    };
  };

  const handleSend = async () => {
    if (input.trim() === '' || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    const context = uploadedFiles.map((f) => f.content).join('\n\n');

    try {
      const { answer, explanation } = await answerStudyQuestion({
        question: input,
        context: context || 'No context provided.',
      });

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `${answer}\n\n${explanation}`,
        sender: 'bot',
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error('Failed to get answer:', error);
      toast({
        variant: 'destructive',
        title: 'Error getting answer',
        description: 'There was a problem getting a response from the AI.',
      });
       const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `Sorry, I ran into an error trying to answer that. Please try again.`,
        sender: 'bot',
      };
      setMessages((prev) => [...prev, botMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid h-[calc(100vh-10rem)] grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2 flex flex-col">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Bot />
            AI Study Assistant
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col overflow-hidden">
          <ScrollArea className="flex-1 pr-4 -mr-4 mb-4" ref={scrollAreaRef}>
            <div className="space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    'flex items-start gap-3',
                    message.sender === 'user'
                      ? 'justify-end'
                      : 'justify-start'
                  )}
                >
                  {message.sender === 'bot' && (
                    <Avatar className="h-8 w-8 bg-secondary text-secondary-foreground flex items-center justify-center">
                      <Bot className="h-5 w-5" />
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      'rounded-lg px-4 py-3 max-w-[80%] whitespace-pre-wrap',
                      message.sender === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    )}
                  >
                    <p className="text-sm">{message.text}</p>
                  </div>
                  {message.sender === 'user' && (
                    <Avatar className="h-8 w-8 bg-primary text-primary-foreground flex items-center justify-center">
                      <User className="h-5 w-5" />
                    </Avatar>
                  )}
                </div>
              ))}
               {loading && (
                <div className="flex items-start gap-3 justify-start">
                   <Avatar className="h-8 w-8 bg-secondary text-secondary-foreground flex items-center justify-center">
                    <Bot className="h-5 w-5"/>
                  </Avatar>
                  <div className="rounded-lg px-4 py-3 max-w-[80%] bg-muted flex items-center">
                     <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
          <div className="flex w-full items-center space-x-2 pt-4 border-t">
            <Input
              type="text"
              placeholder="Ask a question or type a command..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="flex-1"
              disabled={loading}
            />
            <Button onClick={handleSend} size="icon" aria-label="Send message" disabled={loading}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Study Context</CardTitle>
          <CardDescription>
            Upload PDF materials for the AI to use as context.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            accept="application/pdf"
          />
          <Button
            variant="outline"
            className="w-full"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
          >
            <Upload className="mr-2 h-4 w-4" />
            Upload PDF
          </Button>
          <div className="space-y-2">
            <h4 className="font-medium text-sm">Uploaded Files:</h4>
            {uploadedFiles.length > 0 ? (
              <ul className="space-y-2 text-sm text-muted-foreground">
                {uploadedFiles.map((file, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <FileText className="h-4 w-4" /> {file.name}
                  </li>
                ))}
              </ul>
            ) : (
                <p className="text-sm text-muted-foreground">No files uploaded yet.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

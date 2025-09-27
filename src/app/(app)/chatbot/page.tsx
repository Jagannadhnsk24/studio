
'use client';

import { useState, useRef, useEffect } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Send, Upload, User, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'bot';
};

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: 'Hello! How can I help you study today? You can ask me questions or upload your notes for summarization.', sender: 'bot' },
  ]);
  const [input, setInput] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);


  const handleSend = () => {
    if (input.trim() === '') return;

    const newMessages: Message[] = [
      ...messages,
      { id: Date.now().toString(), text: input, sender: 'user' },
    ];
    setMessages(newMessages);
    setInput('');

    // Mock bot response
    setTimeout(() => {
      setMessages((prevMessages) => [
        ...prevMessages,
        { id: (Date.now() + 1).toString(), text: `I am processing your request about: "${input}". Here's a summary or explanation...`, sender: 'bot' },
      ]);
    }, 1000);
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
              {messages.map((message, index) => (
                <div key={message.id} className={cn('flex items-start gap-3', message.sender === 'user' ? 'justify-end' : 'justify-start')}>
                  {message.sender === 'bot' && (
                    <Avatar className="h-8 w-8 bg-secondary text-secondary-foreground flex items-center justify-center">
                      <Bot className="h-5 w-5"/>
                    </Avatar>
                  )}
                  <div className={cn('rounded-lg px-4 py-3 max-w-[80%]', message.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                    <p className="text-sm">{message.text}</p>
                  </div>
                  {message.sender === 'user' && (
                     <Avatar className="h-8 w-8 bg-primary text-primary-foreground flex items-center justify-center">
                        <User className="h-5 w-5" />
                    </Avatar>
                  )}
                </div>
              ))}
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
            />
            <Button onClick={handleSend} size="icon" aria-label="Send message">
              <Send className="h-4 w-4"/>
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Study Context</CardTitle>
          <CardDescription>Upload materials for the AI to use as context.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline" className="w-full">
            <Upload className="mr-2 h-4 w-4"/>
            Upload Materials
          </Button>
          <div className="space-y-2">
              <h4 className="font-medium text-sm">Uploaded Files:</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><FileText className="h-4 w-4" /> Quantum_Mechanics.pdf</li>
                <li className="flex items-center gap-2"><FileText className="h-4 w-4" /> History_Notes_Ch5.docx</li>
              </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

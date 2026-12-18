import { useEffect, useRef, useState } from 'react';
import { useHealthAssistant } from '@workspace/api-client-react';
import { Bot, CheckCircle2, RotateCcw, Send, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { PageIntro } from '@/components/lifelink/primitives';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
  urgent?: boolean;
};

const welcomeMessage: ChatMessage = {
  role: 'assistant',
  content: 'Assalam-o-alaikum. Apni symptom, kab se hai, aur recent food ya activity share karein. Main common possibilities aur safe next steps explain kar sakta hoon — diagnosis nahi.',
};

const quickPrompts = [
  'Mere stomach mein dard hai, kya common wajah ho sakti hai?',
  'Mujhe banana khane ke baad gas aur discomfort hua.',
  'Mujhe headache hai. Kaun si warning signs important hain?',
];

export default function HealthAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const assistant = useHealthAssistant();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, assistant.isPending]);

  const sendMessage = (event?: React.FormEvent) => {
    event?.preventDefault();
    const content = input.trim();
    if (!content || assistant.isPending) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content }];
    setMessages(nextMessages);
    setInput('');
    assistant.mutate(
      { data: { messages: nextMessages.slice(-12).map(({ role, content: messageContent }) => ({ role, content: messageContent })) } },
      {
        onSuccess: (result) => setMessages((current) => [...current, { role: 'assistant', content: result.message, urgent: result.urgent }]),
        onError: () => setMessages((current) => [...current, { role: 'assistant', content: 'Assistant abhi available nahi hai. Agar symptoms serious hain ya rapidly worsen ho rahe hain, AI ka wait na karein — doctor ya emergency care se foran rabta karein.', urgent: true }]),
      },
    );
  };

  const resetChat = () => {
    assistant.reset();
    setMessages([welcomeMessage]);
    setInput('');
  };

  return (
    <div className="page-wrap max-w-5xl">
      <PageIntro
        eyebrow="LifeLink / health guidance"
        title="Ask carefully. Understand clearly."
        description="Apni health concern simple words mein describe karein. Assistant common possibilities aur safe next steps explain karega — final medical advice doctor se hi lein."
        action={<div className="flex items-center gap-2 text-xs text-muted-foreground"><span className="pulse-dot h-2 w-2" /> Private session</div>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <section className="surface overflow-hidden" aria-label="Health assistant conversation">
          <div className="flex items-center justify-between gap-4 border-b border-border bg-muted/35 px-5 py-4 sm:px-7">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/10 text-secondary"><Bot className="h-5 w-5" /></span>
              <div><p className="font-semibold">LifeLink health assistant</p><p className="text-xs text-muted-foreground">General education · not a diagnosis</p></div>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={resetChat} className="gap-2 text-muted-foreground" data-testid="button-reset-health-chat"><RotateCcw className="h-3.5 w-3.5" /> New chat</Button>
          </div>

          <div className="max-h-[32rem] min-h-[22rem] space-y-4 overflow-y-auto p-5 sm:p-7">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {message.role === 'assistant' && <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary/10 text-secondary"><Sparkles className="h-4 w-4" /></span>}
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === 'user' ? 'rounded-br-md bg-primary text-primary-foreground' : message.urgent ? 'rounded-bl-md border border-primary/30 bg-primary/5 text-foreground' : 'rounded-bl-md bg-muted/60 text-foreground'}`} data-testid={`message-health-${message.role}-${index}`}>
                  {message.urgent && <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary"><ShieldAlert className="h-3.5 w-3.5" /> Safety first</p>}
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            ))}
            {assistant.isPending && <div className="flex items-center gap-3 text-sm text-muted-foreground"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/10 text-secondary"><Sparkles className="h-4 w-4 animate-pulse" /></span><span>Assistant soch raha hai…</span></div>}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={sendMessage} className="border-t border-border p-5 sm:p-7">
            <label htmlFor="health-question" className="sr-only">Describe your health concern</label>
            <Textarea id="health-question" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Example: Banana khane ke baad stomach pain aur gas ho rahi hai…" rows={3} maxLength={4000} disabled={assistant.isPending} data-testid="input-health-question" />
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">Please do not share your name, phone, CNIC, or address.</p>
              <Button type="submit" disabled={!input.trim() || assistant.isPending} className="gap-2" data-testid="button-send-health-question">{assistant.isPending ? 'Replying…' : 'Ask assistant'} <Send className="h-4 w-4" /></Button>
            </div>
          </form>
        </section>

        <aside className="space-y-4">
          <div className="surface p-5">
            <p className="eyebrow text-secondary">Try asking</p>
            <div className="mt-4 space-y-2">
              {quickPrompts.map((prompt) => <button type="button" key={prompt} onClick={() => setInput(prompt)} className="w-full rounded-xl border border-border bg-muted/25 p-3 text-left text-sm leading-5 transition-colors hover:border-secondary/40 hover:bg-secondary/5" data-testid="button-health-prompt">{prompt}</button>)}
            </div>
          </div>
          <div className="rounded-2xl border border-primary/25 bg-primary/5 p-5">
            <p className="flex items-center gap-2 font-semibold text-primary"><ShieldAlert className="h-4 w-4" /> Go to a doctor urgently</p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Breathing trouble, chest pain, fainting, severe/worsening pain, heavy bleeding, blood in vomit or stool, or repeated vomiting need urgent medical care.</p>
          </div>
          <div className="rounded-2xl border border-secondary/20 bg-secondary/5 p-5 text-sm leading-6 text-muted-foreground"><div className="flex items-center gap-2 font-semibold text-secondary"><ShieldCheck className="h-4 w-4" /> Safety promise</div><p className="mt-3">AI explains patterns from what you share. It does not replace a qualified doctor and cannot confirm a diagnosis.</p><p className="mt-3 flex items-start gap-2 text-xs"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-secondary" /> Every response includes a doctor reminder.</p></div>
        </aside>
      </div>
    </div>
  );
}
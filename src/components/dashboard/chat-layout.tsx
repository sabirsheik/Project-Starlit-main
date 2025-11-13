
"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Mic, Send, Loader2, MicOff, ThumbsUp, ThumbsDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/components/providers/auth-provider";
import type { Message } from "@/lib/types";
import { sendMessage, handleFeedback } from "@/app/actions";
import { ScrollArea } from "../ui/scroll-area";
import useSpeechRecognition from "@/hooks/use-speech-recognition";
import { useToast } from "@/hooks/use-toast";
import { useCollection, useMemoFirebase } from "@/firebase";
import { collection, doc, getFirestore, orderBy, query } from "firebase/firestore";

const formSchema = z.object({
  message: z.string().min(1, "Message cannot be empty."),
});
type FormData = z.infer<typeof formSchema>;

interface ChatLayoutProps {
  initialMessages: Message[];
  sessionId: string;
}

export default function ChatLayout({ initialMessages, sessionId }: ChatLayoutProps) {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();
  
  const [isPending, startTransition] = useTransition();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const messagesQuery = useMemoFirebase(() => {
    if (!user || !sessionId) return null;
    const db = getFirestore();
    const sessionRef = doc(db, 'users', user.uid, 'sessions', sessionId);
    return query(collection(sessionRef, 'messages'), orderBy('timestamp', 'asc'));
  }, [user, sessionId]);

  const { data: messages, isLoading: messagesLoading } = useCollection<Message>(messagesQuery, {
    initialData: initialMessages,
  });


  const {
    text: transcript,
    isListening: listening,
    startListening,
    stopListening,
    hasRecognitionSupport: browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  const { register, handleSubmit, reset, formState: { errors }, setValue, watch } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { message: "" }
  });

  const messageValue = watch('message');

  useEffect(() => {
    if (transcript) {
        setValue('message', transcript);
    }
  }, [transcript, setValue]);

  const toggleListening = () => {
    if (!browserSupportsSpeechRecognition) {
        toast({ title: "Speech recognition not supported", description: "Your browser does not support speech recognition.", variant: "destructive"});
        return;
    }
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const onSubmit = async (data: FormData) => {
    if (!user) {
        toast({ title: "Not Authenticated", description: "Please log in to send a message.", variant: "destructive" });
        return;
    }
    const messageToSend = data.message;
    reset();

    startTransition(async () => {
      try {
        await sendMessage(user.uid, sessionId, messageToSend);
      } catch (error) {
        console.error("Failed to send message:", error);
        toast({ title: "Error Sending Message", description: "There was a problem sending your message.", variant: "destructive" });
      }
    });
  };

  const onFeedback = (messageId: string, feedback: 1 | -1) => {
    if (!user || !sessionId || !messageId) return;
    
    startTransition(async () => {
        try {
            await handleFeedback(user.uid, sessionId, messageId, feedback);
            toast({ title: "Feedback submitted", description: "Thanks for helping the AI improve!" });
        } catch (error) {
            toast({ title: "Error submitting feedback", variant: "destructive" });
        }
    });
  }
  
  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages, isPending]);

  return (
    <div className="flex h-full flex-1 flex-col">
      <ScrollArea className="flex-1" ref={scrollAreaRef}>
        <div className="container mx-auto p-4">
          {messages && messages.map((message) => (
            <div
              key={message.id}
              className={cn("group mb-4 flex items-start gap-3", {
                "justify-end": message.role === "user",
              })}
            >
              {message.role === "assistant" && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback>AI</AvatarFallback>
                </Avatar>
              )}
              <div className="flex flex-col gap-1 items-end max-w-xl">
                <div
                  className={cn("rounded-2xl px-4 py-2", {
                    "bg-primary text-primary-foreground": message.role === "user",
                    "bg-muted": message.role === "assistant",
                  })}
                >
                  <p className="whitespace-pre-wrap">{message.text}</p>
                </div>
                {message.role === 'assistant' && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onFeedback(message.id, 1)} disabled={isPending}>
                            <ThumbsUp className={cn("h-4 w-4", message.feedback === 1 && "text-primary fill-primary")} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onFeedback(message.id, -1)} disabled={isPending}>
                           <ThumbsDown className={cn("h-4 w-4", message.feedback === -1 && "text-destructive fill-destructive")} />
                        </Button>
                    </div>
                )}
              </div>
              {message.role === "user" && userProfile && (
                <Avatar className="h-8 w-8">
                  <AvatarImage src={userProfile.photoURL || ""} />
                  <AvatarFallback>
                    {userProfile.displayName?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          {(messagesLoading || isPending) && messages?.slice(-1)[0]?.role === 'user' && (
            <div className="mb-4 flex items-end gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback>AI</AvatarFallback>
              </Avatar>
              <div className="bg-muted rounded-2xl px-4 py-3">
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-foreground/40 delay-0" />
                  <span className="h-2 w-2 animate-pulse rounded-full bg-foreground/40 delay-150" />
                  <span className="h-2 w-2 animate-pulse rounded-full bg-foreground/40 delay-300" />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
      <div className="border-t bg-background p-4">
        <div className="container mx-auto">
          <form onSubmit={handleSubmit(onSubmit)} className="relative flex items-center gap-2">
            <Textarea
              {...register("message")}
              placeholder="Type your message here, or use the mic to speak..."
              className="min-h-12 flex-1 resize-none pr-20"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(onSubmit)();
                }
              }}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
              <Button type="button" size="icon" variant={listening ? "secondary" : "ghost"} onClick={toggleListening}>
                {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </Button>
              <Button type="submit" size="icon" disabled={isPending}>
                {isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
              </Button>
            </div>
          </form>
          {errors.message && <p className="mt-2 text-sm text-destructive">{errors.message.message}</p>}
        </div>
      </div>
    </div>
  );
}

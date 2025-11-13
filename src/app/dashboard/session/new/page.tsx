
'use client';

import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Sparkles, Loader2, Send } from 'lucide-react';
import { getInitialPrompts } from '@/ai/flows/initial-prompt-assistance';
import { useToast } from '@/hooks/use-toast';
import { createSessionWithMessage } from '@/lib/firebase/firestore';
import { useRouter, redirect } from 'next/navigation';
import DashboardPageWrapper from '@/components/dashboard/dashboard-page-wrapper';

const newSessionSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  primaryGoal: z.string().min(10, 'Please describe your goal in a few words.'),
  conversationStarter: z.string().optional(),
});

type NewSessionFormData = z.infer<typeof newSessionSchema>;

export default function NewSessionPage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const [prompts, setPrompts] = useState<string[]>([]);
  const [isLoadingPrompts, setIsLoadingPrompts] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<NewSessionFormData>({
    resolver: zodResolver(newSessionSchema),
  });

  useEffect(() => {
    if (userProfile?.displayName) {
      setValue('name', userProfile.displayName);
    }
  }, [userProfile, setValue]);

  useEffect(() => {
    async function fetchPrompts() {
      try {
        const result = await getInitialPrompts();
        if (result?.prompts) {
          setPrompts(result.prompts);
        }
      } catch (error) {
        console.error('Failed to fetch initial prompts:', error);
        toast({
          title: 'Could not load AI suggestions',
          description: 'Please try again later.',
          variant: 'destructive',
        });
      } finally {
        setIsLoadingPrompts(false);
      }
    }
    fetchPrompts();
  }, [toast]);

  const onSubmit = async (data: NewSessionFormData) => {
    if (!user) {
      toast({ title: 'You must be logged in', variant: 'destructive' });
      return;
    }
    setIsSubmitting(true);

    const firstMessageText = `Hi! My name is ${data.name}. My primary goal for this session is: "${data.primaryGoal}". To get started, I'd like to explore this topic: ${data.conversationStarter || 'the goal I just mentioned'}.`;

    try {
      const sessionId = await createSessionWithMessage(user.uid, firstMessageText);
      toast({
        title: 'Session Created!',
        description: "You're all set. Let the coaching begin.",
      });
      router.push(`/dashboard/session/${sessionId}`);
    } catch (error) {
      console.error('Failed to create session:', error);
      toast({
        title: 'Failed to create session',
        description: 'Please try again.',
        variant: 'destructive',
      });
      setIsSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <DashboardPageWrapper>
        <div className="flex h-full w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </DashboardPageWrapper>
    );
  }

  if (!user) {
    redirect('/login');
  }

  return (
    <DashboardPageWrapper>
      <div className="container mx-auto p-4 md:p-6 lg:p-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Start a New Coaching Session</CardTitle>
            <CardDescription>Tell us a bit about yourself to kickstart the conversation.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Your Name</Label>
                <Input id="name" {...register('name')} />
                {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="primaryGoal">What is your primary goal for this session?</Label>
                <Textarea id="primaryGoal" {...register('primaryGoal')} placeholder="e.g., 'Figure out my niche for my coaching business', 'Create a content plan for the next 30 days', 'Overcome my fear of public speaking'" />
                {errors.primaryGoal && <p className="text-sm text-destructive">{errors.primaryGoal.message}</p>}
              </div>

              <div className="space-y-4">
                <Label className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Choose a conversation starter (optional)
                </Label>
                {isLoadingPrompts ? (
                  <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                          <Loader2 className="h-4 w-4 animate-spin"/>
                          <span className="text-sm text-muted-foreground">Loading AI suggestions...</span>
                      </div>
                  </div>
                ) : (
                  <Controller
                    name="conversationStarter"
                    control={control}
                    render={({ field }) => (
                      <RadioGroup onValueChange={field.onChange} value={field.value} className="space-y-2">
                        {prompts.map((prompt, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <RadioGroupItem value={prompt} id={`prompt-${index}`} />
                            <Label htmlFor={`prompt-${index}`} className="font-normal">
                              {prompt}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    )}
                  />
                )}
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                  Start Session
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardPageWrapper>
  );
}

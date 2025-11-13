
'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, Users, Palette, Building2, Sparkles, Gem, BarChart, TrendingUp, CheckCircle, Info, ThumbsUp, ThumbsDown } from "lucide-react";
import type { AISummary as AISummaryType } from "@/lib/types";
import { Button } from '@/components/ui/button';
import { giveBusinessSummaryFeedback } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useAuth } from '@/components/providers/auth-provider';

interface AISummaryProps {
  initialSummary?: AISummaryType | null;
  isLoading?: boolean;
}

const SummarySection: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
  <div>
    <h3 className="font-semibold mb-2 flex items-center gap-2 text-primary">
      {icon}
      <span className="text-card-foreground font-bold">{title}</span>
    </h3>
    <div className="text-sm text-muted-foreground pl-6 space-y-2">
      {children}
    </div>
  </div>
);

export default function AISummary({ initialSummary, isLoading }: AISummaryProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isPending, startTransition] = useTransition();
  const [feedbackGiven, setFeedbackGiven] = useState<'up' | 'down' | null>(null);

  const handleFeedback = (type: 'thumbs_up' | 'thumbs_down') => {
    if (!user) return;
    startTransition(async () => {
      try {
        await giveBusinessSummaryFeedback(user.uid, type);
        setFeedbackGiven(type === 'thumbs_up' ? 'up' : 'down');
        toast({
          title: "Feedback Submitted",
          description: "Thank you for helping us improve the AI!",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to submit feedback. Please try again.",
          variant: "destructive",
        });
      }
    });
  }


  if (isLoading) {
    return (
      <Card className="bg-white/30 dark:bg-black/30 backdrop-blur-lg border-white/20 sticky top-24">
        <CardHeader>
          <CardTitle>AI Summary</CardTitle>
          <CardDescription>Generating insights about your business...</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <div className="flex items-center justify-center p-8">
              <div className="flex items-center gap-2 text-muted-foreground">
                  <Lightbulb className="h-5 w-5 animate-pulse" />
                  <span>Generating...</span>
              </div>
           </div>
        </CardContent>
      </Card>
    );
  }

  if (initialSummary === null || initialSummary === undefined) {
    return (
      <Card className="bg-white/30 dark:bg-black/30 backdrop-blur-lg border-white/20 sticky top-24">
        <CardHeader>
          <CardTitle>AI Summary</CardTitle>
          <CardDescription>Fill out your profile to generate an AI summary.</CardDescription>
        </CardHeader>
        <CardContent>
           <div className="flex items-center justify-center p-8">
              <div className="flex items-center gap-2 text-muted-foreground">
                  <Lightbulb className="h-5 w-5" />
                  <span>Awaiting profile data...</span>
              </div>
           </div>
        </CardContent>
      </Card>
    );
  }
  
  const summary = initialSummary;

  return (
    <Card className="bg-white/30 dark:bg-black/30 backdrop-blur-lg border-white/20 sticky top-24">
      <CardHeader>
        <CardTitle>AI Summary</CardTitle>
        <CardDescription>A snapshot of your business based on your profile.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">

        <SummarySection icon={<Building2 className="h-4 w-4" />} title="Snapshot">
          <p>{summary.snapshot}</p>
        </SummarySection>

        <SummarySection icon={<Sparkles className="h-4 w-4" />} title="Value Proposition">
          <p>{summary.value_proposition}</p>
        </SummarySection>

        <SummarySection icon={<Gem className="h-4 w-4" />} title="Top Differentiators">
          <ul className="list-disc pl-4 space-y-1">
            {summary.top_differentiators.map((d, i) => (
              <li key={`diff-${i}`}>{d}</li>
            ))}
          </ul>
        </SummarySection>

        <SummarySection icon={<Users className="h-4 w-4" />} title="Audience Personas">
          {summary.audience_personas.map((persona, i) => (
            <div key={`persona-${i}`} className="p-3 bg-muted/50 rounded-lg">
              <p className="font-semibold text-foreground">{persona.name} <span className="font-normal text-muted-foreground">({persona.age_range})</span></p>
              <p><strong>Jobs:</strong> {persona.jobs.join(', ')}</p>
              <p><strong>Pain Points:</strong> {persona.pain_points.join(', ')}</p>
              <p><strong>Aspirations:</strong> {persona.aspirations.join(', ')}</p>
            </div>
          ))}
        </SummarySection>
        
        <SummarySection icon={<Lightbulb className="h-4 w-4" />} title="Recommended Offers">
           <ul className="space-y-3">
              {summary.recommended_offers.map((offer, i) => (
                <li key={`offer-${i}`}>
                  <div className="font-semibold text-foreground flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">{offer.type}</Badge>
                    {offer.title}
                  </div>
                  <p>{offer.one_line}</p>
                  <p className="text-xs italic text-muted-foreground/80"><strong>Why it works:</strong> {offer.why_it_works}</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {offer.recommended_channels.map(c => <Badge key={c} className="text-xs">{c}</Badge>)}
                  </div>
                </li>
              ))}
          </ul>
        </SummarySection>

        <SummarySection icon={<TrendingUp className="h-4 w-4" />} title="Quick Action Plan">
           <ul className="list-decimal pl-4 space-y-1">
              {summary.quick_action_plan.map((step, i) => (
                <li key={`step-${i}`}>{step}</li>
              ))}
          </ul>
        </SummarySection>
        
         <SummarySection icon={<Palette className="h-4 w-4" />} title="Brand Voice">
            <p>{summary.brand_voice}</p>
          </SummarySection>
           <SummarySection icon={<Info className="h-4 w-4" />} title="Confidence">
            <p>{summary.confidence}</p>
          </SummarySection>

      </CardContent>
       <CardFooter className="flex-col items-start gap-2 pt-4 border-t">
          <div className="w-full flex justify-between items-center">
            <p className="text-sm font-medium text-muted-foreground">Was this summary helpful?</p>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleFeedback('thumbs_up')} disabled={isPending || feedbackGiven !== null}>
                  <ThumbsUp className={cn("h-4 w-4", feedbackGiven === 'up' && "text-primary fill-primary")} />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleFeedback('thumbs_down')} disabled={isPending || feedbackGiven !== null}>
                 <ThumbsDown className={cn("h-4 w-4", feedbackGiven === 'down' && "text-destructive fill-destructive")} />
              </Button>
            </div>
          </div>
      </CardFooter>
    </Card>
  );
}

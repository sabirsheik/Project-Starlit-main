"use client";

import { useState, useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import type { BusinessProfile, AISummary } from "@/lib/types";
import { useAuth } from "@/components/providers/auth-provider";
import { saveBusinessProfile } from "@/app/actions";
import { generateBusinessProfileSummary } from "@/lib/firebase/firestore";
import AISummaryComponent from "./ai-summary";
import useSpeechRecognition from "@/hooks/use-speech-recognition";


const formSchema = z.object({
  businessName: z.string().min(1, "Business name is required"),
  website: z.string().url("Please enter a valid URL").optional().or(z.literal('')),
  competitors: z.string().optional(),
  industry: z.string().min(1, "Industry is required"),
  targetAudience: z.string().min(1, "Target audience is required"),
  coreOffer: z.string().min(1, "Core offer is required"),
  businessGoals: z.string().optional(),
  mainChallenges: z.string().optional(),
  description: z.string().min(10, "Please provide a brief description (min 10 chars)."),
});

type FormData = z.infer<typeof formSchema>;

interface BusinessProfileFormProps {
  initialProfile: BusinessProfile | null;
}

export default function BusinessProfileForm({ initialProfile }: BusinessProfileFormProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("quick-fill");
  const [aiSummary, setAiSummary] = useState<AISummary | null>(initialProfile?.aiSummary || null);
  const [isPending, startTransition] = useTransition();

  const {
    text: transcript,
    isListening: listening,
    startListening,
    stopListening,
    hasRecognitionSupport: browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  const { register, handleSubmit, setValue, watch, formState: { errors, isDirty } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      businessName: "",
      website: "",
      competitors: "",
      industry: "",
      targetAudience: "",
      coreOffer: "",
      businessGoals: "",
      mainChallenges: "",
      description: "",
    }
  });
  
  useEffect(() => {
    if (initialProfile) {
        setValue("businessName", initialProfile.businessName || "");
        setValue("website", initialProfile.website || "");
        setValue("competitors", initialProfile.competitors || "");
        setValue("industry", initialProfile.industry || "");
        setValue("targetAudience", initialProfile.targetAudience || "");
        setValue("coreOffer", initialProfile.coreOffer || "");
        setValue("businessGoals", initialProfile.businessGoals || "");
        setValue("mainChallenges", initialProfile.mainChallenges || "");
        setValue("description", initialProfile.description || "");
        if (initialProfile.aiSummary) {
          setAiSummary(initialProfile.aiSummary);
        }
    }
  }, [initialProfile, setValue]);
  
  const descriptionValue = watch('description');
  
  useEffect(() => {
    if (transcript) {
        setValue('description', descriptionValue + (descriptionValue ? ' ' : '') + transcript, { shouldDirty: true });
    }
  }, [transcript, setValue, descriptionValue]);

  if (!browserSupportsSpeechRecognition && activeTab === 'voice-input') {
    toast({ title: "Speech recognition not supported", description: "Your browser does not support speech recognition.", variant: "destructive"});
    setActiveTab('quick-fill');
  }

  const onSubmit = async (data: FormData) => {
    if (!user) {
      toast({ title: "Not authenticated", description: "You must be logged in to save your profile.", variant: "destructive" });
      return;
    }
    
    setIsSubmitting(true);
    setAiSummary(null); // Clear previous summary and show loading state

    startTransition(async () => {
      try {
        // First, save the profile data using the server action
        await saveBusinessProfile(user.uid, data);
        toast({
            title: "Profile Saved!",
            description: "Now generating AI summary...",
        });

        // Then, call the client-side function to generate and save the summary
        const result = await generateBusinessProfileSummary(user.uid, data);
        if(result.ai_summary) {
            setAiSummary(result.ai_summary);
            toast({
                title: "AI Summary Generated!",
                description: "The AI has analyzed your profile.",
            });
        }
      } catch (e) {
          console.error(e);
          toast({
            title: "Action Failed",
            description: "Could not save profile or generate AI summary. Please try again later.",
            variant: "destructive"
          });
      } finally {
        setIsSubmitting(false);
      }
    });
  };
  
  const toggleListening = () => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <TooltipProvider>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            <Card className="bg-white/50 dark:bg-black/30 backdrop-blur-xl border-white/20 shadow-lg">
                <CardContent className="p-6">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-2 mb-6">
                    <TabsTrigger value="quick-fill">🧾 Quick Fill</TabsTrigger>
                    <TabsTrigger value="voice-input">🎙️ Voice Input</TabsTrigger>
                    </TabsList>
                    
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <TabsContent value="quick-fill" className="space-y-6 m-0">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="businessName">Business / Brand Name</Label>
                            <Input id="businessName" {...register("businessName")} placeholder="e.g., Mindful Habits Coaching" />
                            {errors.businessName && <p className="text-sm text-destructive">{errors.businessName.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="website">Website URL (Optional)</Label>
                            <Input id="website" {...register("website")} placeholder="https://example.com" />
                            {errors.website && <p className="text-sm text-destructive">{errors.website.message}</p>}
                        </div>
                        </div>

                        <div className="space-y-2">
                        <Label htmlFor="industry">Industry / Niche</Label>
                        <Input id="industry" {...register("industry")} placeholder="e.g., Health & Wellness, SaaS" />
                        {errors.industry && <p className="text-sm text-destructive">{errors.industry.message}</p>}
                        </div>

                        <div className="space-y-2">
                        <Label htmlFor="targetAudience">Target Audience</Label>
                        <Input id="targetAudience" {...register("targetAudience")} placeholder="e.g., Busy moms, SaaS startups" />
                        {errors.targetAudience && <p className="text-sm text-destructive">{errors.targetAudience.message}</p>}
                        </div>
                        
                        <div className="space-y-2">
                        <Label htmlFor="coreOffer">Core Offer / Product Description</Label>
                        <Textarea id="coreOffer" {...register("coreOffer")} placeholder="e.g., A 12-week online course on mindfulness..." />
                        {errors.coreOffer && <p className="text-sm text-destructive">{errors.coreOffer.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Business Description</Label>                    <Textarea id="description" {...register("description")} placeholder="Tell us what your business does in your own words..."/>
                            {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="businessGoals">Business Goals (1-2 lines)</Label>
                                <Input id="businessGoals" {...register("businessGoals")} placeholder="e.g., Reach $1M ARR" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="mainChallenges">Main Challenges (1-2 lines)</Label>
                                <Input id="mainChallenges" {...register("mainChallenges")} placeholder="e.g., High customer churn" />
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="competitors">Competitors (comma-separated, optional)</Label>
                            <Input id="competitors" {...register("competitors")} placeholder="e.g., Competitor A, Competitor B" />
                        </div>

                    </TabsContent>

                    <TabsContent value="voice-input" className="m-0">
                        <div className="p-4 border-dashed border-2 border-muted rounded-xl bg-background/50 text-center">
                            <h3 className="text-lg font-medium">Describe your business</h3>
                            <p className="text-muted-foreground text-sm mb-4">Click the microphone and speak. The AI will transcribe your words into the description box below.</p>
                            <Button type="button" size="icon" className="w-16 h-16 rounded-full" onClick={toggleListening} disabled={!browserSupportsSpeechRecognition}>
                                {listening ? <MicOff className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
                            </Button>
                            {listening && <p className="mt-2 text-sm text-primary animate-pulse">Listening...</p>}
                            <Textarea {...register("description")} placeholder="Tell us what your business does in your own words…" className="mt-4" rows={8}/>
                        </div>
                    </TabsContent>

                    <div className="flex justify-end">
                        <Button type="submit" disabled={isSubmitting || isPending || !isDirty} className="bg-gradient-to-r from-[#6B73FF] to-[#000DFF] text-white">
                        {(isSubmitting || isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save & Generate AI Summary
                        </Button>
                    </div>
                    </form>
                </Tabs>
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-1">
            <AISummaryComponent initialSummary={aiSummary} isLoading={isSubmitting || isPending} />
        </div>
      </div>
    </TooltipProvider>
  );
}

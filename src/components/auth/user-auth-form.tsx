"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import * as z from "zod";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import {
  signInWithGoogle,
  signUpWithEmail,
  signInWithEmail
} from "@/lib/firebase/auth";
import { useAuth } from "@/firebase";
import { Checkbox } from "../ui/checkbox";
import Link from "next/link";

interface UserAuthFormProps extends React.HTMLAttributes<HTMLDivElement> {
  mode: "login" | "signup";
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  terms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the terms and conditions." }),
  }),
});

type FormData = z.infer<typeof loginSchema> | z.infer<typeof signupSchema>;

export function UserAuthForm({ className, mode, ...props }: UserAuthFormProps) {
  const schema = mode === "login" ? loginSchema : signupSchema;
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: "onChange", // Validate on change to update button state
  });
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [isGoogleLoading, setIsGoogleLoading] = React.useState<boolean>(false);
  const router = useRouter();

  const isButtonDisabled = mode === 'signup' ? isLoading || !isValid : isLoading;


  async function onSubmit(data: FormData) {
    setIsLoading(true);

    if (mode === "signup" && "name" in data) {
      const result = await signUpWithEmail(data.name, data.email, data.password);
       if (result.error) {
        setIsLoading(false);
        return toast({
          title: "Something went wrong.",
          description: (result.error as Error).message,
          variant: "destructive",
        });
      }
    } else if (mode === 'login') {
      const result = await signInWithEmail(data.email, data.password);
      if (result.error) {
        setIsLoading(false);
        return toast({
          title: "Something went wrong.",
          description: (result.error as Error).message,
          variant: "destructive",
        });
      }
    }
    
    // On successful login or signup, Firebase onAuthStateChanged will handle the redirect
    // via the AuthProvider. We can just push to dashboard.
    router.push("/dashboard");
    router.refresh(); // Ensure server components re-fetch data
  }
  
  async function onGoogleSignIn() {
    setIsGoogleLoading(true);
    // Google Sign-In is a popup, so we await it, but then redirect immediately.
    const { error } = await signInWithGoogle();
    setIsGoogleLoading(false);

    if (error) {
      return toast({
        title: "Something went wrong.",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
    
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className={cn("grid gap-6", className)} {...props}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-4">
          {mode === "signup" && (
            <div className="grid gap-1">
              <Label className="sr-only" htmlFor="name">
                Name
              </Label>
              <Input
                id="name"
                placeholder="Name"
                type="text"
                autoCapitalize="words"
                autoComplete="name"
                autoCorrect="off"
                disabled={isLoading || isGoogleLoading}
                {...register("name")}
              />
              {errors?.name && (
                <p className="px-1 text-xs text-destructive">
                  {(errors as any).name.message}
                </p>
              )}
            </div>
          )}
          <div className="grid gap-1">
            <Label className="sr-only" htmlFor="email">
              Email
            </Label>
            <Input
              id="email"
              placeholder="name@example.com"
              type="email"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect="off"
              disabled={isLoading || isGoogleLoading}
              {...register("email")}
            />
            {errors?.email && (
              <p className="px-1 text-xs text-destructive">
                {(errors as any).email.message}
              </p>
            )}
          </div>
          <div className="grid gap-1">
            <Label className="sr-only" htmlFor="password">
              Password
            </Label>
            <Input
              id="password"
              placeholder="Password"
              type="password"
              autoCapitalize="none"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              autoCorrect="off"
              disabled={isLoading || isGoogleLoading}
              {...register("password")}
            />
            {errors?.password && (
              <p className="px-1 text-xs text-destructive">
                {(errors as any).password.message}
              </p>
            )}
          </div>
          {mode === 'signup' && (
             <div className="items-top flex space-x-2">
                <Controller
                    name="terms"
                    control={control}
                    render={({ field }) => (
                      <Checkbox
                        id="terms"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={isLoading || isGoogleLoading}
                      />
                    )}
                />
                 <div className="grid gap-1.5 leading-none">
                    <label
                       htmlFor="terms"
                       className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                       I agree to the{" "}
                        <Link href="/terms" className="underline">
                            Terms of Service
                        </Link>{" "}
                        and{" "}
                        <Link href="/privacy" className="underline">
                            Privacy Policy
                        </Link>
                        .
                    </label>
                    {errors?.terms && (
                        <p className="text-sm text-destructive">
                           {(errors as any).terms.message}
                        </p>
                    )}
                 </div>
              </div>
          )}
          <button className={cn(buttonVariants())} disabled={isButtonDisabled}>
            {isLoading && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {mode === "login" ? "Sign In" : "Sign Up"}
          </button>
        </div>
      </form>
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Or continue with
          </span>
        </div>
      </div>
      <button
        type="button"
        className={cn(buttonVariants({ variant: "outline" }))}
        onClick={onGoogleSignIn}
        disabled={isLoading || isGoogleLoading}
      >
        {isGoogleLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <svg className="mr-2 h-4 w-4" viewBox="0 0 48 48" >
            <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path><path fill="#FF3D00" d="M6.306 14.691c-1.562 3.193-2.306 6.807-2.306 10.5C4 29.896 6.184 34.463 9.873 37.694l-5.657 5.657C1.659 39.882 0 35.132 0 30s1.659-9.882 4.184-13.633L6.306 14.691z"></path><path fill="#4CAF50" d="M24 48c5.132 0 9.882-1.659 13.633-4.184l-5.657-5.657C29.865 40.184 25.496 42 24 42c-4.48 0-8.48-1.84-11.23-4.73l-6.03 6.03C10.55 44.88 16.73 48 24 48z"></path><path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.16-4.087 5.571l5.657 5.657C42.454 36.163 46 30.5 46 24c0-2.149-.333-4.21-.933-6.19l-2.456-2.457z"></path>
          </svg>
        )}
        Google
      </button>
    </div>
  );
}

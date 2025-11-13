"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth as useAuthProvider } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState, useRef, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Loader2, User as UserIcon } from "lucide-react";
import { updateUserProfile } from "@/lib/firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { updateProfile } from "firebase/auth";
import { useAuth } from "@/firebase";

const profileSchema = z.object({
  displayName: z.string().min(2, "Name must be at least 2 characters."),
  bio: z.string().max(160, "Bio must not be longer than 160 characters.").optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfileForm() {
  const { user: authUser } = useAuthProvider();
  const { userProfile, loading: authLoading } = useAuthProvider();
  const auth = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(userProfile?.photoURL || "");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    if (userProfile) {
      setValue("displayName", userProfile.displayName || "");
      setValue("bio", userProfile.bio || "");
      setAvatarUrl(userProfile.photoURL || "");
    }
  }, [userProfile, setValue]);

  const onSubmit = async (data: ProfileFormData) => {
    if (!authUser) return;
    setIsLoading(true);
    try {
      await updateUserProfile(authUser.uid, data);
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: data.displayName });
      }
      toast({ title: "Profile updated successfully!" });
    } catch (error) {
      toast({ title: "Failed to update profile.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0 || !authUser) {
      return;
    }
    const file = event.target.files[0];
    setIsLoading(true);

    const storage = getStorage();
    const storageRef = ref(storage, `avatars/${authUser.uid}`);
    
    try {
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);
        setAvatarUrl(downloadURL);
        await updateUserProfile(authUser.uid, { photoURL: downloadURL });
        if(auth.currentUser) {
            await updateProfile(auth.currentUser, { photoURL: downloadURL });
        }
        toast({ title: "Avatar updated!" });
    } catch (error) {
        toast({ title: "Failed to upload avatar.", variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  };

  if (authLoading) {
    return <Loader2 className="h-6 w-6 animate-spin" />;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex items-center space-x-4">
        <div className="relative">
            <Avatar className="h-20 w-20 cursor-pointer" onClick={handleAvatarClick}>
                <AvatarImage src={avatarUrl} />
                <AvatarFallback>
                    <UserIcon className="h-10 w-10" />
                </AvatarFallback>
            </Avatar>
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange}
                className="hidden" 
                accept="image/*"
            />
        </div>
        <Button type="button" variant="outline" onClick={handleAvatarClick}>Change Avatar</Button>
      </div>

      <div className="space-y-2">
        <Label htmlFor="displayName">Name</Label>
        <Input id="displayName" {...register("displayName")} disabled={isLoading} />
        {errors.displayName && <p className="text-sm text-destructive">{errors.displayName.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Bio</Label>
        <Textarea id="bio" {...register("bio")} disabled={isLoading} />
        {errors.bio && <p className="text-sm text-destructive">{errors.bio.message}</p>}
      </div>

      <Button type="submit" disabled={isLoading}>
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save Changes
      </Button>
    </form>
  );
}

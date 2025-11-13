
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, Target, BookOpen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const features = [
  {
    icon: <MessageCircle className="h-8 w-8 text-primary" />,
    title: "AI Coaching Chat",
    description: "Engage in meaningful conversations with your AI coach to gain insights and clarity.",
    imageId: "feature-chat",
    href: "/dashboard/session/new",
  },
  {
    icon: <Target className="h-8 w-8 text-primary" />,
    title: "Goal Management",
    description: "Set, track, and achieve your personal and professional goals with structured support.",
    imageId: "feature-goals",
    href: "/dashboard/goals",
  },
  {
    icon: <BookOpen className="h-8 w-8 text-primary" />,
    title: "Session History",
    description: "Review your past conversations to reflect on your progress and journey.",
    imageId: "feature-sessions",
    href: "/dashboard",
  },
];

const Features = () => {
  return (
    <section id="features" className="py-16 sm:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            A New Way to Grow
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
            Everything you need for personal development, in one place.
          </p>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-1 lg:grid-cols-3">
          {features.map((feature, index) => {
            const image = PlaceHolderImages.find(img => img.id === feature.imageId);
            return (
              <Link href={feature.href} key={index} className="block">
                <Card className="flex flex-col h-full overflow-hidden transition-transform duration-300 ease-in-out hover:scale-105 hover:shadow-xl">
                    {image && (
                       <div className="aspect-video overflow-hidden">
                        <Image
                            src={image.imageUrl}
                            alt={feature.title}
                            width={600}
                            height={400}
                            className="object-cover w-full h-full"
                            data-ai-hint={image.imageHint}
                        />
                       </div>
                    )}
                  <CardHeader className="flex flex-row items-center gap-4">
                    {feature.icon}
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              </Link>
          )})}
        </div>
      </div>
    </section>
  );
};

export default Features;


import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const testimonials = [
  {
    name: "Alex Johnson",
    role: "Entrepreneur",
    testimonial: "This AI coach has been a game-changer for my productivity and mindset. The reflections are so insightful!",
    imageId: "testimonial-1",
  },
  {
    name: "Samantha Lee",
    role: "Designer",
    testimonial: "I love how I can track my goals and see my progress visually. It's incredibly motivating.",
    imageId: "testimonial-2",
  },
  {
    name: "Michael Chen",
    role: "Student",
    testimonial: "The coaching sessions feel so personal and supportive. It's like having a mentor available 24/7.",
    imageId: "testimonial-3",
  },
];

const Testimonials = () => {
  return (
    <section id="testimonials" className="bg-muted/50 py-16 sm:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Loved by People Worldwide
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
            Hear what our users have to say about their growth journey.
          </p>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-1 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => {
            const image = PlaceHolderImages.find(img => img.id === testimonial.imageId);
            return (
            <Card key={index}>
              <CardContent className="pt-6">
                <p className="italic">"{testimonial.testimonial}"</p>
                <div className="mt-4 flex items-center">
                  <Avatar className="h-12 w-12">
                    {image && <AvatarImage src={image.imageUrl} alt={testimonial.name} data-ai-hint={image.imageHint} />}
                    <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="ml-4">
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )})}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;

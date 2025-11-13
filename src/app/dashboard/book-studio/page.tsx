
import DashboardPageWrapper from "@/components/dashboard/dashboard-page-wrapper";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { BookOpen } from "lucide-react";

export default function BookStudioPage() {
  return (
    <DashboardPageWrapper>
      <div className="container mx-auto p-4 md:p-6 lg:p-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-6 w-6" />
              Book Studio
            </CardTitle>
            <CardDescription>
              From ideation to a finished manuscript, all in one place.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>Book Studio tools will be built here.</p>
          </CardContent>
        </Card>
      </div>
    </DashboardPageWrapper>
  );
}

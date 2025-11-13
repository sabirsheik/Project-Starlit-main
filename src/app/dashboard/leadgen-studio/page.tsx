
import DashboardPageWrapper from "@/components/dashboard/dashboard-page-wrapper";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Clapperboard } from "lucide-react";

export default function LeadgenStudioPage() {
  return (
    <DashboardPageWrapper>
      <div className="container mx-auto p-4 md:p-6 lg:p-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clapperboard className="h-6 w-6" />
              Leadgen Studio
            </CardTitle>
            <CardDescription>
              Build landing pages, generate ad copy, and assist your outreach.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>Leadgen Studio tools will be built here.</p>
          </CardContent>
        </Card>
      </div>
    </DashboardPageWrapper>
  );
}

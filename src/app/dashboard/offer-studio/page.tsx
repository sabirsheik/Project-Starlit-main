
import DashboardPageWrapper from "@/components/dashboard/dashboard-page-wrapper";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";

export default function OfferStudioPage() {
  return (
    <DashboardPageWrapper>
      <div className="container mx-auto p-4 md:p-6 lg:p-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-6 w-6" />
              Offer Studio
            </CardTitle>
            <CardDescription>
              Tools to generate, optimize, and build your entire offer suite.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>Offer Studio tools will be built here.</p>
          </CardContent>
        </Card>
      </div>
    </DashboardPageWrapper>
  );
}


import DashboardPageWrapper from "@/components/dashboard/dashboard-page-wrapper";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Presentation } from "lucide-react";

export default function StageSaleWorkplacePage() {
  return (
    <DashboardPageWrapper>
      <div className="container mx-auto p-4 md:p-6 lg:p-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Presentation className="h-6 w-6" />
              Stage Sale Workplace
            </CardTitle>
            <CardDescription>
              Craft your entire sales presentation from intro to close.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>Stage Sale Workplace tools will be built here.</p>
          </CardContent>
        </Card>
      </div>
    </DashboardPageWrapper>
  );
}

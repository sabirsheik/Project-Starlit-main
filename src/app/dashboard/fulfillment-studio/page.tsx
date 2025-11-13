
import DashboardPageWrapper from "@/components/dashboard/dashboard-page-wrapper";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Package } from "lucide-react";

export default function FulfillmentStudioPage() {
  return (
    <DashboardPageWrapper>
      <div className="container mx-auto p-4 md:p-6 lg:p-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-6 w-6" />
              Fulfillment Studio
            </CardTitle>
            <CardDescription>
              Playbooks and scripts for delivering high-value coaching and services.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>Fulfillment Studio tools will be built here.</p>
          </CardContent>
        </Card>
      </div>
    </DashboardPageWrapper>
  );
}

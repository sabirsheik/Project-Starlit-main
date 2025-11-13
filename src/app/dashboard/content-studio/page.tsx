
import DashboardPageWrapper from "@/components/dashboard/dashboard-page-wrapper";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { FileText } from "lucide-react";

export default function ContentStudioPage() {
  return (
    <DashboardPageWrapper>
      <div className="container mx-auto p-4 md:p-6 lg:p-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-6 w-6" />
              Content Studio
            </CardTitle>
            <CardDescription>
              Create content strategies, generate ideas, and produce assets.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>Content Studio tools will be built here.</p>
          </CardContent>
        </Card>
      </div>
    </DashboardPageWrapper>
  );
}

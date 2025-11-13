import ProfileForm from "@/components/dashboard/settings/profile-form";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import DashboardPageWrapper from "@/components/dashboard/dashboard-page-wrapper";


export default function SettingsPage() {
  return (
    <DashboardPageWrapper>
      <div className="flex-1 space-y-4 p-4 md:p-8 container mx-auto">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Update your personal information.</CardDescription>
            </CardHeader>
            <CardContent>
              <ProfileForm />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize the look and feel of the app.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                  <div>
                      <h3 className="font-medium">Theme</h3>
                      <p className="text-sm text-muted-foreground">Select the theme for the dashboard.</p>
                  </div>
                  <ThemeToggle />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardPageWrapper>
  );
}

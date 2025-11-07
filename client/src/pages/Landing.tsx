import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Smartphone, MapPin, Shield, Bell } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between px-4 h-16">
          <div className="flex items-center gap-2">
            <Smartphone className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold">Find My Device</h1>
          </div>
          <Button asChild data-testid="button-login">
            <a href="/api/login" rel="noopener noreferrer">Login</a>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <div className="inline-flex p-4 rounded-full bg-primary/10 mb-6">
            <Smartphone className="w-16 h-16 text-primary" />
          </div>
          <h2 className="text-5xl font-bold mb-6">
            Track Your Devices Anywhere
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Real-time location tracking, geofencing alerts, and location history for all your devices.
            Secure, reliable, and always accessible.
          </p>
          <Button size="lg" asChild data-testid="button-get-started">
            <a href="/api/login" rel="noopener noreferrer">Get Started Free</a>
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="p-6 text-center">
            <div className="inline-flex p-3 rounded-full bg-primary/10 mb-4">
              <MapPin className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Real-Time Tracking</h3>
            <p className="text-sm text-muted-foreground">
              See your device's location update in real-time on an interactive map
            </p>
          </Card>

          <Card className="p-6 text-center">
            <div className="inline-flex p-3 rounded-full bg-primary/10 mb-4">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Geofencing</h3>
            <p className="text-sm text-muted-foreground">
              Create virtual boundaries and get alerts when devices enter or exit
            </p>
          </Card>

          <Card className="p-6 text-center">
            <div className="inline-flex p-3 rounded-full bg-primary/10 mb-4">
              <Bell className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Smart Alerts</h3>
            <p className="text-sm text-muted-foreground">
              Receive notifications for low battery, device offline, and more
            </p>
          </Card>

          <Card className="p-6 text-center">
            <div className="inline-flex p-3 rounded-full bg-primary/10 mb-4">
              <Smartphone className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Location History</h3>
            <p className="text-sm text-muted-foreground">
              Track your device's movement history with timestamps and accuracy
            </p>
          </Card>
        </div>

        <div className="max-w-2xl mx-auto text-center">
          <h3 className="text-3xl font-bold mb-4">Ready to get started?</h3>
          <p className="text-muted-foreground mb-8">
            Login with your Replit account and start tracking your devices in seconds
          </p>
          <Button size="lg" asChild data-testid="button-login-bottom">
            <a href="/api/login" rel="noopener noreferrer">Login Now</a>
          </Button>
        </div>
      </main>
    </div>
  );
}

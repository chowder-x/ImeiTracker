import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useDevices } from "@/hooks/useDevices";
import { useGeofences } from "@/hooks/useGeofences";
import { useLocationHistory } from "@/hooks/useLocationHistory";
import { useAlerts } from "@/hooks/useAlerts";
import Landing from "@/pages/Landing";
import DeviceTracker from "@/pages/DeviceTracker";
import { Dashboard } from "@/components/Dashboard";
import { DeviceRegistration } from "@/components/DeviceRegistration";
import NotFound from "@/pages/not-found";

function HomePage() {
  const { devices } = useDevices();
  const { geofences } = useGeofences();
  const { alerts, markAsRead, deleteAlert, deleteAll } = useAlerts();
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | undefined>();
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (devices.length > 0 && !selectedDeviceId) {
      setSelectedDeviceId(devices[0].id);
    }
  }, [devices, selectedDeviceId]);

  const deviceLocationQueries = useQuery({
    queryKey: ["/api/device-locations", devices.map((d: any) => d.id).join(",")],
    queryFn: async () => {
      const locationPromises = devices.map(async (device: any) => {
        const response = await fetch(`/api/locations/${device.id}?limit=1`);
        if (!response.ok) return { deviceId: device.id, location: null };
        const locations = await response.json();
        return {
          deviceId: device.id,
          location: locations[0] || null,
        };
      });
      return await Promise.all(locationPromises);
    },
    enabled: devices.length > 0,
  });

  const deviceLocations = (deviceLocationQueries.data || []).reduce((acc: any, item: any) => {
    acc[item.deviceId] = item.location;
    return acc;
  }, {});

  const selectedDeviceHistory = useLocationHistory(selectedDeviceId);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const transformedDevices = devices.map((device: any) => {
    const location = deviceLocations[device.id];
    
    return {
      id: device.id,
      name: device.name,
      type: device.type,
      status: device.status,
      battery: device.battery || 0,
      lastSeen: device.lastSeen || new Date().toISOString(),
      location: location ? {
        lat: location.lat,
        lng: location.lng,
        address: location.address || "",
      } : null,
    };
  });

  const transformedGeofences = geofences.map((gf: any) => ({
    id: gf.id,
    name: gf.name,
    deviceId: gf.deviceId,
    radius: gf.radius,
    center: {
      lat: gf.centerLat,
      lng: gf.centerLng,
    },
    alerts: {
      enter: gf.alertOnEnter,
      exit: gf.alertOnExit,
    },
  }));

  const transformedLocations = selectedDeviceHistory.locations.map((loc: any) => ({
    id: loc.id,
    timestamp: loc.timestamp,
    location: {
      lat: loc.lat,
      lng: loc.lng,
      address: loc.address,
    },
    accuracy: loc.accuracy,
  }));

  const transformedAlerts = alerts.map((alert: any) => ({
    id: alert.id,
    type: alert.type,
    deviceName: devices.find((d: any) => d.id === alert.deviceId)?.name || "Unknown Device",
    message: alert.message,
    timestamp: alert.timestamp,
    read: alert.read,
  }));

  return (
    <Dashboard
      devices={transformedDevices}
      geofences={transformedGeofences}
      locationHistory={transformedLocations}
      alerts={transformedAlerts}
      selectedDeviceId={selectedDeviceId}
      onDeviceSelect={setSelectedDeviceId}
      onLogout={() => window.location.href = "/api/logout"}
      onAddDevice={() => {
        window.location.reload();
      }}
      isDarkMode={isDarkMode}
      onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
    />
  );
}

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { devices, isLoading: devicesLoading, createDevice } = useDevices();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Landing />;
  }

  if (devicesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading devices...</p>
        </div>
      </div>
    );
  }

  if (devices.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <DeviceRegistration 
          onRegister={(data) => {
            createDevice.mutate(data);
          }}
          isLoading={createDevice.isPending}
        />
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/track" component={DeviceTracker} />
      <Route path="/dashboard" component={HomePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

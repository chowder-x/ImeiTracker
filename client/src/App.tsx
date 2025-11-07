import { useState, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthCard } from "@/components/AuthCard";
import { Dashboard } from "@/components/Dashboard";
import { DeviceRegistration } from "@/components/DeviceRegistration";
import type { Device } from "@/components/DeviceCard";
import type { Geofence } from "@/components/GeofenceManager";
import type { LocationHistoryEntry } from "@/components/LocationHistory";
import type { Alert } from "@/components/AlertsPanel";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasDevices, setHasDevices] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const mockDevices: Device[] = [
    {
      id: "device-1",
      name: "iPhone 14 Pro",
      type: "phone",
      status: "online",
      battery: 67,
      lastSeen: new Date().toISOString(),
      location: {
        lat: 37.7749,
        lng: -122.4194,
        address: "123 Market St, San Francisco, CA 94103",
      },
    },
    {
      id: "device-2",
      name: "iPad Air",
      type: "tablet",
      status: "offline",
      battery: 23,
      lastSeen: new Date(Date.now() - 3600000).toISOString(),
      location: {
        lat: 37.7849,
        lng: -122.4094,
        address: "456 Valencia St, San Francisco, CA 94110",
      },
    },
    {
      id: "device-3",
      name: "MacBook Pro",
      type: "laptop",
      status: "online",
      battery: 89,
      lastSeen: new Date(Date.now() - 600000).toISOString(),
      location: {
        lat: 37.7649,
        lng: -122.4294,
        address: "789 Mission St, San Francisco, CA 94105",
      },
    },
  ];

  const mockGeofences: Geofence[] = [
    {
      id: "gf-1",
      name: "Home",
      deviceId: "device-1",
      radius: 500,
      center: { lat: 37.7749, lng: -122.4194 },
      alerts: { enter: true, exit: true },
    },
    {
      id: "gf-2",
      name: "Office",
      deviceId: "device-1",
      radius: 300,
      center: { lat: 37.7849, lng: -122.4094 },
      alerts: { enter: false, exit: true },
    },
  ];

  const mockHistory: LocationHistoryEntry[] = [
    {
      id: "entry-1",
      timestamp: new Date().toISOString(),
      location: {
        lat: 37.7749,
        lng: -122.4194,
        address: "123 Market St, San Francisco, CA",
      },
      accuracy: 15,
    },
    {
      id: "entry-2",
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      location: {
        lat: 37.7849,
        lng: -122.4094,
        address: "456 Valencia St, San Francisco, CA",
      },
      accuracy: 22,
    },
    {
      id: "entry-3",
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      location: {
        lat: 37.7949,
        lng: -122.3994,
        address: "789 Mission St, San Francisco, CA",
      },
      accuracy: 18,
    },
  ];

  const mockAlerts: Alert[] = [
    {
      id: "alert-1",
      type: "geofence_enter",
      deviceName: "iPhone 14 Pro",
      message: "Device entered Home geofence",
      timestamp: new Date().toISOString(),
      read: false,
    },
    {
      id: "alert-2",
      type: "low_battery",
      deviceName: "iPad Air",
      message: "Battery level is critically low (23%)",
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      read: false,
    },
    {
      id: "alert-3",
      type: "geofence_exit",
      deviceName: "MacBook Pro",
      message: "Device exited Office geofence",
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      read: true,
    },
  ];

  const handleLogin = (email: string, password: string) => {
    console.log("Login attempt:", email);
    setTimeout(() => {
      setIsAuthenticated(true);
      setHasDevices(true);
    }, 1000);
  };

  const handleRegister = (email: string, password: string) => {
    console.log("Register attempt:", email);
    setTimeout(() => {
      setIsAuthenticated(true);
      setHasDevices(false);
    }, 1000);
  };

  const handleSocialLogin = (provider: string) => {
    console.log("Social login:", provider);
    setTimeout(() => {
      setIsAuthenticated(true);
      setHasDevices(true);
    }, 1000);
  };

  const handleRegisterDevice = (data: any) => {
    console.log("Registering device:", data);
    setTimeout(() => {
      setHasDevices(true);
    }, 1000);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setHasDevices(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        {!isAuthenticated ? (
          <AuthCard
            onLogin={handleLogin}
            onRegister={handleRegister}
            onSocialLogin={handleSocialLogin}
          />
        ) : !hasDevices ? (
          <div className="min-h-screen flex items-center justify-center p-4">
            <DeviceRegistration onRegister={handleRegisterDevice} />
          </div>
        ) : (
          <Dashboard
            devices={mockDevices}
            geofences={mockGeofences}
            locationHistory={mockHistory}
            alerts={mockAlerts}
            onLogout={handleLogout}
            onAddDevice={() => console.log("Add device")}
            isDarkMode={isDarkMode}
            onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
          />
        )}
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

import { Dashboard } from "../Dashboard";
import { useState } from "react";
import type { Device } from "../DeviceCard";
import type { Geofence } from "../GeofenceManager";
import type { LocationHistoryEntry } from "../LocationHistory";
import type { Alert } from "../AlertsPanel";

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
      address: "123 Market St, San Francisco, CA",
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
      address: "456 Valencia St, San Francisco, CA",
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
];

export default function DashboardExample() {
  const [isDark, setIsDark] = useState(false);

  return (
    <div className={isDark ? "dark" : ""}>
      <Dashboard
        devices={mockDevices}
        geofences={mockGeofences}
        locationHistory={mockHistory}
        alerts={mockAlerts}
        onLogout={() => console.log("Logout")}
        onAddDevice={() => console.log("Add device")}
        isDarkMode={isDark}
        onToggleDarkMode={() => setIsDark(!isDark)}
      />
    </div>
  );
}

import { AlertsPanel, type Alert } from "../AlertsPanel";
import { useState } from "react";

const initialAlerts: Alert[] = [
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
    message: "Battery level is critically low (12%)",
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

export default function AlertsPanelExample() {
  const [alerts, setAlerts] = useState(initialAlerts);

  return (
    <div className="h-[500px] max-w-md p-4">
      <AlertsPanel
        alerts={alerts}
        onDismiss={(id) => {
          console.log("Dismiss alert:", id);
          setAlerts(alerts.filter((a) => a.id !== id));
        }}
        onDismissAll={() => {
          console.log("Dismiss all");
          setAlerts([]);
        }}
        onMarkRead={(id) => {
          console.log("Mark read:", id);
          setAlerts(alerts.map((a) => (a.id === id ? { ...a, read: true } : a)));
        }}
      />
    </div>
  );
}

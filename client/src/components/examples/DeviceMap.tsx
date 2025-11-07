import { useState } from "react";
import { DeviceMap } from "../DeviceMap";
import type { Device } from "../DeviceCard";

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

export default function DeviceMapExample() {
  const [selectedId, setSelectedId] = useState<string>("device-1");

  return (
    <div className="h-[600px] w-full">
      <DeviceMap
        devices={mockDevices}
        selectedDeviceId={selectedId}
        onDeviceSelect={setSelectedId}
      />
    </div>
  );
}

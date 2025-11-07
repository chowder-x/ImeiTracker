import { DeviceCard, type Device } from "../DeviceCard";

const mockDevice: Device = {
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
};

export default function DeviceCardExample() {
  return (
    <div className="p-6 max-w-md">
      <DeviceCard
        device={mockDevice}
        onClick={() => console.log("Device clicked")}
        onLocate={() => console.log("Locate clicked")}
        onPlaySound={() => console.log("Play sound clicked")}
        onDelete={() => console.log("Delete clicked")}
      />
    </div>
  );
}

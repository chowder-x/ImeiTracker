import { GeofenceManager, type Geofence } from "../GeofenceManager";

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

export default function GeofenceManagerExample() {
  return (
    <div className="h-[500px] max-w-sm p-4">
      <GeofenceManager
        geofences={mockGeofences}
        onCreateGeofence={() => console.log("Create geofence")}
        onEditGeofence={(id) => console.log("Edit geofence:", id)}
        onDeleteGeofence={(id) => console.log("Delete geofence:", id)}
      />
    </div>
  );
}

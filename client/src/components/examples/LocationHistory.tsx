import { LocationHistory, type LocationHistoryEntry } from "../LocationHistory";

const mockEntries: LocationHistoryEntry[] = [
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

export default function LocationHistoryExample() {
  return (
    <div className="h-[500px] max-w-md p-4">
      <LocationHistory
        entries={mockEntries}
        onViewLocation={(entry) => console.log("View location:", entry)}
      />
    </div>
  );
}

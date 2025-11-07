import { useState, useEffect } from "react";
import { useDevices } from "@/hooks/useDevices";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useGeolocation } from "@/hooks/useGeolocation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Battery, Signal, CheckCircle } from "lucide-react";

export default function DeviceTracker() {
  const { devices } = useDevices();
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | undefined>();
  const [isTracking, setIsTracking] = useState(false);
  const { sendLocation } = useWebSocket();
  const { position, error } = useGeolocation();

  const devicesArray = (devices as any[]) || [];

  useEffect(() => {
    if (devicesArray.length > 0 && !selectedDeviceId) {
      setSelectedDeviceId(devicesArray[0].id);
    }
  }, [devicesArray, selectedDeviceId]);

  useEffect(() => {
    if (position && selectedDeviceId && isTracking) {
      sendLocation(selectedDeviceId, {
        lat: position.lat,
        lng: position.lng,
        accuracy: position.accuracy,
        battery: 100,
      });
    }
  }, [position, selectedDeviceId, isTracking, sendLocation]);

  useEffect(() => {
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        const updateBattery = () => {
          if (position && selectedDeviceId && isTracking) {
            sendLocation(selectedDeviceId, {
              lat: position.lat,
              lng: position.lng,
              accuracy: position.accuracy,
              battery: Math.round(battery.level * 100),
            });
          }
        };
        battery.addEventListener('levelchange', updateBattery);
      });
    }
  }, [position, selectedDeviceId, isTracking, sendLocation]);

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-md mx-auto space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Device Tracker
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {devicesArray.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No devices registered. Please register a device first.
              </p>
            ) : (
              <>
                <div>
                  <label className="text-sm font-medium">Select Device</label>
                  <select
                    data-testid="select-device"
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    value={selectedDeviceId}
                    onChange={(e) => setSelectedDeviceId(e.target.value)}
                  >
                    {devicesArray.map((device: any) => (
                      <option key={device.id} value={device.id}>
                        {device.name}
                      </option>
                    ))}
                  </select>
                </div>

                <Button
                  data-testid="button-toggle-tracking"
                  className="w-full"
                  variant={isTracking ? "destructive" : "default"}
                  onClick={() => setIsTracking(!isTracking)}
                >
                  {isTracking ? "Stop Tracking" : "Start Tracking"}
                </Button>

                {isTracking && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-green-600 dark:text-green-400">
                        Tracking active
                      </span>
                    </div>

                    {position && (
                      <>
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4" />
                          <span>
                            {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                          <Signal className="h-4 w-4" />
                          <span>Accuracy: {Math.round(position.accuracy)}m</span>
                        </div>

                        {position.speed && (
                          <div className="flex items-center gap-2 text-sm">
                            <Battery className="h-4 w-4" />
                            <span>Speed: {Math.round(position.speed * 3.6)} km/h</span>
                          </div>
                        )}
                      </>
                    )}

                    {error && (
                      <div className="text-sm text-destructive">
                        Error: {typeof error === 'string' ? error : error}
                      </div>
                    )}
                  </div>
                )}

                {!isTracking && (
                  <p className="text-sm text-muted-foreground">
                    Click "Start Tracking" to begin sending location updates from this device.
                  </p>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <Button
          data-testid="button-view-dashboard"
          variant="outline"
          className="w-full"
          onClick={() => window.location.href = "/dashboard"}
        >
          View Dashboard
        </Button>
      </div>
    </div>
  );
}

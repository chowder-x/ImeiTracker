import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Navigation, ZoomIn, ZoomOut, Layers } from "lucide-react";
import type { Device } from "./DeviceCard";

interface DeviceMapProps {
  devices: Device[];
  selectedDeviceId?: string;
  onDeviceSelect?: (deviceId: string) => void;
}

export function DeviceMap({ devices, selectedDeviceId, onDeviceSelect }: DeviceMapProps) {
  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);

  const getPosition = (device: Device): [number, number] | null => {
    if (!device.location || device.location.lat == null || device.location.lng == null) {
      return null;
    }
    const lat = device.location.lat;
    const lng = device.location.lng;
    const x = ((lng + 180) / 360) * 100;
    const y = ((90 - lat) / 180) * 100;
    return [x, y];
  };

  return (
    <Card className="relative h-full overflow-hidden bg-muted/30" data-testid="map-container">
      <div className="absolute inset-0 bg-gradient-to-br from-muted/50 to-muted/20">
        <svg
          width="100%"
          height="100%"
          className="absolute inset-0"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="hsl(var(--border))"
                strokeWidth="0.5"
                opacity="0.3"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {devices.filter(d => d.location).map((device) => {
          const position = getPosition(device);
          if (!position) return null;
          const isSelected = device.id === selectedDeviceId;

          return (
            <div
              key={device.id}
              className="absolute transition-all duration-300 cursor-pointer"
              style={{
                left: `${position[0]}%`,
                top: `${position[1]}%`,
                transform: "translate(-50%, -100%)",
              }}
              onClick={() => onDeviceSelect?.(device.id)}
              data-testid={`marker-${device.id}`}
            >
              <div className="relative">
                {isSelected && (
                  <div className="absolute w-8 h-8 bg-primary/20 rounded-full animate-ping -left-4 -top-4" />
                )}
                <MapPin
                  className={`w-8 h-8 drop-shadow-lg transition-colors ${
                    isSelected
                      ? "text-primary fill-primary"
                      : device.status === "online"
                        ? "text-green-600 dark:text-green-400 fill-green-600 dark:fill-green-400"
                        : "text-muted-foreground fill-muted-foreground"
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
        <Button
          size="icon"
          variant="secondary"
          className="shadow-md"
          data-testid="button-zoom-in"
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          className="shadow-md"
          data-testid="button-zoom-out"
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          className="shadow-md"
          data-testid="button-layers"
        >
          <Layers className="w-4 h-4" />
        </Button>
      </div>

      <div className="absolute bottom-4 right-4 z-10">
        <Button
          size="icon"
          variant="default"
          className="shadow-md w-12 h-12"
          data-testid="button-center-map"
        >
          <Navigation className="w-5 h-5" />
        </Button>
      </div>

      {selectedDevice && selectedDevice.location && (
        <Card className="absolute bottom-4 left-4 right-4 md:left-4 md:right-auto md:w-80 p-4 shadow-lg z-10 backdrop-blur-sm bg-card/95" data-testid="info-selected-device">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold mb-1" data-testid="text-selected-device-name">
                {selectedDevice.name}
              </h3>
              <p className="text-sm text-muted-foreground font-mono">
                {selectedDevice.location.lat.toFixed(6)},{" "}
                {selectedDevice.location.lng.toFixed(6)}
              </p>
              {selectedDevice.location.address && (
                <p className="text-sm text-muted-foreground mt-1" data-testid="text-selected-device-address">
                  {selectedDevice.location.address}
                </p>
              )}
            </div>
          </div>
        </Card>
      )}
    </Card>
  );
}
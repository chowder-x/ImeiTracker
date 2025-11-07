import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Smartphone,
  Tablet,
  Laptop,
  MapPin,
  Battery,
  Wifi,
  WifiOff,
  MoreVertical,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface Device {
  id: string;
  name: string;
  type: "phone" | "tablet" | "laptop";
  status: "online" | "offline";
  battery: number;
  lastSeen: string;
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
}

interface DeviceCardProps {
  device: Device;
  isSelected?: boolean;
  onClick?: () => void;
  onLocate?: () => void;
  onPlaySound?: () => void;
  onDelete?: () => void;
}

const DeviceIcon = ({ type }: { type: Device["type"] }) => {
  switch (type) {
    case "phone":
      return <Smartphone className="w-5 h-5" data-testid="icon-device-phone" />;
    case "tablet":
      return <Tablet className="w-5 h-5" data-testid="icon-device-tablet" />;
    case "laptop":
      return <Laptop className="w-5 h-5" data-testid="icon-device-laptop" />;
  }
};

export function DeviceCard({
  device,
  isSelected,
  onClick,
  onLocate,
  onPlaySound,
  onDelete,
}: DeviceCardProps) {
  const getBatteryColor = (level: number) => {
    if (level > 50) return "text-green-600 dark:text-green-400";
    if (level > 20) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  return (
    <Card
      className={`p-4 hover-elevate active-elevate-2 cursor-pointer transition-all ${
        isSelected ? "ring-2 ring-primary" : ""
      }`}
      onClick={onClick}
      data-testid={`card-device-${device.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="text-muted-foreground mt-0.5">
            <DeviceIcon type={device.type} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3
                className="font-semibold text-sm truncate"
                data-testid={`text-device-name-${device.id}`}
              >
                {device.name}
              </h3>
              <Badge
                variant={device.status === "online" ? "default" : "secondary"}
                className="text-xs"
                data-testid={`badge-status-${device.id}`}
              >
                {device.status === "online" ? (
                  <Wifi className="w-3 h-3 mr-1" />
                ) : (
                  <WifiOff className="w-3 h-3 mr-1" />
                )}
                {device.status}
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
              <Battery className={`w-3 h-3 ${getBatteryColor(device.battery)}`} />
              <span data-testid={`text-battery-${device.id}`}>{device.battery}%</span>
              <span className="text-muted-foreground/50">•</span>
              <span data-testid={`text-lastseen-${device.id}`}>
                {new Date(device.lastSeen).toLocaleTimeString()}
              </span>
            </div>
            {device.location && (
              <div className="flex items-start gap-2 text-xs text-muted-foreground">
                <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                <span className="line-clamp-2" data-testid={`text-location-${device.id}`}>
                  {device.location.address || "Location address unavailable"}
                </span>
              </div>
            )}
            {!device.location && (
              <div className="flex items-start gap-2 text-xs text-muted-foreground">
                <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                <span className="line-clamp-2" data-testid={`text-location-${device.id}`}>
                  No location data available
                </span>
              </div>
            )}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 flex-shrink-0"
              data-testid={`button-menu-${device.id}`}
            >
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => {
              e.stopPropagation();
              onLocate?.();
            }} data-testid={`button-locate-${device.id}`}>
              <MapPin className="w-4 h-4 mr-2" />
              Locate on Map
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => {
              e.stopPropagation();
              onPlaySound?.();
            }} data-testid={`button-sound-${device.id}`}>
              Play Sound
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.();
              }}
              className="text-destructive"
              data-testid={`button-delete-${device.id}`}
            >
              Remove Device
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  );
}
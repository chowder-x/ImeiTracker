import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, MapPin, X, AlertTriangle, Info } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export interface Alert {
  id: string;
  type: "geofence_enter" | "geofence_exit" | "device_offline" | "low_battery" | "info";
  deviceName: string;
  message: string;
  timestamp: string;
  read: boolean;
}

interface AlertsPanelProps {
  alerts: Alert[];
  onDismiss?: (id: string) => void;
  onDismissAll?: () => void;
  onMarkRead?: (id: string) => void;
}

const getAlertIcon = (type: Alert["type"]) => {
  switch (type) {
    case "geofence_enter":
    case "geofence_exit":
      return <MapPin className="w-4 h-4" />;
    case "device_offline":
    case "low_battery":
      return <AlertTriangle className="w-4 h-4" />;
    default:
      return <Info className="w-4 h-4" />;
  }
};

const getAlertVariant = (type: Alert["type"]) => {
  switch (type) {
    case "device_offline":
    case "low_battery":
      return "destructive" as const;
    case "geofence_exit":
      return "secondary" as const;
    default:
      return "default" as const;
  }
};

export function AlertsPanel({
  alerts,
  onDismiss,
  onDismissAll,
  onMarkRead,
}: AlertsPanelProps) {
  const unreadCount = alerts.filter((a) => !a.read).length;

  return (
    <Card className="p-4 h-full flex flex-col" data-testid="card-alerts">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">Alerts</h2>
          {unreadCount > 0 && (
            <Badge variant="destructive" className="text-xs">
              {unreadCount}
            </Badge>
          )}
        </div>
        {alerts.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onDismissAll}
            data-testid="button-dismiss-all"
          >
            Clear All
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1 -mx-4 px-4">
        {alerts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No alerts</p>
          </div>
        ) : (
          <div className="space-y-2">
            {alerts.map((alert) => (
              <Card
                key={alert.id}
                className={`p-3 ${!alert.read ? "border-l-4 border-l-primary" : ""}`}
                onClick={() => onMarkRead?.(alert.id)}
                data-testid={`card-alert-${alert.id}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 ${!alert.read ? "text-primary" : "text-muted-foreground"}`}>
                    {getAlertIcon(alert.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <Badge variant={getAlertVariant(alert.type)} className="text-xs">
                        {alert.deviceName}
                      </Badge>
                      <span className="text-xs text-muted-foreground flex-shrink-0" data-testid={`text-time-${alert.id}`}>
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm" data-testid={`text-message-${alert.id}`}>
                      {alert.message}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 flex-shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDismiss?.(alert.id);
                    }}
                    data-testid={`button-dismiss-${alert.id}`}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>
    </Card>
  );
}

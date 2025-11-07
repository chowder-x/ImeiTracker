import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, MapPin, Copy, Check } from "lucide-react";
import { useState } from "react";

export interface LocationHistoryEntry {
  id: string;
  timestamp: string;
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
  accuracy: number;
}

interface LocationHistoryProps {
  entries: LocationHistoryEntry[];
  onViewLocation?: (entry: LocationHistoryEntry) => void;
}

export function LocationHistory({ entries, onViewLocation }: LocationHistoryProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyCoordinates = (entry: LocationHistoryEntry) => {
    const coords = `${entry.location.lat.toFixed(6)}, ${entry.location.lng.toFixed(6)}`;
    navigator.clipboard.writeText(coords);
    setCopiedId(entry.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Card className="p-4 h-full flex flex-col" data-testid="card-location-history">
      <h2 className="text-lg font-semibold mb-4">Location History</h2>

      <div className="flex-1 overflow-y-auto space-y-3 min-h-0">
        {entries.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No location history available
          </div>
        ) : (
          entries.map((entry, index) => (
            <Card
              key={entry.id}
              className="p-3 hover-elevate cursor-pointer"
              onClick={() => onViewLocation?.(entry)}
              data-testid={`card-history-${entry.id}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  {index < entries.length - 1 && (
                    <div className="w-0.5 h-12 bg-border" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-sm font-medium" data-testid={`text-timestamp-${entry.id}`}>
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      ±{entry.accuracy}m
                    </Badge>
                  </div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-start gap-1.5 text-xs text-muted-foreground flex-1 min-w-0">
                      <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                      <span className="font-mono break-all" data-testid={`text-coords-${entry.id}`}>
                        {entry.location.lat.toFixed(6)}, {entry.location.lng.toFixed(6)}
                      </span>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-6 flex-shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        copyCoordinates(entry);
                      }}
                      data-testid={`button-copy-${entry.id}`}
                    >
                      {copiedId === entry.id ? (
                        <Check className="w-3 h-3 text-green-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </Button>
                  </div>
                  {entry.location.address && (
                    <p className="text-sm text-muted-foreground" data-testid={`text-address-${entry.id}`}>
                      {entry.location.address}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </Card>
  );
}

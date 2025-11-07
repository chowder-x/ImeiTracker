import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, MapPin, Trash2, Edit } from "lucide-react";
import { useState } from "react";

export interface Geofence {
  id: string;
  name: string;
  deviceId: string;
  radius: number;
  center: {
    lat: number;
    lng: number;
  };
  alerts: {
    enter: boolean;
    exit: boolean;
  };
}

interface GeofenceManagerProps {
  geofences: Geofence[];
  onCreateGeofence?: () => void;
  onEditGeofence?: (id: string) => void;
  onDeleteGeofence?: (id: string) => void;
}

export function GeofenceManager({
  geofences,
  onCreateGeofence,
  onEditGeofence,
  onDeleteGeofence,
}: GeofenceManagerProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredGeofences = geofences.filter((gf) =>
    gf.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Card className="p-4 h-full flex flex-col" data-testid="card-geofence-manager">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Geofences</h2>
        <Button
          size="sm"
          onClick={onCreateGeofence}
          data-testid="button-create-geofence"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create
        </Button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search geofences..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
          data-testid="input-search-geofence"
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
        {filteredGeofences.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {searchQuery ? "No geofences match your search" : "No geofences created yet"}
          </div>
        ) : (
          filteredGeofences.map((geofence) => (
            <Card
              key={geofence.id}
              className="p-3 hover-elevate"
              data-testid={`card-geofence-${geofence.id}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 flex-1 min-w-0">
                  <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm mb-1 truncate" data-testid={`text-geofence-name-${geofence.id}`}>
                      {geofence.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                      <span>Radius: {geofence.radius}m</span>
                    </div>
                    <div className="flex gap-1">
                      {geofence.alerts.enter && (
                        <Badge variant="secondary" className="text-xs">
                          Enter Alert
                        </Badge>
                      )}
                      {geofence.alerts.exit && (
                        <Badge variant="secondary" className="text-xs">
                          Exit Alert
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    onClick={() => onEditGeofence?.(geofence.id)}
                    data-testid={`button-edit-${geofence.id}`}
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-destructive"
                    onClick={() => onDeleteGeofence?.(geofence.id)}
                    data-testid={`button-delete-${geofence.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </Card>
  );
}

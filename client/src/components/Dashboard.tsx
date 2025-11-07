import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DeviceCard, type Device } from "./DeviceCard";
import { DeviceMap } from "./DeviceMap";
import { GeofenceManager, type Geofence } from "./GeofenceManager";
import { LocationHistory, type LocationHistoryEntry } from "./LocationHistory";
import { AlertsPanel, type Alert } from "./AlertsPanel";
import {
  Search,
  Plus,
  Bell,
  User,
  LogOut,
  Moon,
  Sun,
  Menu,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface DashboardProps {
  devices: Device[];
  geofences: Geofence[];
  locationHistory: LocationHistoryEntry[];
  alerts: Alert[];
  onLogout?: () => void;
  onAddDevice?: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export function Dashboard({
  devices,
  geofences,
  locationHistory,
  alerts,
  onLogout,
  onAddDevice,
  isDarkMode,
  onToggleDarkMode,
}: DashboardProps) {
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | undefined>(
    devices[0]?.id
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const filteredDevices = devices.filter((device) =>
    device.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const unreadAlerts = alerts.filter((a) => !a.read).length;

  return (
    <div className="min-h-screen flex flex-col" data-testid="dashboard">
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 h-16">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <h1 className="text-xl font-bold" data-testid="text-app-title">
              Find My Device
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              data-testid="button-notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadAlerts > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
              )}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleDarkMode}
              data-testid="button-theme-toggle"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-user-menu">
                  <User className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem data-testid="button-profile">
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onLogout} data-testid="button-logout">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        <aside
          className={`${
            isMobileMenuOpen ? "block" : "hidden"
          } md:block w-full md:w-80 border-r bg-card overflow-y-auto p-4 space-y-4`}
        >
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search devices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-devices"
              />
            </div>
            <Button size="icon" onClick={onAddDevice} data-testid="button-add-device">
              <Plus className="w-5 h-5" />
            </Button>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-muted-foreground px-2">
              My Devices ({filteredDevices.length})
            </h2>
            {filteredDevices.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                {searchQuery ? "No devices match your search" : "No devices registered"}
              </div>
            ) : (
              filteredDevices.map((device) => (
                <DeviceCard
                  key={device.id}
                  device={device}
                  isSelected={device.id === selectedDeviceId}
                  onClick={() => setSelectedDeviceId(device.id)}
                  onLocate={() => {
                    setSelectedDeviceId(device.id);
                    setIsMobileMenuOpen(false);
                  }}
                  onPlaySound={() => console.log("Play sound:", device.id)}
                  onDelete={() => console.log("Delete device:", device.id)}
                />
              ))
            )}
          </div>
        </aside>

        <main className="flex-1 overflow-hidden">
          <Tabs defaultValue="map" className="h-full flex flex-col">
            <TabsList className="m-4 mb-0">
              <TabsTrigger value="map" data-testid="tab-map">
                Map
              </TabsTrigger>
              <TabsTrigger value="geofences" data-testid="tab-geofences">
                Geofences
              </TabsTrigger>
              <TabsTrigger value="history" data-testid="tab-history">
                History
              </TabsTrigger>
              <TabsTrigger value="alerts" data-testid="tab-alerts">
                Alerts
                {unreadAlerts > 0 && (
                  <span className="ml-2 px-1.5 py-0.5 text-xs bg-destructive text-destructive-foreground rounded-full">
                    {unreadAlerts}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="map" className="flex-1 m-4 mt-4">
              <DeviceMap
                devices={devices}
                selectedDeviceId={selectedDeviceId}
                onDeviceSelect={setSelectedDeviceId}
              />
            </TabsContent>

            <TabsContent value="geofences" className="flex-1 m-4 mt-4">
              <GeofenceManager
                geofences={geofences}
                onCreateGeofence={() => console.log("Create geofence")}
                onEditGeofence={(id) => console.log("Edit geofence:", id)}
                onDeleteGeofence={(id) => console.log("Delete geofence:", id)}
              />
            </TabsContent>

            <TabsContent value="history" className="flex-1 m-4 mt-4">
              <LocationHistory
                entries={locationHistory}
                onViewLocation={(entry) => console.log("View location:", entry)}
              />
            </TabsContent>

            <TabsContent value="alerts" className="flex-1 m-4 mt-4">
              <AlertsPanel
                alerts={alerts}
                onDismiss={(id) => console.log("Dismiss:", id)}
                onDismissAll={() => console.log("Dismiss all")}
                onMarkRead={(id) => console.log("Mark read:", id)}
              />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}

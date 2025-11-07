import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DeviceCard, type Device } from "./DeviceCard";
import { DeviceMap } from "./DeviceMap";
import { DeviceRegistration } from "./DeviceRegistration";
import { GeofenceManager, type Geofence } from "./GeofenceManager";
import { LocationHistory, type LocationHistoryEntry } from "./LocationHistory";
import { AlertsPanel, type Alert } from "./AlertsPanel";
import {
  Search,
  Bell,
  User,
  LogOut,
  Moon,
  Sun,
  Menu,
  X,
  Plus,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useDevices } from "@/hooks/useDevices";
import { useAlerts } from "@/hooks/useAlerts";
import { useLocationHistory } from "@/hooks/useLocationHistory";
import { useGeofences } from "@/hooks/useGeofences";
import { useToast } from "@/hooks/use-toast";

interface DashboardProps {
  devices: Device[];
  geofences: Geofence[];
  locationHistory: LocationHistoryEntry[];
  alerts: Alert[];
  selectedDeviceId?: string;
  onDeviceSelect?: (deviceId: string) => void;
  onLogout?: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export function Dashboard({
  devices,
  geofences,
  locationHistory,
  alerts,
  selectedDeviceId,
  onDeviceSelect,
  onLogout,
  isDarkMode,
  onToggleDarkMode,
}: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(false);
  const [isGeofenceDialogOpen, setIsGeofenceDialogOpen] = useState(false);
  const [geofenceName, setGeofenceName] = useState("");
  const [geofenceRadius, setGeofenceRadius] = useState(500);
  const [geofenceDeviceId, setGeofenceDeviceId] = useState("");
  const [alertOnEnter, setAlertOnEnter] = useState(true);
  const [alertOnExit, setAlertOnExit] = useState(true);

  const { devices, isLoading: devicesLoading, deleteDevice } = useDevices();
  const { geofences, deleteGeofence, createGeofence } = useGeofences();
  const { alerts, markAlertAsRead, deleteAlert } = useAlerts();
  const { locations } = useLocationHistory(selectedDeviceId);
  const { toast } = useToast();


  const filteredDevices = devices.filter((device) =>
    device.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const unreadAlerts = alerts.filter((a) => !a.read).length;

  const handleRegisterDevice = async (data: { name: string; type: string; imei: string }) => {
    await createDevice.mutateAsync(data);
    setIsRegistrationOpen(false);
  };

  const handleDeleteDevice = (id: string) => {
    deleteDevice.mutate(id);
  };

  const handleDeleteGeofence = (id: string) => {
    deleteGeofence.mutate(id);
  };

  const handleOpenGeofenceDialog = () => {
    setIsGeofenceDialogOpen(true);
    // Pre-select the first device if available
    if (devices.length > 0 && !geofenceDeviceId) {
      setGeofenceDeviceId(devices[0].id);
    }
  };

  const handleCreateGeofence = () => {
    if (!geofenceName || !geofenceDeviceId) return;

    const device = devices.find(d => d.id === geofenceDeviceId);
    if (!device?.location) {
      toast({
        title: "Error",
        description: "Selected device has no location data",
        variant: "destructive",
      });
      return;
    }

    createGeofence.mutate({
      deviceId: geofenceDeviceId,
      name: geofenceName,
      centerLat: device.location.lat,
      centerLng: device.location.lng,
      radius: geofenceRadius,
      alertOnEnter,
      alertOnExit,
    }, {
      onSuccess: () => {
        setIsGeofenceDialogOpen(false);
        setGeofenceName("");
        setGeofenceRadius(500);
        setAlertOnEnter(true);
        setAlertOnExit(true);
      },
    });
  };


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
            <Button
              size="icon"
              className="flex-shrink-0"
              onClick={() => setIsRegistrationOpen(true)}
              data-testid="button-add-device"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
            {filteredDevices.length === 0 ? (
              <p className="text-center text-muted-foreground text-sm py-8">
                No devices found
              </p>
            ) : (
              filteredDevices.map((device) => (
                <DeviceCard
                  key={device.id}
                  device={device}
                  isSelected={device.id === selectedDeviceId}
                  onClick={() => onDeviceSelect?.(device.id)}
                  onLocate={() => {
                    onDeviceSelect?.(device.id);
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
                onDeviceSelect={onDeviceSelect}
              />
            </TabsContent>

            <TabsContent value="geofences" className="flex-1 m-4 mt-4">
              <GeofenceManager
                geofences={geofences}
                onCreateGeofence={handleOpenGeofenceDialog}
                onDeleteGeofence={handleDeleteGeofence}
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

      <Dialog open={isRegistrationOpen} onOpenChange={setIsRegistrationOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Register New Device</DialogTitle>
          </DialogHeader>
          <DeviceRegistration
            onRegister={handleRegisterDevice}
            isLoading={createDevice.isPending}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isGeofenceDialogOpen} onOpenChange={setIsGeofenceDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Geofence</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Geofence Name</label>
              <Input
                value={geofenceName}
                onChange={(e) => setGeofenceName(e.target.value)}
                placeholder="e.g., Home, Office"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Device</label>
              <select
                value={geofenceDeviceId}
                onChange={(e) => setGeofenceDeviceId(e.target.value)}
                className="w-full mt-1 px-3 py-2 border rounded-md bg-background"
              >
                {devices.map((device) => (
                  <option key={device.id} value={device.id}>
                    {device.name} ({device.location ? 'Has location' : 'No location'})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Radius (meters)</label>
              <Input
                type="number"
                value={geofenceRadius}
                onChange={(e) => setGeofenceRadius(Number(e.target.value))}
                min={50}
                max={10000}
                className="mt-1"
              />
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={alertOnEnter}
                  onChange={(e) => setAlertOnEnter(e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm">Alert on enter</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={alertOnExit}
                  onChange={(e) => setAlertOnExit(e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm">Alert on exit</span>
              </label>
            </div>
            <Button
              onClick={handleCreateGeofence}
              disabled={!geofenceName || !geofenceDeviceId || createGeofence.isPending}
              className="w-full"
            >
              {createGeofence.isPending ? "Creating..." : "Create Geofence"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
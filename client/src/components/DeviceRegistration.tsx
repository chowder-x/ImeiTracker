import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Smartphone, Tablet, Laptop, Loader2 } from "lucide-react";
import { useState } from "react";

interface DeviceRegistrationProps {
  onRegister?: (data: {
    name: string;
    type: "phone" | "tablet" | "laptop";
    imei: string;
  }) => void;
  isLoading?: boolean;
}

export function DeviceRegistration({ onRegister, isLoading }: DeviceRegistrationProps) {
  const [deviceName, setDeviceName] = useState("");
  const [deviceType, setDeviceType] = useState<"phone" | "tablet" | "laptop">("phone");
  const [imei, setImei] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRegister?.({ name: deviceName, type: deviceType, imei });
  };

  const isValid = deviceName.trim().length > 0 && imei.trim().length === 15;

  return (
    <Card className="p-6 max-w-md mx-auto" data-testid="card-device-registration">
      <div className="text-center mb-6">
        <div className="inline-flex p-3 rounded-full bg-primary/10 mb-4">
          <Smartphone className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Register Your Device</h2>
        <p className="text-sm text-muted-foreground">
          Add a device to start tracking its location
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="device-name">Device Name</Label>
          <Input
            id="device-name"
            placeholder="e.g., My iPhone"
            value={deviceName}
            onChange={(e) => setDeviceName(e.target.value)}
            disabled={isLoading}
            data-testid="input-device-name"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="device-type">Device Type</Label>
          <Select
            value={deviceType}
            onValueChange={(value) => setDeviceType(value as typeof deviceType)}
            disabled={isLoading}
          >
            <SelectTrigger id="device-type" data-testid="select-device-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="phone">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4" />
                  Phone
                </div>
              </SelectItem>
              <SelectItem value="tablet">
                <div className="flex items-center gap-2">
                  <Tablet className="w-4 h-4" />
                  Tablet
                </div>
              </SelectItem>
              <SelectItem value="laptop">
                <div className="flex items-center gap-2">
                  <Laptop className="w-4 h-4" />
                  Laptop
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="imei">IMEI Number (15 digits)</Label>
          <Input
            id="imei"
            placeholder="358588086241120"
            value={imei}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, "");
              if (value.length <= 15) {
                setImei(value);
              }
            }}
            maxLength={15}
            className="font-mono"
            disabled={isLoading}
            data-testid="input-imei"
          />
          <p className="text-xs text-muted-foreground">
            Dial *#06# on your device to find the IMEI number
          </p>
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={!isValid || isLoading}
          data-testid="button-register"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Registering...
            </>
          ) : (
            "Register Device"
          )}
        </Button>
      </form>
    </Card>
  );
}

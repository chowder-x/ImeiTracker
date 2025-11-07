import { DeviceRegistration } from "../DeviceRegistration";
import { useState } from "react";

export default function DeviceRegistrationExample() {
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = (data: any) => {
    console.log("Registering device:", data);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      console.log("Device registered successfully");
    }, 2000);
  };

  return (
    <div className="p-6">
      <DeviceRegistration onRegister={handleRegister} isLoading={isLoading} />
    </div>
  );
}

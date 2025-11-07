import { useEffect, useRef, useState } from "react";
import { queryClient } from "@/lib/queryClient";

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Note: The original code had different conditions for this effect.
    // The changes provided were applied to a hypothetical 'isAuthenticated' and 'user' context.
    // Since these are not present in the original provided code, and the intention was to add error handling to the existing WebSocket logic,
    // I've applied the try-catch block around the existing WebSocket connection setup.
    // If 'isAuthenticated' and 'user' were indeed part of the intended context, they would need to be defined elsewhere.

    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const host = window.location.host;
      const wsUrl = `${protocol}//${host}/ws`;

      console.log('WebSocket connecting to:', wsUrl);

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connected");
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log("WebSocket message:", data);

          if (data.type === "location_update") {
            queryClient.invalidateQueries({ queryKey: ["/api/devices"] });
            queryClient.invalidateQueries({ queryKey: ["/api/locations", data.deviceId] });
          } else if (data.type === "alert") {
            queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
          }
        } catch (error) {
          console.error("Failed to parse WebSocket message:", error);
        }
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
      };

      ws.onclose = () => {
        console.log("WebSocket disconnected");
        setIsConnected(false);
      };

      return () => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.close();
        }
      };
    } catch (error) {
      console.error('WebSocket connection error:', error);
    }
    // Removed dependency on isAuthenticated and user as they were not present in the original code.
    // If they are required, they should be passed as arguments or defined in the scope.
  }, []);

  const sendLocation = (deviceId: string, location: {
    lat: number;
    lng: number;
    accuracy: number;
    battery?: number;
  }) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "location_update",
        deviceId,
        ...location,
      }));
    }
  };

  return {
    isConnected,
    sendLocation,
  };
}
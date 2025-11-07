import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertDeviceSchema, 
  insertLocationSchema, 
  insertGeofenceSchema,
  type InsertDevice,
  type InsertLocation,
  type InsertGeofence,
} from "@shared/schema";
import { z } from "zod";

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

export async function registerRoutes(app: Express): Promise<Server> {
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userData = await storage.getUser(userId);
      if (!userData) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json(userData);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Device routes
  app.post("/api/devices", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Validate IMEI is 15 digits
      const imeiSchema = z.string().regex(/^\d{15}$/, "IMEI must be exactly 15 digits");
      
      // Validate device type
      const deviceTypeSchema = z.enum(["phone", "tablet", "laptop"], {
        errorMap: () => ({ message: "Device type must be phone, tablet, or laptop" })
      });

      // Validate the request body
      const validatedData = insertDeviceSchema
        .extend({
          imei: imeiSchema,
          type: deviceTypeSchema,
        })
        .parse({ ...req.body, userId });

      const device = await storage.createDevice(validatedData as InsertDevice);
      res.status(201).json(device);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error creating device:", error);
      res.status(500).json({ message: "Failed to create device" });
    }
  });

  app.get("/api/devices", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const devices = await storage.getDevicesByUserId(userId);
      res.json(devices);
    } catch (error) {
      console.error("Error fetching devices:", error);
      res.status(500).json({ message: "Failed to fetch devices" });
    }
  });

  app.delete("/api/devices/:id", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const device = await storage.getDeviceById(id);

      if (!device) {
        return res.status(404).json({ message: "Device not found" });
      }

      if (device.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      await storage.deleteDevice(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting device:", error);
      res.status(500).json({ message: "Failed to delete device" });
    }
  });

  // Location routes
  app.post("/api/locations", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validatedData = insertLocationSchema.parse(req.body);

      // Verify device ownership
      const device = await storage.getDeviceById(validatedData.deviceId);
      if (!device) {
        return res.status(404).json({ message: "Device not found" });
      }

      if (device.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const location = await storage.createLocation(validatedData as InsertLocation);
      
      // Update device status
      await storage.updateDeviceStatus(validatedData.deviceId, "online");

      res.status(201).json(location);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error creating location:", error);
      res.status(500).json({ message: "Failed to create location" });
    }
  });

  app.get("/api/locations/:deviceId", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { deviceId } = req.params;
      const device = await storage.getDeviceById(deviceId);

      if (!device) {
        return res.status(404).json({ message: "Device not found" });
      }

      if (device.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const locations = await storage.getLocationsByDeviceId(deviceId, limit);
      res.json(locations);
    } catch (error) {
      console.error("Error fetching locations:", error);
      res.status(500).json({ message: "Failed to fetch locations" });
    }
  });

  // Geofence routes
  app.post("/api/geofences", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validatedData = insertGeofenceSchema.parse(req.body);

      // Verify device ownership
      const device = await storage.getDeviceById(validatedData.deviceId);
      if (!device) {
        return res.status(404).json({ message: "Device not found" });
      }

      if (device.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const geofence = await storage.createGeofence(validatedData as InsertGeofence);
      res.status(201).json(geofence);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error creating geofence:", error);
      res.status(500).json({ message: "Failed to create geofence" });
    }
  });

  app.get("/api/geofences", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const geofences = await storage.getGeofencesByUserId(userId);
      res.json(geofences);
    } catch (error) {
      console.error("Error fetching geofences:", error);
      res.status(500).json({ message: "Failed to fetch geofences" });
    }
  });

  app.delete("/api/geofences/:id", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const geofences = await storage.getGeofencesByUserId(userId);
      const geofence = geofences.find(g => g.id === id);

      if (!geofence) {
        return res.status(404).json({ message: "Geofence not found" });
      }

      await storage.deleteGeofence(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting geofence:", error);
      res.status(500).json({ message: "Failed to delete geofence" });
    }
  });

  // Alert routes
  app.get("/api/alerts", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const alerts = await storage.getAlertsByUserId(userId);
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching alerts:", error);
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });

  app.patch("/api/alerts/:id/read", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const alerts = await storage.getAlertsByUserId(userId);
      const alert = alerts.find(a => a.id === id);

      if (!alert) {
        return res.status(404).json({ message: "Alert not found" });
      }

      await storage.markAlertAsRead(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error marking alert as read:", error);
      res.status(500).json({ message: "Failed to mark alert as read" });
    }
  });

  app.delete("/api/alerts/:id", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const alerts = await storage.getAlertsByUserId(userId);
      const alert = alerts.find(a => a.id === id);

      if (!alert) {
        return res.status(404).json({ message: "Alert not found" });
      }

      await storage.deleteAlert(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting alert:", error);
      res.status(500).json({ message: "Failed to delete alert" });
    }
  });

  const httpServer = createServer(app);

  // Setup WebSocket server for real-time location updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on("connection", (ws) => {
    console.log("WebSocket client connected");

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());

        if (message.type === "location_update") {
          const { deviceId, lat, lng, accuracy, address } = message;

          // Validate location data
          const locationData = insertLocationSchema.parse({
            deviceId,
            lat,
            lng,
            accuracy,
            address,
          });

          // Save location to database
          const location = await storage.createLocation(locationData as InsertLocation);

          // Update device status
          await storage.updateDeviceStatus(deviceId, "online", message.battery);

          // Check geofences
          const geofences = await storage.getGeofencesByDeviceId(deviceId);
          
          for (const geofence of geofences) {
            const distance = calculateDistance(
              lat,
              lng,
              geofence.centerLat,
              geofence.centerLng
            );

            const isInside = distance <= geofence.radius;

            // Check if we should create an alert
            // For simplicity, we'll create alerts on enter/exit
            // In production, you'd track previous state to avoid duplicate alerts
            if (isInside && geofence.alertOnEnter) {
              await storage.createAlert({
                deviceId,
                type: "geofence_enter",
                message: `Device entered geofence: ${geofence.name}`,
                read: false,
              });
            } else if (!isInside && geofence.alertOnExit) {
              // This would need state tracking to work properly
              // For now, we'll skip exit alerts to avoid false positives
            }
          }

          // Broadcast location update to all connected clients
          wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(JSON.stringify({
                type: "location_update",
                deviceId,
                location,
              }));
            }
          });
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
        ws.send(JSON.stringify({
          type: "error",
          message: "Invalid message format",
        }));
      }
    });

    ws.on("close", () => {
      console.log("WebSocket client disconnected");
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });

  return httpServer;
}

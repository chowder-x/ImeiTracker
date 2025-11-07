import { db } from "./db";
import {
  users,
  devices,
  locations,
  geofences,
  alerts,
  type User,
  type UpsertUser,
  type Device,
  type InsertDevice,
  type Location,
  type InsertLocation,
  type Geofence,
  type InsertGeofence,
  type Alert,
  type InsertAlert,
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Devices
  getDeviceById(id: string): Promise<Device | undefined>;
  getDevicesByUserId(userId: string): Promise<Device[]>;
  createDevice(device: InsertDevice): Promise<Device>;
  updateDeviceStatus(id: string, status: string, battery?: number): Promise<void>;
  deleteDevice(id: string): Promise<void>;

  // Locations
  getLocationsByDeviceId(deviceId: string, limit?: number): Promise<Location[]>;
  createLocation(location: InsertLocation): Promise<Location>;
  getLatestLocation(deviceId: string): Promise<Location | undefined>;

  // Geofences
  getGeofencesByDeviceId(deviceId: string): Promise<Geofence[]>;
  getGeofencesByUserId(userId: string): Promise<Geofence[]>;
  createGeofence(geofence: InsertGeofence): Promise<Geofence>;
  deleteGeofence(id: string): Promise<void>;

  // Alerts
  getAlertsByUserId(userId: string): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  markAlertAsRead(id: string): Promise<void>;
  deleteAlert(id: string): Promise<void>;
}

export class DbStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const result = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  }

  // Devices
  async getDeviceById(id: string): Promise<Device | undefined> {
    const result = await db.select().from(devices).where(eq(devices.id, id)).limit(1);
    return result[0];
  }

  async getDevicesByUserId(userId: string): Promise<Device[]> {
    return await db.select().from(devices).where(eq(devices.userId, userId));
  }

  async createDevice(device: InsertDevice): Promise<Device> {
    const result = await db.insert(devices).values(device).returning();
    return result[0];
  }

  async updateDeviceStatus(id: string, status: string, battery?: number): Promise<void> {
    const updateData: any = { status, lastSeen: new Date() };
    if (battery !== undefined) {
      updateData.battery = battery;
    }
    await db.update(devices).set(updateData).where(eq(devices.id, id));
  }

  async deleteDevice(id: string): Promise<void> {
    await db.delete(devices).where(eq(devices.id, id));
  }

  // Locations
  async getLocationsByDeviceId(deviceId: string, limit: number = 50): Promise<Location[]> {
    return await db
      .select()
      .from(locations)
      .where(eq(locations.deviceId, deviceId))
      .orderBy(desc(locations.timestamp))
      .limit(limit);
  }

  async createLocation(location: InsertLocation): Promise<Location> {
    const result = await db.insert(locations).values(location).returning();
    return result[0];
  }

  async getLatestLocation(deviceId: string): Promise<Location | undefined> {
    const result = await db
      .select()
      .from(locations)
      .where(eq(locations.deviceId, deviceId))
      .orderBy(desc(locations.timestamp))
      .limit(1);
    return result[0];
  }

  // Geofences
  async getGeofencesByDeviceId(deviceId: string): Promise<Geofence[]> {
    return await db.select().from(geofences).where(eq(geofences.deviceId, deviceId));
  }

  async getGeofencesByUserId(userId: string): Promise<Geofence[]> {
    const userDevices = await this.getDevicesByUserId(userId);
    const deviceIds = userDevices.map((d) => d.id);

    if (deviceIds.length === 0) return [];

    const allGeofences: Geofence[] = [];
    for (const deviceId of deviceIds) {
      const deviceGeofences = await this.getGeofencesByDeviceId(deviceId);
      allGeofences.push(...deviceGeofences);
    }
    return allGeofences;
  }

  async createGeofence(geofence: InsertGeofence): Promise<Geofence> {
    const result = await db.insert(geofences).values(geofence).returning();
    return result[0];
  }

  async deleteGeofence(id: string): Promise<void> {
    await db.delete(geofences).where(eq(geofences.id, id));
  }

  // Alerts
  async getAlertsByUserId(userId: string): Promise<Alert[]> {
    const userDevices = await this.getDevicesByUserId(userId);
    const deviceIds = userDevices.map((d) => d.id);

    if (deviceIds.length === 0) return [];

    const allAlerts: Alert[] = [];
    for (const deviceId of deviceIds) {
      const deviceAlerts = await db
        .select()
        .from(alerts)
        .where(eq(alerts.deviceId, deviceId))
        .orderBy(desc(alerts.timestamp));
      allAlerts.push(...deviceAlerts);
    }
    return allAlerts.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  async createAlert(alert: InsertAlert): Promise<Alert> {
    const result = await db.insert(alerts).values(alert).returning();
    return result[0];
  }

  async markAlertAsRead(id: string): Promise<void> {
    await db.update(alerts).set({ read: true }).where(eq(alerts.id, id));
  }

  async deleteAlert(id: string): Promise<void> {
    await db.delete(alerts).where(eq(alerts.id, id));
  }
}

export const storage = new DbStorage();

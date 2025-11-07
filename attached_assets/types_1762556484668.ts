export enum TrackingStatus {
  IDLE = 'IDLE',
  TRACKING = 'TRACKING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface NetworkInfo {
  status: 'connected' | 'offline';
  carrier: string;
  lastSeen: string;
}

export interface CellTower {
  id: string;
  lat: number;
  lng: number;
  signal_dbm: number;
}

export interface Triangulation {
  success: boolean;
  coordinates: Coordinates;
  accuracy: number;
  towers: CellTower[];
}

export interface GPS {
  success: boolean;
  coordinates: Coordinates;
  accuracy: number;
  altitude: number;
  satelliteCount: number;
}

export interface LocationPoint {
    coordinates: Coordinates;
    timestamp: string;
}

export interface TrackingData {
  networkInfo: NetworkInfo;
  triangulation: Triangulation;
  gps: GPS;
  finalCoordinates: Coordinates;
  path: LocationPoint[];
}

export interface Geofence {
  id: string;
  name: string;
  path: Coordinates[];
}

export interface GeofenceEvent {
  id: string;
  geofenceId: string;
  geofenceName: string;
  type: 'enter' | 'exit';
  timestamp: string;
}
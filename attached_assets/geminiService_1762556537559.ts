import { GoogleGenAI, Type } from "@google/genai";
import type { TrackingData } from "../types";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        networkInfo: {
            type: Type.OBJECT,
            properties: {
                status: { type: Type.STRING, enum: ['connected', 'offline'] },
                carrier: { type: Type.STRING },
                lastSeen: { type: Type.STRING, description: 'ISO 8601 timestamp, only if offline' }
            },
            required: ['status', 'carrier']
        },
        triangulation: {
            type: Type.OBJECT,
            properties: {
                success: { type: Type.BOOLEAN },
                coordinates: {
                    type: Type.OBJECT,
                    properties: {
                        lat: { type: Type.NUMBER, description: 'Latitude with 4 decimal places' },
                        lng: { type: Type.NUMBER, description: 'Longitude with 4 decimal places' }
                    },
                    required: ['lat', 'lng']
                },
                accuracy: { type: Type.NUMBER, description: 'Accuracy in meters, e.g., 850' },
                towers: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            lat: { type: Type.NUMBER },
                            lng: { type: Type.NUMBER },
                            signal_dbm: { type: Type.NUMBER, description: 'Signal strength in dBm' }
                        },
                        required: ['id', 'lat', 'lng', 'signal_dbm']
                    }
                }
            },
            required: ['success', 'coordinates', 'accuracy', 'towers']
        },
        gps: {
            type: Type.OBJECT,
            properties: {
                success: { type: Type.BOOLEAN },
                coordinates: {
                    type: Type.OBJECT,
                    properties: {
                        lat: { type: Type.NUMBER, description: 'Latitude with 6-7 decimal places' },
                        lng: { type: Type.NUMBER, description: 'Longitude with 6-7 decimal places' }
                    },
                    required: ['lat', 'lng']
                },
                accuracy: { type: Type.NUMBER, description: 'Accuracy in meters, e.g., 15' },
                altitude: { type: Type.NUMBER, description: 'Altitude in meters' },
                satelliteCount: { type: Type.INTEGER, description: 'Number of connected satellites' }
            },
            required: ['success', 'coordinates', 'accuracy', 'altitude', 'satelliteCount']
        },
        path: {
            type: Type.ARRAY,
            description: "An array of 10-15 location points representing movement over a 5-minute period. Timestamps must be sequential and in ISO 8601 format.",
            items: {
                type: Type.OBJECT,
                properties: {
                    coordinates: {
                         type: Type.OBJECT,
                         properties: {
                            lat: { type: Type.NUMBER },
                            lng: { type: Type.NUMBER }
                         },
                         required: ['lat', 'lng']
                    },
                    timestamp: { type: Type.STRING }
                },
                required: ['coordinates', 'timestamp']
            }
        }
    },
    required: ['networkInfo', 'triangulation', 'gps', 'path']
};


export const generateTrackingData = async (imei: string): Promise<Omit<TrackingData, 'finalCoordinates'>> => {
  try {
    const prompt = `You are a mobile device location simulation API. Given an IMEI number, generate a realistic but fictional tracking sequence. Respond ONLY with a single JSON object matching the provided schema.

Generate plausible data for the IMEI: ${imei}. The location should be within a major city, like San Francisco or New York. If network status is 'offline', set triangulation and gps success to false and the path should be an empty array. The path should contain 10-15 points simulating movement over a 5 minute period, with sequential ISO 8601 timestamps. The last point in the path should correspond to the 'gps.coordinates' if GPS was successful.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: responseSchema,
        },
    });

    const text = response.text.trim();
    const data = JSON.parse(text);

    // Basic validation of the parsed structure
    if (!data.networkInfo || !data.triangulation || !data.gps || !data.path) {
        throw new Error("AI response is missing required fields.");
    }
    if (data.networkInfo.status === 'connected' && data.path.length < 2) {
        throw new Error("AI response provided an empty or insufficient path for a connected device.");
    }

    return data;
  } catch (error) {
    console.error("Error generating tracking data from Gemini:", error);
    throw new Error("Failed to get a valid simulation from AI. The service might be temporarily unavailable.");
  }
};

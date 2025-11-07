import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ImeiInputForm } from './components/ImeiInputForm';
import { StatusDisplay } from './components/StatusDisplay';
import { ResultPanel } from './components/ResultPanel';
import { ResultMap } from './components/ResultMap';
import { GeofencePanel } from './components/GeofencePanel';
import { PlaybackPanel } from './components/PlaybackPanel';
import { generateTrackingData } from './services/geminiService';
import type { TrackingData, Geofence, GeofenceEvent, Coordinates, LocationPoint } from './types';
import { TrackingStatus } from './types';
import { GithubIcon, AlertIcon, HistoryIcon } from './components/icons';

const luhnCheck = (val: string): boolean => {
  let sum = 0;
  for (let i = 0; i < val.length; i++) {
    let cardNum = parseInt(val[i], 10);
    if ((val.length - i) % 2 === 0) {
      cardNum = cardNum * 2;
      if (cardNum > 9) {
        cardNum = cardNum - 9;
      }
    }
    sum += cardNum;
  }
  return sum % 10 === 0;
};

const validateImei = (imei: string): boolean => {
  if (!/^\d{15}$/.test(imei)) {
    return false;
  }
  return luhnCheck(imei);
};

const isPointInPolygon = (point: Coordinates, polygon: Coordinates[]): boolean => {
    let isInside = false;
    const n = polygon.length;
    if (n < 3) return false;

    let j = n - 1;
    for (let i = 0; i < n; i++) {
        const pi = polygon[i];
        const pj = polygon[j];

        const intersect =
            pi.lat > point.lat !== pj.lat > point.lat &&
            point.lng < ((pj.lng - pi.lng) * (point.lat - pi.lat)) / (pj.lat - pi.lat) + pi.lng;

        if (intersect) {
            isInside = !isInside;
        }
        j = i;
    }
    return isInside;
};


const App: React.FC = () => {
  const [imei, setImei] = useState<string>('');
  const [trackingStatus, setTrackingStatus] = useState<TrackingStatus>(TrackingStatus.IDLE);
  const [statusLogs, setStatusLogs] = useState<string[]>([]);
  const [locationData, setLocationData] = useState<TrackingData | null>(null);
  const [locationHistory, setLocationHistory] = useState<LocationPoint[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [geofenceEvents, setGeofenceEvents] = useState<GeofenceEvent[]>([]);
  const [isCreatingGeofence, setIsCreatingGeofence] = useState(false);
  const [newGeofenceVertices, setNewGeofenceVertices] = useState<Coordinates[]>([]);
  const [activeTab, setActiveTab] = useState<'console' | 'geofence' | 'playback'>('console');

  // Playback state
  const [playbackState, setPlaybackState] = useState({ isPlaying: false, progress: 0 });
  const [playbackPosition, setPlaybackPosition] = useState<Coordinates | null>(null);
  const animationFrameId = useRef<number>();

  const deviceInsideGeofence = useRef<Map<string, boolean>>(new Map());
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [statusLogs]);

  useEffect(() => {
    const currentPosition = activeTab === 'playback' ? playbackPosition : locationData?.finalCoordinates;

    if (currentPosition && trackingStatus === TrackingStatus.SUCCESS) {
        geofences.forEach(gf => {
            const isInside = isPointInPolygon(currentPosition, gf.path);
            const wasInside = deviceInsideGeofence.current.get(gf.id);

            if (isInside && !wasInside) {
                setGeofenceEvents(prev => [...prev, {
                    id: crypto.randomUUID(),
                    geofenceId: gf.id,
                    geofenceName: gf.name,
                    type: 'enter',
                    timestamp: new Date().toISOString()
                }]);
                deviceInsideGeofence.current.set(gf.id, true);
            } else if (!isInside && wasInside) {
                setGeofenceEvents(prev => [...prev, {
                    id: crypto.randomUUID(),
                    geofenceId: gf.id,
                    geofenceName: gf.name,
                    type: 'exit',
                    timestamp: new Date().toISOString()
                }]);
                deviceInsideGeofence.current.set(gf.id, false);
            } else if (wasInside === undefined) {
                 deviceInsideGeofence.current.set(gf.id, isInside);
            }
        });
    }
  }, [locationData, geofences, trackingStatus, activeTab, playbackPosition]);

  const resetState = () => {
    setTrackingStatus(TrackingStatus.TRACKING);
    setStatusLogs([]);
    setLocationData(null);
    setLocationHistory([]);
    setError(null);
    setPlaybackState({ isPlaying: false, progress: 0 });
    setPlaybackPosition(null);
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
    }
  };
  
  const handleTrackDevice = useCallback(async () => {
    if (!validateImei(imei)) {
      setError("Invalid IMEI format. It must be a valid 15-digit number.");
      return;
    }
    resetState();

    const addLog = (message: string) => {
      setStatusLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
    };
    
    const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

    try {
      addLog("Authenticating user...");
      await delay(1000);
      addLog(`Verifying IMEI: ${imei}...`);
      await delay(1500);

      addLog("Querying network operator databases...");
      const data = await generateTrackingData(imei);
      await delay(2000);
      
      if (data.networkInfo.status === 'offline') {
        addLog(`Device is offline. Last seen: ${new Date(data.networkInfo.lastSeen).toLocaleString()}`);
        addLog("Tracking failed.");
        setTrackingStatus(TrackingStatus.ERROR);
        setError("Device is not connected to any network.");
        return;
      }
      addLog(`Device detected on ${data.networkInfo.carrier} network.`);
      await delay(1000);

      addLog("Requesting cell tower data...");
      await delay(1500);
      if (data.triangulation.success) {
        addLog("Performing cellular triangulation...");
        await delay(2000);
        addLog(`Triangulation successful. Estimated accuracy: ${data.triangulation.accuracy}m.`);
      } else {
        addLog("Cellular triangulation failed. Cannot establish a rough location.");
        setTrackingStatus(TrackingStatus.ERROR);
        setError("Failed to triangulate device location.");
        return;
      }
      await delay(1000);

      addLog("Attempting to acquire GPS signal...");
      await delay(2500);
      if (data.gps.success) {
        addLog(`GPS lock acquired. Satellites: ${data.gps.satelliteCount}. Accuracy: ${data.gps.accuracy}m.`);
        await delay(500);
        addLog("Fusing location data... Prioritizing high-precision GPS signal.");
      } else {
        addLog("GPS signal unavailable. Using triangulation data as final location.");
      }
      await delay(1000);

      const finalCoordinates = data.path[data.path.length - 1].coordinates;
      const trackingDataPayload = { ...data, finalCoordinates };
      
      setLocationData(trackingDataPayload);
      setLocationHistory(data.path);
      setPlaybackPosition(data.path[0].coordinates);
      
      addLog("Live tracking initiated. Historical path available in Playback tab.");
      setTrackingStatus(TrackingStatus.SUCCESS);

    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred during tracking.";
      addLog(`Error: ${errorMessage}`);
      setError(errorMessage);
      setTrackingStatus(TrackingStatus.ERROR);
    }
  }, [imei]);

  const interpolatePosition = (progress: number): Coordinates | null => {
    if (locationHistory.length < 2) return locationHistory[0]?.coordinates ?? null;

    const totalDuration = new Date(locationHistory[locationHistory.length - 1].timestamp).getTime() - new Date(locationHistory[0].timestamp).getTime();
    const elapsedTime = totalDuration * (progress / 100);
    const targetTime = new Date(locationHistory[0].timestamp).getTime() + elapsedTime;

    for (let i = 0; i < locationHistory.length - 1; i++) {
        const p1 = locationHistory[i];
        const p2 = locationHistory[i + 1];
        const t1 = new Date(p1.timestamp).getTime();
        const t2 = new Date(p2.timestamp).getTime();

        if (targetTime >= t1 && targetTime <= t2) {
            const segmentDuration = t2 - t1;
            const timeIntoSegment = targetTime - t1;
            const factor = segmentDuration === 0 ? 0 : timeIntoSegment / segmentDuration;

            const lat = p1.coordinates.lat + (p2.coordinates.lat - p1.coordinates.lat) * factor;
            const lng = p1.coordinates.lng + (p2.coordinates.lng - p1.coordinates.lng) * factor;

            return { lat, lng };
        }
    }
    return locationHistory[locationHistory.length - 1].coordinates;
};

useEffect(() => {
    if (playbackState.isPlaying && locationHistory.length > 0) {
        let startTime: number | null = null;
        const animate = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const elapsed = timestamp - startTime;
            const duration = 10000; // 10 seconds for full playback
            const newProgress = Math.min((playbackState.progress + (elapsed / duration) * 100), 100);
            
            const newPosition = interpolatePosition(newProgress);
            setPlaybackPosition(newPosition);

            if (newProgress >= 100) {
                setPlaybackState({ isPlaying: false, progress: 100 });
            } else {
                animationFrameId.current = requestAnimationFrame(animate);
            }
        };
        animationFrameId.current = requestAnimationFrame(animate);
    }
    return () => {
        if (animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
        }
    };
}, [playbackState.isPlaying, locationHistory]);


const handleScrub = (newProgress: number) => {
    setPlaybackState(prev => ({ ...prev, isPlaying: false, progress: newProgress }));
    const newPosition = interpolatePosition(newProgress);
    setPlaybackPosition(newPosition);
};

const handlePlayPause = () => {
    if (playbackState.progress >= 100) {
        setPlaybackState({ isPlaying: true, progress: 0 });
    } else {
        setPlaybackState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
    }
};

  const handleMapClick = (coords: Coordinates) => {
    if (isCreatingGeofence) {
      setNewGeofenceVertices(prev => [...prev, coords]);
    }
  };

  const handleSaveGeofence = (name: string) => {
    if (name && newGeofenceVertices.length >= 3) {
      setGeofences(prev => [...prev, {
        id: crypto.randomUUID(),
        name,
        path: newGeofenceVertices
      }]);
      setIsCreatingGeofence(false);
      setNewGeofenceVertices([]);
    }
  };

  const handleCancelCreateGeofence = () => {
    setIsCreatingGeofence(false);
    setNewGeofenceVertices([]);
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-mono p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-cyan-400 tracking-wider">IMEI Tracker Pro</h1>
            <p className="text-sm text-gray-400">Advanced Location Simulation via AI</p>
          </div>
          <a href="https://github.com/google/generative-ai-docs/tree/main/site/en/gemini-api/docs/get-started/tutorial?app=react" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-cyan-400 transition-colors">
            <GithubIcon className="w-8 h-8"/>
          </a>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="flex flex-col gap-6">
            <ImeiInputForm
              imei={imei}
              setImei={setImei}
              onTrack={handleTrackDevice}
              isLoading={trackingStatus === TrackingStatus.TRACKING}
              error={error}
            />
            <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg flex-grow flex flex-col h-96">
                <div className="flex border-b border-gray-700">
                    <button
                        onClick={() => setActiveTab('console')}
                        className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'console' ? 'bg-gray-700 text-cyan-400' : 'text-gray-400 hover:bg-gray-700/50'}`}
                    >
                        Tracking Console
                    </button>
                    <button
                        onClick={() => setActiveTab('geofence')}
                        className={`px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'geofence' ? 'bg-gray-700 text-cyan-400' : 'text-gray-400 hover:bg-gray-700/50'}`}
                    >
                        <AlertIcon className="w-4 h-4" />
                        Geofence
                    </button>
                    <button
                        onClick={() => setActiveTab('playback')}
                        className={`px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'playback' ? 'bg-gray-700 text-cyan-400' : 'text-gray-400 hover:bg-gray-700/50'}`}
                        disabled={locationHistory.length === 0}
                    >
                        <HistoryIcon className="w-4 h-4" />
                        Playback
                    </button>
                </div>
                <div className="p-4 flex-grow overflow-hidden">
                  {activeTab === 'console' && <StatusDisplay logs={statusLogs} />}
                  {activeTab === 'geofence' && (
                    <GeofencePanel 
                      geofences={geofences}
                      events={geofenceEvents}
                      isCreating={isCreatingGeofence}
                      onStartCreate={() => { setIsCreatingGeofence(true); setNewGeofenceVertices([]); }}
                      onCancelCreate={handleCancelCreateGeofence}
                      onSave={handleSaveGeofence}
                      newGeofenceVertices={newGeofenceVertices}
                    />
                  )}
                  {activeTab === 'playback' && (
                    <PlaybackPanel
                      isPlaying={playbackState.isPlaying}
                      progress={playbackState.progress}
                      onPlayPause={handlePlayPause}
                      onScrub={handleScrub}
                      startTime={locationHistory[0]?.timestamp}
                      endTime={locationHistory[locationHistory.length - 1]?.timestamp}
                      />
                  )}
                </div>
            </div>
          </div>
          
          <div className="flex flex-col gap-6">
            {trackingStatus === TrackingStatus.IDLE && (
              <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 h-full flex flex-col justify-center items-center text-center">
                  <h3 className="text-lg font-semibold text-gray-300">Awaiting IMEI Input</h3>
                  <p className="text-gray-500 mt-2">Enter a 15-digit IMEI number and press "Track Device" to begin the simulation.</p>
              </div>
            )}
            {(trackingStatus === TrackingStatus.TRACKING || trackingStatus === TrackingStatus.SUCCESS || trackingStatus === TrackingStatus.ERROR) && (
              <>
                <ResultMap 
                  coordinates={locationData?.finalCoordinates ?? null} 
                  status={trackingStatus}
                  geofences={geofences}
                  onMapClick={handleMapClick}
                  isCreatingGeofence={isCreatingGeofence}
                  newGeofenceVertices={newGeofenceVertices}
                  isPlaybackMode={activeTab === 'playback'}
                  path={locationHistory}
                  playbackPosition={playbackPosition}
                />
                {locationData && trackingStatus === TrackingStatus.SUCCESS && activeTab !== 'playback' && <ResultPanel data={locationData} />}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
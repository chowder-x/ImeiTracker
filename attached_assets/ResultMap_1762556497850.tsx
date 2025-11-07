import React from 'react';
import type { Coordinates, Geofence, LocationPoint } from '../types';
import { TrackingStatus } from '../types';

interface ResultMapProps {
  coordinates: Coordinates | null;
  status: TrackingStatus;
  geofences: Geofence[];
  onMapClick?: (coords: Coordinates) => void;
  isCreatingGeofence: boolean;
  newGeofenceVertices: Coordinates[];
  isPlaybackMode: boolean;
  path: LocationPoint[];
  playbackPosition: Coordinates | null;
}

const MapGrid = () => (
    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className="absolute inset-0">
        <defs>
            <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(0, 180, 200, 0.1)" strokeWidth="1"/>
            </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
    </svg>
);

const getPosition = (coords: Coordinates | null) => {
    if (!coords) return { x: 50, y: 50 };
    // This is a simple mock and doesn't represent real geo-projection.
    const x = ((coords.lng + 180) % 360) / 3.6; 
    const y = ((-coords.lat + 90) % 180) / 1.8;
    return { x: x % 100, y: y % 100 };
};

const getPointsString = (path: Coordinates[]) => {
    return path.map(p => {
        const { x, y } = getPosition(p);
        return `${x} ${y}`;
    }).join(' ');
};

export const ResultMap: React.FC<ResultMapProps> = ({ 
    coordinates, status, geofences, onMapClick, isCreatingGeofence, newGeofenceVertices,
    isPlaybackMode, path, playbackPosition
}) => {
  const { x, y } = getPosition(coordinates);
  const playbackMarkerPos = getPosition(playbackPosition);
  const polylinePoints = isPlaybackMode ? getPointsString(path.map(p => p.coordinates)) : '';

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onMapClick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const percentX = (clickX / rect.width);
    const percentY = (clickY / rect.height);
    
    // Reverse the projection to get approximate coordinates
    const lng = (percentX * 360) - 180;
    const lat = -((percentY * 180) - 90);

    onMapClick({ lat, lng });
  };

  const renderLiveMarker = () => (
    <div
        className="absolute transition-all duration-1000 ease-out"
        style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
    >
        <div className="relative w-8 h-8 flex items-center justify-center">
            <div className="absolute w-full h-full bg-cyan-400 rounded-full animate-ping opacity-75"></div>
            <div className="relative w-4 h-4 bg-cyan-400 border-2 border-white rounded-full"></div>
        </div>
    </div>
  );
  
   const renderPlaybackMarker = () => (
    <div
      className="absolute transition-transform duration-100"
      style={{
        left: `${playbackMarkerPos.x}%`,
        top: `${playbackMarkerPos.y}%`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      <div className="relative w-3 h-3 bg-yellow-400 border-2 border-white rounded-full"></div>
    </div>
  );

  const renderContent = () => {
    if (isPlaybackMode) {
        return status === TrackingStatus.SUCCESS ? renderPlaybackMarker() : null;
    }

    switch (status) {
      case TrackingStatus.TRACKING:
        return (
          <div className="text-center">
            <div className="relative w-16 h-16 mx-auto">
                <div className="w-full h-full rounded-full absolute border-4 border-cyan-500 border-t-transparent animate-spin"></div>
                <div className="w-full h-full rounded-full absolute border-4 border-cyan-200/50 animate-ping"></div>
            </div>
            <p className="mt-4 text-gray-300">Scanning for device...</p>
          </div>
        );
      case TrackingStatus.ERROR:
         return <p className="text-red-400">Location could not be determined.</p>;
      case TrackingStatus.SUCCESS:
        return renderLiveMarker();
      default:
        return null;
    }
  };

  return (
    <div 
        className={`bg-gray-800 border border-gray-700 rounded-lg shadow-lg aspect-square lg:aspect-auto lg:h-80 flex items-center justify-center relative overflow-hidden ${isCreatingGeofence ? 'cursor-crosshair' : ''}`}
        onClick={handleMapClick}
    >
        <div className="absolute inset-0 bg-gray-900 opacity-80"></div>
        <MapGrid />
        
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 z-5">
            {geofences.map(gf => (
                <polygon
                    key={gf.id}
                    points={getPointsString(gf.path)}
                    fill="rgba(0, 220, 255, 0.1)"
                    stroke="rgba(0, 220, 255, 0.7)"
                    strokeWidth="0.5"
                />
            ))}

            {isCreatingGeofence && newGeofenceVertices.length > 0 && (
                <>
                    <polyline
                        points={getPointsString(newGeofenceVertices)}
                        fill="none"
                        stroke="rgba(0, 220, 255, 0.9)"
                        strokeWidth="0.5"
                    />
                    {newGeofenceVertices.map((vertex, index) => {
                        const pos = getPosition(vertex);
                        const isLastVertex = index === newGeofenceVertices.length - 1;
                        return (
                            <circle
                                key={index}
                                cx={pos.x}
                                cy={pos.y}
                                r={isLastVertex ? "2" : "1.2"}
                                fill={isLastVertex ? "rgba(255, 255, 0, 1)" : "rgba(0, 220, 255, 0.9)"}
                                stroke="white"
                                strokeWidth="0.5"
                            />
                        );
                    })}
                </>
            )}

             {isPlaybackMode && (
                <polyline
                    points={polylinePoints}
                    fill="none"
                    stroke="rgba(255, 255, 0, 0.6)"
                    strokeWidth="0.8"
                    strokeDasharray="2 2"
                />
            )}
        </svg>

        <div className="z-10">{renderContent()}</div>
    </div>
  );
};
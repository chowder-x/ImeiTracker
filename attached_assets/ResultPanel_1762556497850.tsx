import React from 'react';
import type { TrackingData } from '../types';
import { GpsIcon, TowerIcon, SignalIcon, CarrierIcon, AltitudeIcon } from './icons';

interface ResultPanelProps {
  data: TrackingData;
}

const InfoCard: React.FC<{ icon: React.ReactNode; label: string; value: string | number; unit?: string }> = ({ icon, label, value, unit }) => (
    <div className="bg-gray-800 p-3 rounded-lg flex items-center">
        <div className="text-cyan-400 mr-3">{icon}</div>
        <div>
            <p className="text-xs text-gray-400">{label}</p>
            <p className="text-md font-semibold text-gray-100">
                {value} <span className="text-xs text-gray-400">{unit}</span>
            </p>
        </div>
    </div>
);


export const ResultPanel: React.FC<ResultPanelProps> = ({ data }) => {
  const { finalCoordinates, gps, triangulation, networkInfo } = data;
  const usingGps = gps.success;

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 shadow-lg">
      <h2 className="text-lg font-bold text-gray-200 mb-4 border-b border-gray-700 pb-2">Tracking Results</h2>
      <div className="mb-4">
        <p className="text-sm text-gray-400">Final Coordinates</p>
        <p className="text-2xl font-bold text-cyan-400">{finalCoordinates.lat.toFixed(6)}, {finalCoordinates.lng.toFixed(6)}</p>
        <p className="text-xs text-gray-500 mt-1">Source: {usingGps ? 'GPS (High Precision)' : 'Cellular Triangulation (Estimate)'}</p>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {usingGps ? (
             <InfoCard icon={<GpsIcon />} label="GPS Accuracy" value={gps.accuracy} unit="m" />
        ) : (
            <InfoCard icon={<TowerIcon />} label="Triangulation Accuracy" value={triangulation.accuracy} unit="m" />
        )}
        <InfoCard icon={<CarrierIcon />} label="Carrier" value={networkInfo.carrier} />
        {usingGps && <InfoCard icon={<AltitudeIcon />} label="Altitude" value={gps.altitude} unit="m" />}
         <InfoCard icon={<SignalIcon />} label="Cell Signal" value={triangulation.towers[0].signal_dbm} unit="dBm" />
         {usingGps && <InfoCard icon={<GpsIcon />} label="Satellites" value={gps.satelliteCount} />}

      </div>
    </div>
  );
};

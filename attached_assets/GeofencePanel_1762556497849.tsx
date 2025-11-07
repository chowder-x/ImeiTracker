import React, { useState, useEffect, useRef } from 'react';
import type { Geofence, GeofenceEvent, Coordinates } from '../types';
import { SearchIcon } from './icons';

interface GeofencePanelProps {
    geofences: Geofence[];
    events: GeofenceEvent[];
    isCreating: boolean;
    onStartCreate: () => void;
    onCancelCreate: () => void;
    onSave: (name: string) => void;
    newGeofenceVertices: Coordinates[];
}

export const GeofencePanel: React.FC<GeofencePanelProps> = ({ geofences, events, isCreating, onStartCreate, onCancelCreate, onSave, newGeofenceVertices }) => {
    const [name, setName] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const eventsEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isCreating) {
            setName('');
        }
    }, [isCreating]);

    useEffect(() => {
        eventsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [events]);

    const handleSave = () => {
        if (name && newGeofenceVertices.length >= 3) {
            onSave(name);
        }
    };
    
    const renderCreateForm = () => (
        <div className="bg-gray-700/50 rounded-lg p-3">
            <p className="text-sm text-gray-300 mb-2 text-center">
                Click on the map to define geofence corners.
            </p>
            <div className="bg-black/30 text-center rounded-md p-2 my-3">
                <p className="font-bold text-xl text-cyan-400">{newGeofenceVertices.length}</p>
                <p className="text-xs text-gray-400">
                    {newGeofenceVertices.length === 1 ? 'vertex' : 'vertices'} added (min. 3)
                </p>
            </div>
            <div className="space-y-3">
                <div>
                    <label className="block text-xs font-medium text-gray-400">Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Downtown Area"
                        className="mt-1 w-full bg-gray-900 border border-gray-600 rounded-md px-2 py-1 text-sm text-gray-200 focus:ring-1 focus:ring-cyan-500"
                    />
                </div>
                <div className="flex gap-2">
                    <button onClick={handleSave} disabled={!name || newGeofenceVertices.length < 3} className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold py-1 px-2 rounded-md transition-colors disabled:bg-gray-600 disabled:text-gray-400">
                        Save Shape
                    </button>
                    <button onClick={onCancelCreate} className="flex-1 bg-gray-600 hover:bg-gray-500 text-white text-sm font-bold py-1 px-2 rounded-md transition-colors">
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
    
    const filteredGeofences = geofences.filter(gf => 
        gf.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="h-full flex flex-col gap-4 text-sm">
             {!isCreating ? (
                <button onClick={onStartCreate} className="w-full bg-cyan-700 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded-md transition-colors">
                    + Create New Geofence
                </button>
            ) : renderCreateForm()}

            <div className="flex-grow flex flex-col gap-4 min-h-0">
                <div className="flex flex-col">
                    <h3 className="font-bold text-gray-300 mb-2 border-b border-gray-700 pb-1">My Geofences ({geofences.length})</h3>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <SearchIcon className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Filter by name..."
                            className="w-full bg-gray-900 border border-gray-600 rounded-md pl-9 pr-3 py-1.5 text-sm text-gray-200 focus:ring-1 focus:ring-cyan-500 placeholder-gray-500"
                        />
                    </div>
                    <div className="overflow-y-auto max-h-28 bg-black rounded p-2 mt-2">
                        {geofences.length === 0 ? (
                            <p className="text-gray-500 italic text-center py-2">No geofences created yet.</p>
                        ) : filteredGeofences.length === 0 ? (
                            <p className="text-gray-500 italic text-center py-2">No geofences match your search.</p>
                        ) : (
                            filteredGeofences.map(gf => (
                                <div key={gf.id} className="flex justify-between items-center text-gray-300 py-1 px-1">
                                    <span>{gf.name}</span>
                                    <span className="text-xs text-gray-400 bg-gray-700 px-2 py-0.5 rounded-full">Polygon ({gf.path.length} vertices)</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="flex-grow flex flex-col min-h-0">
                    <h3 className="font-bold text-gray-300 mb-2 border-b border-gray-700 pb-1">Geofence Alerts</h3>
                    <div className="overflow-y-auto flex-grow bg-black rounded-b-lg p-2">
                        {events.length === 0 ? (
                            <p className="text-gray-500 italic text-center mt-4">No events recorded.</p>
                        ) : (
                            events.slice().reverse().map(event => (
                                <p key={event.id} className="whitespace-pre-wrap">
                                    <span className="text-gray-500 mr-1">{new Date(event.timestamp).toLocaleTimeString()}</span>
                                    <span className={event.type === 'enter' ? 'text-green-400' : 'text-yellow-400'}>{event.type.toUpperCase()}</span>
                                    <span className="text-gray-300"> "{event.geofenceName}"</span>
                                </p>
                            ))
                        )}
                        <div ref={eventsEndRef} />
                    </div>
                </div>
            </div>
        </div>
    );
};
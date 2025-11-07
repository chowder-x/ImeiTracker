import React from 'react';
import { PlayIcon, PauseIcon } from './icons';

interface PlaybackPanelProps {
    isPlaying: boolean;
    progress: number;
    onPlayPause: () => void;
    onScrub: (progress: number) => void;
    startTime: string | undefined;
    endTime: string | undefined;
}

const formatTime = (isoString: string | undefined) => {
    if (!isoString) return '--:--:--';
    return new Date(isoString).toLocaleTimeString();
};

export const PlaybackPanel: React.FC<PlaybackPanelProps> = ({ isPlaying, progress, onPlayPause, onScrub, startTime, endTime }) => {
    const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onScrub(Number(e.target.value));
    };

    return (
        <div className="h-full flex flex-col justify-center gap-6 text-sm">
            <h3 className="text-lg font-bold text-center text-gray-300">Playback Control</h3>
            
            <div className="flex items-center gap-4">
                <button 
                    onClick={onPlayPause}
                    className="p-2 bg-gray-700 rounded-full text-cyan-400 hover:bg-gray-600 transition-colors"
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                    {isPlaying ? <PauseIcon className="w-8 h-8" /> : <PlayIcon className="w-8 h-8" />}
                </button>
                <div className="flex-grow">
                     <div className="flex justify-between text-xs text-gray-400 mb-1">
                        <span>{formatTime(startTime)}</span>
                        <span>{formatTime(endTime)}</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        step="0.1"
                        value={progress}
                        onChange={handleSliderChange}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                    />
                </div>
            </div>
            <p className="text-center text-gray-500">
                Use the slider to scrub through the device's recorded path.
            </p>
        </div>
    );
};

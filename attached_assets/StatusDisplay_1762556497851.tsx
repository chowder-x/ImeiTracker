import React, { useRef, useEffect } from 'react';

interface StatusDisplayProps {
  logs: string[];
}

export const StatusDisplay: React.FC<StatusDisplayProps> = ({ logs }) => {
  const endOfLogsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfLogsRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-black rounded-b-lg h-full flex flex-col">
      <div className="overflow-y-auto flex-grow text-sm p-2">
        {logs.map((log, index) => (
          <p key={index} className="text-green-400 whitespace-pre-wrap">
            <span className="text-gray-500 mr-2">&gt;</span>{log}
          </p>
        ))}
        <div ref={endOfLogsRef} />
      </div>
    </div>
  );
};

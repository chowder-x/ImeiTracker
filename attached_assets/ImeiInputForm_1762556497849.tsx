import React from 'react';

interface ImeiInputFormProps {
  imei: string;
  setImei: (imei: string) => void;
  onTrack: () => void;
  isLoading: boolean;
  error: string | null;
}

export const ImeiInputForm: React.FC<ImeiInputFormProps> = ({ imei, setImei, onTrack, isLoading, error }) => {
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, ''); // Allow only digits
    if (value.length <= 15) {
      setImei(value);
    }
  };
  
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isLoading) {
      onTrack();
    }
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 shadow-lg">
      <h2 className="text-lg font-bold text-gray-200 mb-4">Device Identification</h2>
      <div className="flex flex-col gap-4">
        <div>
          <label htmlFor="imei" className="block text-sm font-medium text-gray-400 mb-2">
            Enter IMEI Number (15 Digits)
          </label>
          <input
            type="text"
            id="imei"
            name="imei"
            value={imei}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            placeholder="e.g., 358588086241120"
            className="w-full bg-gray-900 border border-gray-600 rounded-md px-4 py-2 text-gray-200 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors placeholder-gray-500"
            disabled={isLoading}
          />
           {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
        </div>
        <button
          onClick={onTrack}
          disabled={isLoading || imei.length !== 15}
          className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded-md transition-all duration-200 ease-in-out disabled:bg-gray-600 disabled:cursor-not-allowed disabled:text-gray-400 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Tracking...
            </>
          ) : (
            'Track Device'
          )}
        </button>
      </div>
    </div>
  );
};

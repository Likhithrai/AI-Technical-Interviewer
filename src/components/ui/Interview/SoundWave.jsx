import React from 'react';

/**
 * SoundWave - Micro-animated audio wave equalizer bars
 */
export const SoundWave = ({ isRecording = false }) => {
  if (!isRecording) return null;

  return (
    <div className="flex items-center gap-1">
      <span className="w-1 h-3 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
      <span className="w-1 h-4 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
      <span className="w-1 h-2 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      <span className="w-1 h-4 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '450ms' }} />
    </div>
  );
};

export default SoundWave;

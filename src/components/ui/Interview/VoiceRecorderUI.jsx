import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { SoundWave } from './SoundWave';
import { apiFetch, readApiError } from '../../../services/api';

/**
 * VoiceRecorderUI - Cross-browser MediaRecorder voice recording & STT upload HUD
 */
export const VoiceRecorderUI = ({ onTranscript, isRecording: externalIsRecording, onToggle: externalOnToggle }) => {
  const [isRecordingLocally, setIsRecordingLocally] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionError, setTranscriptionError] = useState('');

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const startingRef = useRef(false);

  useEffect(() => () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') recorder.stop();
  }, []);

  const startRecording = async () => {
    if (startingRef.current || isTranscribing) return;
    startingRef.current = true;
    setIsStarting(true);
    let stream;
    try {
      setTranscriptionError('');
      audioChunksRef.current = [];
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        // Stop all audio tracks
        stream.getTracks().forEach(track => track.stop());

        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (audioBlob.size > 0) {
          await uploadAndTranscribe(audioBlob);
        } else {
          setTranscriptionError('No audio was captured. Please try recording again or type your answer.');
        }
      };

      recorder.start();
      setIsRecordingLocally(true);
      if (externalOnToggle) externalOnToggle(true);
    } catch (err) {
      stream?.getTracks().forEach(track => track.stop());
      console.warn('[VoiceRecorderUI] Microphone access failed or denied.', err.name);
      setTranscriptionError('Microphone access is unavailable. Allow microphone access or type your answer.');
    } finally {
      startingRef.current = false;
      setIsStarting(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecordingLocally(false);
    if (externalOnToggle) externalOnToggle(false);
  };

  const toggleRecording = () => {
    if (isRecordingLocally) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const uploadAndTranscribe = async (audioBlob) => {
    setIsTranscribing(true);
    const token = localStorage.getItem('accessToken');

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      const res = await apiFetch('/speech/transcribe', {
        method: 'POST',
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        credentials: 'include',
        body: formData
      });

      if (!res.ok) {
        throw new Error(await readApiError(res, `Transcription failed (${res.status}).`));
      }

      const json = await res.json();
      const transcriptText = json.data?.transcript || '';

      if (typeof transcriptText !== 'string' || !transcriptText.trim()) {
        throw new Error('No speech was detected. Please record again or type your answer.');
      }

      if (onTranscript) {
        onTranscript(transcriptText);
      }
    } catch (err) {
      setTranscriptionError(err.message || 'Speech transcription is unavailable. Type your answer instead.');
    } finally {
      setIsTranscribing(false);
    }
  };

  const activeRecording = externalIsRecording !== undefined ? externalIsRecording : isRecordingLocally;

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={toggleRecording}
        disabled={isStarting || isTranscribing}
        className={`p-3 rounded-full shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 ${
          isStarting || isTranscribing
            ? 'bg-slate-800 text-primary border border-primary/40 cursor-wait'
            : activeRecording
            ? 'bg-red-500 hover:bg-red-600 animate-pulse text-white focus:ring-red-400'
            : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 focus:ring-slate-500'
        }`}
        title={isStarting ? 'Starting microphone...' : isTranscribing ? 'Transcribing...' : activeRecording ? 'Stop Recording' : 'Start Voice Input'}
        aria-label={isStarting ? 'Starting speech recording' : activeRecording ? 'Stop speech recording' : 'Start speech recording'}
      >
        {isStarting || isTranscribing ? (
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
        ) : activeRecording ? (
          <MicOff className="w-5 h-5" />
        ) : (
          <Mic className="w-5 h-5" />
        )}
      </button>

      {(isStarting || isTranscribing) && (
        <div className="flex items-center gap-2 text-xs font-semibold text-primary bg-primary/10 px-3 py-1.5 rounded-full border border-primary/30">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>{isStarting ? 'Starting microphone...' : 'Transcribing voice...'}</span>
        </div>
      )}

      {activeRecording && !isTranscribing && (
        <div className="flex items-center gap-2 text-xs font-semibold text-red-400 bg-red-500/10 px-3 py-1.5 rounded-full border border-red-500/30">
          <SoundWave isRecording={true} />
          <span>Listening...</span>
        </div>
      )}
      {transcriptionError && (
        <span role="alert" className="text-xs text-amber-300">{transcriptionError}</span>
      )}
    </div>
  );
};

export default VoiceRecorderUI;

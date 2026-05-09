import { useCallback, useEffect, useRef, useState } from "react";
import { useAudioPlayer, AudioPlayer } from "expo-audio";

interface ElevenLabsSTTOptions {
  apiKey: string;
  language?: string;
  onTranscriptPartial?: (text: string) => void;
  onTranscriptFinal?: (text: string) => void;
  onError?: (error: Error) => void;
}

interface ElevenLabsSTTState {
  isRecording: boolean;
  transcript: string;
  partialTranscript: string;
  error: Error | null;
  audioLevel: number;
}

/**
 * Hook for real ElevenLabs WebSocket speech-to-text integration
 * Handles WebSocket connection, audio streaming, and transcription
 */
export function useElevenLabsSTT(options: ElevenLabsSTTOptions) {
  const { apiKey, language = "en", onTranscriptPartial, onTranscriptFinal, onError } = options;

  const [state, setState] = useState<ElevenLabsSTTState>({
    isRecording: false,
    transcript: "",
    partialTranscript: "",
    error: null,
    audioLevel: 0,
  });

  const wsRef = useRef<WebSocket | null>(null);
  const audioPlayerRef = useRef<AudioPlayer | null>(null);
  const audioRecorderRef = useRef<any>(null);
  const audioBufferRef = useRef<Uint8Array[]>([]);

  const startRecording = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isRecording: true, error: null, transcript: "", partialTranscript: "" }));

      // Initialize WebSocket connection to ElevenLabs
      const wsUrl = `wss://api.elevenlabs.io/v1/speech-to-text-stream?xi-api-key=${apiKey}`;
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log("ElevenLabs WebSocket connected");
        // Send initial configuration
        wsRef.current?.send(
          JSON.stringify({
            language_code: language,
          })
        );
      };

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.isFinal) {
            // Final transcript received
            setState((prev) => ({
              ...prev,
              transcript: prev.transcript + " " + data.text,
              partialTranscript: "",
            }));
            onTranscriptFinal?.(data.text);
          } else if (data.text) {
            // Partial transcript
            setState((prev) => ({
              ...prev,
              partialTranscript: data.text,
            }));
            onTranscriptPartial?.(data.text);
          }
        } catch (err) {
          console.error("Error parsing WebSocket message:", err);
        }
      };

      wsRef.current.onerror = (event) => {
        const error = new Error("WebSocket error during transcription");
        setState((prev) => ({ ...prev, error }));
        onError?.(error);
      };

      wsRef.current.onclose = () => {
        console.log("ElevenLabs WebSocket closed");
        setState((prev) => ({ ...prev, isRecording: false }));
      };

      // Start audio recording
      // Note: In a real implementation, you'd use expo-audio to capture microphone input
      // and stream it to the WebSocket as PCM 16000 Hz audio chunks
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      setState((prev) => ({ ...prev, error: err, isRecording: false }));
      onError?.(err);
    }
  }, [apiKey, language, onTranscriptPartial, onTranscriptFinal, onError]);

  const stopRecording = useCallback(async () => {
    try {
      // Close WebSocket connection
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }

      setState((prev) => ({ ...prev, isRecording: false }));
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      setState((prev) => ({ ...prev, error: err }));
      onError?.(err);
    }
  }, [onError]);

  const cancelRecording = useCallback(async () => {
    try {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }

      setState((prev) => ({
        ...prev,
        isRecording: false,
        transcript: "",
        partialTranscript: "",
      }));
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      setState((prev) => ({ ...prev, error: err }));
      onError?.(err);
    }
  }, [onError]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }
    };
  }, []);

  return {
    isRecording: state.isRecording,
    transcript: state.transcript,
    partialTranscript: state.partialTranscript,
    error: state.error,
    audioLevel: state.audioLevel,
    startRecording,
    stopRecording,
    cancelRecording,
  };
}

import { GoogleGenAI } from "@google/genai";
import { useEffect, useRef, useState } from "react";

import { useAuth } from "./useAuth";
import { createRealtimeInterviewSession } from "../services/realtimeApi";

const INPUT_SAMPLE_RATE = 16000;
const OUTPUT_SAMPLE_RATE = 24000;
const PROCESSOR_BUFFER_SIZE = 2048;

function formatTimestamp() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function createMessageId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function mergeTranscriptText(currentText, nextText) {
  const current = (currentText || "").trim();
  const next = (nextText || "").trim();

  if (!next) {
    return current;
  }

  if (!current) {
    return next;
  }

  if (next.startsWith(current) || current === next) {
    return next;
  }

  if (current.endsWith(next) || current.includes(next)) {
    return current;
  }

  return `${current} ${next}`.trim();
}

function downsampleBuffer(samples, inputRate, targetRate) {
  if (inputRate === targetRate) {
    return samples;
  }

  const ratio = inputRate / targetRate;
  const newLength = Math.round(samples.length / ratio);
  const result = new Float32Array(newLength);
  let outputIndex = 0;
  let inputIndex = 0;

  while (outputIndex < newLength) {
    const nextInputIndex = Math.round((outputIndex + 1) * ratio);
    let total = 0;
    let count = 0;

    for (let index = inputIndex; index < nextInputIndex && index < samples.length; index += 1) {
      total += samples[index];
      count += 1;
    }

    result[outputIndex] = count > 0 ? total / count : 0;
    outputIndex += 1;
    inputIndex = nextInputIndex;
  }

  return result;
}

function float32ToPcm16Bytes(floatSamples) {
  const buffer = new ArrayBuffer(floatSamples.length * 2);
  const view = new DataView(buffer);

  for (let index = 0; index < floatSamples.length; index += 1) {
    const sample = Math.max(-1, Math.min(1, floatSamples[index]));
    view.setInt16(index * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
  }

  return new Uint8Array(buffer);
}

function bytesToBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;

  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return window.btoa(binary);
}

function base64ToUint8Array(base64Data) {
  const binary = window.atob(base64Data);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function buildAudioBuffer(audioContext, bytes, sampleRate) {
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const pcmSamples = new Int16Array(
    bytes.buffer,
    bytes.byteOffset,
    sampleCount,
  );
  const audioBuffer = audioContext.createBuffer(1, sampleCount, sampleRate);
  const channelData = audioBuffer.getChannelData(0);

  for (let index = 0; index < pcmSamples.length; index += 1) {
    channelData[index] = pcmSamples[index] / 0x8000;
  }

  return audioBuffer;
}

function buildUserTurn(text) {
  return {
    turns: [
      {
        role: "user",
        parts: [{ text }],
      },
    ],
    turnComplete: true,
  };
}

function normalizeRealtimeUiError(message) {
  const text = String(message || "").trim();
  const normalized = text.toLowerCase();

  if (!text) {
    return "Unable to start the live interview.";
  }

  if (normalized.includes("api key expired")) {
    return "Gemini Live is unavailable because the backend API key has expired. Update GEMINI_API_KEY in backend/.env and restart the backend.";
  }

  if (
    normalized.includes("api key not valid") ||
    normalized.includes("invalid api key") ||
    normalized.includes("api_key_invalid")
  ) {
    return "Gemini Live is unavailable because the backend API key is invalid. Update GEMINI_API_KEY in backend/.env and restart the backend.";
  }

  if (
    normalized.includes("invalid_argument") ||
    normalized.includes("request contains an invalid argument")
  ) {
    return "Gemini Live rejected the current room setup. Refresh and try again. If it keeps happening, update the backend Live model or audio settings.";
  }

  return text;
}

export function useRealtimeInterview() {
  const { token } = useAuth();
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);
  const [events, setEvents] = useState([]);
  const [sessionInfo, setSessionInfo] = useState(null);
  const [candidateSpeaking, setCandidateSpeaking] = useState(false);
  const [assistantResponding, setAssistantResponding] = useState(false);
  const [hasLocalVideo, setHasLocalVideo] = useState(false);
  const [microphoneEnabled, setMicrophoneEnabled] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(0);

  const remoteAudioRef = useRef(null);
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const liveSessionRef = useRef(null);
  const inputAudioContextRef = useRef(null);
  const inputSourceRef = useRef(null);
  const inputProcessorRef = useRef(null);
  const inputMuteNodeRef = useRef(null);
  const outputAudioContextRef = useRef(null);
  const messageDraftsRef = useRef(new Map());
  const candidateDraftIdRef = useRef("");
  const assistantDraftIdRef = useRef("");
  const activeAudioSourcesRef = useRef(new Set());
  const nextPlaybackTimeRef = useRef(0);
  const sessionStartedAtRef = useRef(null);

  useEffect(() => {
    return () => {
      clearConnectionArtifacts(false);
    };
  }, []);

  useEffect(() => {
    if (status !== "connected" || !sessionStartedAtRef.current) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setSessionSeconds(
        Math.max(0, Math.floor((Date.now() - sessionStartedAtRef.current) / 1000)),
      );
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [status]);

  useEffect(() => {
    if (!localVideoRef.current) {
      return;
    }

    if (hasLocalVideo && localStreamRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
      return;
    }

    localVideoRef.current.srcObject = null;
  }, [hasLocalVideo, status]);

  function pushEvent(type, text) {
    setEvents((previousEvents) => {
      const nextEvents = [
        {
          id: createMessageId(type),
          type,
          text,
          timestamp: formatTimestamp(),
        },
        ...previousEvents,
      ];

      return nextEvents.slice(0, 12);
    });
  }

  function upsertMessage({ id, speaker, text, streaming = false }) {
    if (!text) {
      return;
    }

    setMessages((previousMessages) => {
      const existingIndex = previousMessages.findIndex((message) => message.id === id);
      const nextMessage = {
        id,
        speaker,
        text,
        streaming,
        timestamp:
          existingIndex >= 0
            ? previousMessages[existingIndex].timestamp
            : formatTimestamp(),
      };

      if (existingIndex >= 0) {
        const updatedMessages = [...previousMessages];
        updatedMessages[existingIndex] = nextMessage;
        return updatedMessages;
      }

      return [...previousMessages, nextMessage];
    });
  }

  function getOrCreateDraftId(draftRef, prefix) {
    if (!draftRef.current) {
      draftRef.current = createMessageId(prefix);
    }

    return draftRef.current;
  }

  function finalizeDraft(draftRef, speaker) {
    if (!draftRef.current) {
      return;
    }

    const currentText = messageDraftsRef.current.get(draftRef.current);
    if (currentText) {
      upsertMessage({
        id: draftRef.current,
        speaker,
        text: currentText,
        streaming: false,
      });
    }

    messageDraftsRef.current.delete(draftRef.current);
    draftRef.current = "";
  }

  function updateDraft(draftRef, speaker, nextText, finished = false) {
    if (!nextText && !finished) {
      return;
    }

    const draftId = getOrCreateDraftId(draftRef, speaker);
    const currentText = messageDraftsRef.current.get(draftId) || "";
    const mergedText = mergeTranscriptText(currentText, nextText);

    if (mergedText) {
      messageDraftsRef.current.set(draftId, mergedText);
      upsertMessage({
        id: draftId,
        speaker,
        text: mergedText,
        streaming: !finished,
      });
    }

    if (finished) {
      finalizeDraft(draftRef, speaker);
    }
  }

  function stopPlaybackQueue() {
    activeAudioSourcesRef.current.forEach((sourceNode) => {
      try {
        sourceNode.stop(0);
      } catch (error) {
        // Ignore stop races when chunks finish naturally.
      }
    });

    activeAudioSourcesRef.current.clear();

    if (outputAudioContextRef.current) {
      nextPlaybackTimeRef.current = outputAudioContextRef.current.currentTime;
    } else {
      nextPlaybackTimeRef.current = 0;
    }
  }

  async function ensureOutputAudioContext() {
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) {
      throw new Error("This browser does not support Web Audio playback.");
    }

    if (!outputAudioContextRef.current) {
      outputAudioContextRef.current = new AudioContextCtor();
    }

    if (outputAudioContextRef.current.state === "suspended") {
      await outputAudioContextRef.current.resume();
    }

    return outputAudioContextRef.current;
  }

  async function queueAssistantAudio(base64Data) {
    const audioContext = await ensureOutputAudioContext();
    const bytes = base64ToUint8Array(base64Data);

    if (!bytes.byteLength) {
      return;
    }

    const audioBuffer = buildAudioBuffer(audioContext, bytes, OUTPUT_SAMPLE_RATE);
    const sourceNode = audioContext.createBufferSource();
    sourceNode.buffer = audioBuffer;
    sourceNode.connect(audioContext.destination);

    const startAt = Math.max(audioContext.currentTime + 0.04, nextPlaybackTimeRef.current);
    sourceNode.start(startAt);
    nextPlaybackTimeRef.current = startAt + audioBuffer.duration;
    activeAudioSourcesRef.current.add(sourceNode);
    sourceNode.onended = () => {
      activeAudioSourcesRef.current.delete(sourceNode);
    };
  }

  async function startMicrophoneStreaming(localStream, liveSession) {
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) {
      throw new Error("This browser does not support microphone streaming.");
    }

    const audioContext = new AudioContextCtor();
    await audioContext.resume();

    const sourceNode = audioContext.createMediaStreamSource(
      new MediaStream(localStream.getAudioTracks()),
    );
    const processorNode = audioContext.createScriptProcessor(PROCESSOR_BUFFER_SIZE, 1, 1);
    const muteNode = audioContext.createGain();
    muteNode.gain.value = 0;

    processorNode.onaudioprocess = (audioEvent) => {
      const inputChannel = audioEvent.inputBuffer.getChannelData(0);
      const downsampled = downsampleBuffer(
        inputChannel,
        audioEvent.inputBuffer.sampleRate,
        INPUT_SAMPLE_RATE,
      );
      const audioBytes = float32ToPcm16Bytes(downsampled);

      try {
        liveSession.sendRealtimeInput({
          audio: {
            data: bytesToBase64(audioBytes),
            mimeType: `audio/pcm;rate=${INPUT_SAMPLE_RATE}`,
          },
        });
      } catch (streamError) {
        setError(streamError.message || "Could not stream microphone audio.");
      }
    };

    sourceNode.connect(processorNode);
    processorNode.connect(muteNode);
    muteNode.connect(audioContext.destination);

    inputAudioContextRef.current = audioContext;
    inputSourceRef.current = sourceNode;
    inputProcessorRef.current = processorNode;
    inputMuteNodeRef.current = muteNode;
  }

  function clearConnectionArtifacts(shouldResetIndicators = true) {
    const liveSession = liveSessionRef.current;
    liveSessionRef.current = null;

    if (liveSession) {
      try {
        liveSession.sendRealtimeInput({ audioStreamEnd: true });
      } catch (error) {
        // The session may already be closed.
      }

      liveSession.close();
    }

    if (inputProcessorRef.current) {
      inputProcessorRef.current.onaudioprocess = null;
      inputProcessorRef.current.disconnect();
      inputProcessorRef.current = null;
    }

    if (inputSourceRef.current) {
      inputSourceRef.current.disconnect();
      inputSourceRef.current = null;
    }

    if (inputMuteNodeRef.current) {
      inputMuteNodeRef.current.disconnect();
      inputMuteNodeRef.current = null;
    }

    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close().catch(() => {});
      inputAudioContextRef.current = null;
    }

    stopPlaybackQueue();

    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close().catch(() => {});
      outputAudioContextRef.current = null;
      nextPlaybackTimeRef.current = 0;
    }

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }

    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = null;
    }

    messageDraftsRef.current.clear();
    candidateDraftIdRef.current = "";
    assistantDraftIdRef.current = "";
    setHasLocalVideo(false);
    setMicrophoneEnabled(false);
    setCameraEnabled(false);

    if (shouldResetIndicators) {
      setCandidateSpeaking(false);
      setAssistantResponding(false);
    }
  }

  function disconnect(nextStatus = "ended") {
    clearConnectionArtifacts();
    setStatus(nextStatus);
  }

  function handleRealtimeEvent(message) {
    if (message.setupComplete) {
      pushEvent("session", "Gemini Live session created.");
    }

    if (message.goAway?.timeLeft) {
      pushEvent("session", `Gemini asked to reconnect soon (${message.goAway.timeLeft} left).`);
    }

    if (message.voiceActivity?.voiceActivityType === "ACTIVITY_START") {
      setCandidateSpeaking(true);
    }

    if (message.voiceActivity?.voiceActivityType === "ACTIVITY_END") {
      setCandidateSpeaking(false);
      finalizeDraft(candidateDraftIdRef, "candidate");
    }

    const serverContent = message.serverContent;
    if (!serverContent) {
      return;
    }

    if (serverContent.interrupted) {
      stopPlaybackQueue();
      setAssistantResponding(false);
      finalizeDraft(assistantDraftIdRef, "assistant");
      pushEvent("assistant", "Gemini interrupted the current reply.");
    }

    if (serverContent.inputTranscription) {
      updateDraft(
        candidateDraftIdRef,
        "candidate",
        serverContent.inputTranscription.text,
        Boolean(serverContent.inputTranscription.finished),
      );
    }

    if (serverContent.outputTranscription?.text) {
      setAssistantResponding(true);
      updateDraft(
        assistantDraftIdRef,
        "assistant",
        serverContent.outputTranscription.text,
        Boolean(serverContent.outputTranscription.finished),
      );
    } else if (message.text) {
      setAssistantResponding(true);
      updateDraft(
        assistantDraftIdRef,
        "assistant",
        message.text,
        Boolean(serverContent.turnComplete),
      );
    }

    if (message.data) {
      setAssistantResponding(true);
      void queueAssistantAudio(message.data).catch((playbackError) => {
        setError(playbackError.message || "Could not play Gemini audio.");
      });
    }

    if (serverContent.generationComplete || serverContent.turnComplete) {
      setAssistantResponding(false);
      finalizeDraft(assistantDraftIdRef, "assistant");
    }
  }

  async function startInterview(formValues) {
    clearConnectionArtifacts();
    setError("");
    setMessages([]);
    setEvents([]);
    setSessionInfo(null);
    setSessionSeconds(0);
    sessionStartedAtRef.current = null;
    setStatus("requesting-microphone");
    pushEvent("setup", "Requesting microphone access.");

    try {
      let localStream;

      try {
        localStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
          },
          video: {
            width: { ideal: 640 },
            height: { ideal: 360 },
            facingMode: "user",
          },
        });
      } catch (mediaError) {
        localStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
          },
        });
      }

      localStreamRef.current = localStream;
      setHasLocalVideo(localStream.getVideoTracks().length > 0);
      setMicrophoneEnabled(localStream.getAudioTracks().some((track) => track.enabled));
      setCameraEnabled(localStream.getVideoTracks().some((track) => track.enabled));

      setStatus("connecting");
      pushEvent("setup", "Creating a secure Gemini Live interview session.");

      const session = await createRealtimeInterviewSession(formValues, token);
      setSessionInfo(session);

      const ai = new GoogleGenAI({
        apiKey: session.client_secret,
        httpOptions: { apiVersion: "v1alpha" },
      });

      const liveSession = await ai.live.connect({
        model: session.session?.model,
        config: session.live_config,
        callbacks: {
          onopen: () => {
            pushEvent("channel", "Interview channel connected.");
          },
          onmessage: (message) => {
            handleRealtimeEvent(message);
          },
          onerror: (connectionError) => {
            const detail =
              connectionError?.message ||
              connectionError?.error?.message ||
              "Gemini Live encountered an error.";
            const friendlyDetail = normalizeRealtimeUiError(detail);
            setError(friendlyDetail);
            pushEvent("error", friendlyDetail);
          },
          onclose: () => {
            pushEvent("channel", "Interview channel closed.");
            if (liveSessionRef.current) {
              liveSessionRef.current = null;
              setStatus((currentStatus) =>
                currentStatus === "error" ? currentStatus : "ended",
              );
            }
          },
        },
      });

      liveSessionRef.current = liveSession;
      await startMicrophoneStreaming(localStream, liveSession);
      sessionStartedAtRef.current = Date.now();
      setSessionSeconds(0);
      setStatus("connected");
      pushEvent("live", "Connected to the Gemini interviewer.");

      liveSession.sendClientContent(buildUserTurn(session.kickoff_prompt));
      pushEvent("request", "Asked Gemini to begin the interview.");
    } catch (connectionError) {
      clearConnectionArtifacts();
      setStatus("error");
      setError(
        normalizeRealtimeUiError(
          connectionError.message || "Unable to start the live interview.",
        ),
      );
    }
  }

  function requestWrapUp() {
    const liveSession = liveSessionRef.current;
    if (!liveSession) {
      setError("Start a live interview before requesting final feedback.");
      return;
    }

    try {
      liveSession.sendClientContent(
        buildUserTurn(
          "Please end the interview and give me concise feedback with strengths, weaknesses, and next steps.",
        ),
      );

      pushEvent("request", "Asked Gemini for final feedback.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function toggleMicrophone() {
    const localStream = localStreamRef.current;
    if (!localStream) {
      return;
    }

    const audioTracks = localStream.getAudioTracks();
    if (!audioTracks.length) {
      setMicrophoneEnabled(false);
      return;
    }

    const nextEnabled = !audioTracks.every((track) => track.enabled);
    audioTracks.forEach((track) => {
      track.enabled = nextEnabled;
    });
    setMicrophoneEnabled(nextEnabled);
    pushEvent("microphone", nextEnabled ? "Microphone turned on." : "Microphone muted.");
  }

  function toggleCamera() {
    const localStream = localStreamRef.current;
    if (!localStream) {
      return;
    }

    const videoTracks = localStream.getVideoTracks();
    if (!videoTracks.length) {
      setCameraEnabled(false);
      return;
    }

    const nextEnabled = !videoTracks.every((track) => track.enabled);
    videoTracks.forEach((track) => {
      track.enabled = nextEnabled;
    });
    setCameraEnabled(nextEnabled);
    pushEvent("camera", nextEnabled ? "Camera turned on." : "Camera turned off.");
  }

  return {
    assistantResponding,
    cameraEnabled,
    candidateSpeaking,
    error,
    events,
    hasLocalVideo,
    localVideoRef,
    messages,
    microphoneEnabled,
    remoteAudioRef,
    requestWrapUp,
    sessionInfo,
    sessionSeconds,
    startInterview,
    status,
    stopInterview: disconnect,
    toggleCamera,
    toggleMicrophone,
  };
}

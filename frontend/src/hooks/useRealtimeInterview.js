import { useEffect, useRef, useState } from "react";

import { createRealtimeInterviewSession } from "../services/realtimeApi";

function formatTimestamp() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function extractAssistantTranscript(item) {
  if (!item?.content?.length) {
    return "";
  }

  for (const contentPart of item.content) {
    if (contentPart.transcript) {
      return contentPart.transcript;
    }

    if (contentPart.text) {
      return contentPart.text;
    }
  }

  return "";
}

export function useRealtimeInterview() {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);
  const [events, setEvents] = useState([]);
  const [sessionInfo, setSessionInfo] = useState(null);
  const [candidateSpeaking, setCandidateSpeaking] = useState(false);
  const [assistantResponding, setAssistantResponding] = useState(false);
  const [hasLocalVideo, setHasLocalVideo] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(0);

  const remoteAudioRef = useRef(null);
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const dataChannelRef = useRef(null);
  const messageDraftsRef = useRef(new Map());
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

  function pushEvent(type, text) {
    setEvents((previousEvents) => {
      const nextEvents = [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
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


  function clearConnectionArtifacts(shouldResetIndicators = true) {
    if (dataChannelRef.current) {
      dataChannelRef.current.onopen = null;
      dataChannelRef.current.onmessage = null;
      dataChannelRef.current.onclose = null;
      dataChannelRef.current.onerror = null;
      dataChannelRef.current.close();
      dataChannelRef.current = null;
    }

    if (peerConnectionRef.current) {
      peerConnectionRef.current.ontrack = null;
      peerConnectionRef.current.onconnectionstatechange = null;
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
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
    setHasLocalVideo(false);

    if (shouldResetIndicators) {
      setCandidateSpeaking(false);
      setAssistantResponding(false);
    }
  }

  function disconnect(nextStatus = "ended") {
    clearConnectionArtifacts();
    setStatus(nextStatus);
  }

  function sendClientEvent(event) {
    const channel = dataChannelRef.current;
    if (!channel || channel.readyState !== "open") {
      throw new Error("The interview session is not connected yet.");
    }

    channel.send(JSON.stringify(event));
  }

  function handleRealtimeEvent(event) {
    switch (event.type) {
      case "session.created":
        pushEvent("session", "Realtime session created.");
        break;
      case "session.updated":
        pushEvent("session", "Session settings updated.");
        break;
      case "input_audio_buffer.speech_started":
        setCandidateSpeaking(true);
        break;
      case "input_audio_buffer.speech_stopped":
        setCandidateSpeaking(false);
        break;
      case "response.created":
        setAssistantResponding(true);
        break;
      case "response.done":
        setAssistantResponding(false);
        break;
      case "conversation.item.input_audio_transcription.delta": {
        const currentDraft = messageDraftsRef.current.get(event.item_id) || "";
        const nextDraft = `${currentDraft}${event.delta || ""}`;
        messageDraftsRef.current.set(event.item_id, nextDraft);
        upsertMessage({
          id: event.item_id,
          speaker: "candidate",
          text: nextDraft,
          streaming: true,
        });
        break;
      }
      case "conversation.item.input_audio_transcription.completed":
        messageDraftsRef.current.delete(event.item_id);
        upsertMessage({
          id: event.item_id,
          speaker: "candidate",
          text: event.transcript,
        });
        break;
      case "conversation.item.done":
        if (event.item?.type === "message" && event.item.role === "assistant") {

          upsertMessage({
            id: event.item.id,
            speaker: "assistant",
            text: extractAssistantTranscript(event.item)
          });
        }

        if (event.item?.type === "message" && event.item.role === "user") {
          const manualText = extractAssistantTranscript(event.item);
          if (manualText) {
            upsertMessage({
              id: event.item.id,
              speaker: "candidate",
              text: manualText,
            });
          }
        }
        break;
      case "error":
        setError(event.error?.message || "A Realtime error occurred.");
        pushEvent("error", event.error?.message || "Realtime error");
        break;
      default:
        break;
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

      if (localVideoRef.current && localStream.getVideoTracks().length > 0) {
        localVideoRef.current.srcObject = localStream;
      }

      setStatus("connecting");
      pushEvent("setup", "Creating a secure live interview session.");

      const session = await createRealtimeInterviewSession(formValues);
      setSessionInfo(session);

      const peerConnection = new RTCPeerConnection();
      peerConnectionRef.current = peerConnection;

      peerConnection.ontrack = (event) => {
        if (remoteAudioRef.current) {
          remoteAudioRef.current.srcObject = event.streams[0];
        }
      };

      peerConnection.onconnectionstatechange = () => {
        const nextState = peerConnection.connectionState;
        pushEvent("webrtc", `Peer connection is ${nextState}.`);

        if (nextState === "connected") {
          setStatus("connected");
        }

        if (nextState === "failed" || nextState === "disconnected") {
          setError("The live interview connection dropped.");
          disconnect("ended");
        }
      };

      localStream.getAudioTracks().forEach((track) => {
        peerConnection.addTrack(track, localStream);
      });

      const dataChannel = peerConnection.createDataChannel("oai-events");
      dataChannelRef.current = dataChannel;

      dataChannel.onopen = () => {
        sessionStartedAtRef.current = Date.now();
        setSessionSeconds(0);
        setStatus("connected");
        pushEvent("channel", "Interview channel connected.");

        sendClientEvent({
          type: "response.create",
          response: {
            instructions: session.kickoff_prompt,
            output_modalities: ["audio"],
          },
        });
      };

      dataChannel.onmessage = (messageEvent) => {
        try {
          handleRealtimeEvent(JSON.parse(messageEvent.data));
        } catch (parseError) {
          pushEvent("error", "Could not parse a Realtime event.");
        }
      };

      dataChannel.onerror = () => {
        setError("The live interview event channel encountered an error.");
      };

      dataChannel.onclose = () => {
        pushEvent("channel", "Interview channel closed.");
      };

      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      const sdpResponse = await fetch("https://api.openai.com/v1/realtime/calls", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.client_secret}`,
          "Content-Type": "application/sdp",
        },
        body: offer.sdp,
      });

      const answerSdp = await sdpResponse.text();
      if (!sdpResponse.ok) {
        throw new Error(answerSdp || "Failed to establish the WebRTC session.");
      }

      await peerConnection.setRemoteDescription({
        type: "answer",
        sdp: answerSdp,
      });

      pushEvent("webrtc", "Connected to the AI interviewer.");
    } catch (connectionError) {
      clearConnectionArtifacts();
      setStatus("error");
      setError(connectionError.message || "Unable to start the live interview.");
    }
  }

  function requestWrapUp() {
    try {
      sendClientEvent({
        type: "conversation.item.create",
        item: {
          type: "message",
          role: "user",
          content: [
            {
              type: "input_text",
              text: "Please end the interview and give me concise feedback with strengths, weaknesses, and next steps.",
            },
          ],
        },
      });

      sendClientEvent({
        type: "response.create",
        response: {
          instructions:
            "End the interview now and speak the feedback summary clearly and concisely.",
          output_modalities: ["audio"],
        },
      });

      pushEvent("request", "Asked the AI interviewer for final feedback.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return {
    assistantResponding,
    candidateSpeaking,
    error,
    events,
    hasLocalVideo,
    localVideoRef,
    messages,
    remoteAudioRef,
    requestWrapUp,
    sessionInfo,
    sessionSeconds,
    startInterview,
    status,
    stopInterview: disconnect,
  };
}

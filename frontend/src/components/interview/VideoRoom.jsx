function VideoRoom({
  assistantLabel = "AI Interviewer",
  candidateLabel = "Candidate",
  assistantSpeaking = false,
  candidateSpeaking = false,
  localVideoRef,
  hasLocalVideo = false,
}) {
  return (
    <div className="video-room">
      <article className={`video-room__panel${assistantSpeaking ? " is-speaking" : ""}`}>
        <div className="video-room__avatar video-room__avatar--assistant">AI</div>
        <strong>{assistantLabel}</strong>
        <span>{assistantSpeaking ? "Speaking live" : "Waiting"}</span>
      </article>

      <article className={`video-room__panel${candidateSpeaking ? " is-speaking" : ""}`}>
        {hasLocalVideo ? (
          <video
            autoPlay
            muted
            playsInline
            ref={localVideoRef}
            className="video-room__video"
          />
        ) : (
          <div className="video-room__avatar">You</div>
        )}
        <strong>{candidateLabel}</strong>
        <span>{candidateSpeaking ? "Answering" : "Ready"}</span>
      </article>
    </div>
  );
}

export default VideoRoom;

import { formatDuration } from "../../utils/formatters";

function Timer({ seconds = 0, label = "Elapsed time" }) {
  return (
    <div className="timer-widget">
      <span>{label}</span>
      <strong>{formatDuration(seconds)}</strong>
    </div>
  );
}

export default Timer;

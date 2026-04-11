function Loader({ label = "Loading", size = "md" }) {
  return (
    <div className={`ui-loader ui-loader--${size}`} aria-live="polite" aria-busy="true">
      <span className="ui-loader__spinner" />
      <span className="ui-loader__label">{label}</span>
    </div>
  );
}

export default Loader;

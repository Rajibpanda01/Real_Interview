function SectionHeading({ label, title, align = "left" }) {
  return (
    <div className={`section-heading section-heading--${align}`}>
      <p className="section-heading__label">{label}</p>
      <h2 className="section-heading__title">{title}</h2>
    </div>
  );
}

export default SectionHeading;

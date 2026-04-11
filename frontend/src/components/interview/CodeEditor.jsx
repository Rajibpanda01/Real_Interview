function CodeEditor({
  language = "javascript",
  value = "",
  onLanguageChange,
  onChange,
}) {
  return (
    <div className="code-editor">
      <div className="code-editor__toolbar">
        <span>Live code editor</span>
        <select value={language} onChange={(event) => onLanguageChange?.(event.target.value)}>
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="cpp">C++</option>
        </select>
      </div>
      <textarea
        className="code-editor__input"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder="// Solve the coding problem here"
      />
    </div>
  );
}

export default CodeEditor;

function Chat({ messages = [] }) {
  return (
    <div className="chat-panel">
      <div className="chat-panel__head">
        <p>Interview chat</p>
      </div>
      <div className="chat-panel__feed">
        {messages.length ? (
          messages.map((message) => (
            <article className="chat-panel__message" key={message.id}>
              <strong>{message.speaker}</strong>
              <p>{message.text}</p>
            </article>
          ))
        ) : (
          <div className="chat-panel__empty">Messages will appear during the session.</div>
        )}
      </div>
    </div>
  );
}

export default Chat;

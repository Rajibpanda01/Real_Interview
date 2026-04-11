import { createContext, useMemo, useState } from "react";

export const SocketContext = createContext(null);

function SocketProvider({ children }) {
  const [connected, setConnected] = useState(false);
  const [events, setEvents] = useState([]);

  const value = useMemo(
    () => ({
      connected,
      events,
      connect() {
        setConnected(true);
        setEvents((previous) => [
          { id: Date.now(), type: "system", text: "Socket connection started." },
          ...previous,
        ]);
      },
      disconnect() {
        setConnected(false);
      },
      pushEvent(event) {
        setEvents((previous) => [{ id: Date.now(), ...event }, ...previous]);
      },
    }),
    [connected, events],
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export default SocketProvider;

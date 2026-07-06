let socket = null;

export const connectSocket = (token, onMessage) => {
  socket = new WebSocket(
    `ws://127.0.0.1:8000/api/ws?token=${token}`
  );

  socket.onopen = () => {
    console.log("WebSocket Connected");
  };

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    console.log("SOCKET MESSAGE:", data);

    if (onMessage) {
      onMessage(data);
    }
  };

  socket.onclose = () => {
    console.log("WebSocket Disconnected");
  };
};

export const disconnectSocket = () => {
  if (socket) {
    socket.close();
  }
};
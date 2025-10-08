export default function typingSocket(io) {
  io.on("connection", (socket) => {
    console.log("🟢 User connected:", socket.id);

    // Join a room
    socket.on("joinRoom", ({ roomCode, username }) => {
      socket.join(roomCode);
      console.log(`${username} joined room ${roomCode}`);
      io.to(roomCode).emit("message", `${username} joined the room`);
    });

    // Typing progress
    socket.on("typingProgress", ({ roomCode, username, wpm, accuracy }) => {
      io.to(roomCode).emit("progressUpdate", { username, wpm, accuracy });
    });

    // User finished test
    socket.on("finishTest", ({ roomCode, username, wpm, accuracy }) => {
      io.to(roomCode).emit("testFinished", { username, wpm, accuracy });
    });

    // Disconnect
    socket.on("disconnect", () => {
      console.log("🔴 User disconnected:", socket.id);
    });
  });
}

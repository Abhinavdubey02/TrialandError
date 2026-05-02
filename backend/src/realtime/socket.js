import { Server } from 'socket.io';

let io;
export function initSocket(httpServer, origin) {
  io = new Server(httpServer, { cors: { origin } });
  io.on('connection', (socket) => {
    socket.on('join:match', (matchId) => socket.join(`match:${matchId}`));
  });
  return io;
}
export function getIo() { return io; }

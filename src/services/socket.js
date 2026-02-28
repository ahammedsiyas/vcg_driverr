import { io } from "socket.io-client";

const SOCKET_URL = "http://54.174.219.57:5000";

export const socket = io(SOCKET_URL, {
  transports: ["websocket"],
});
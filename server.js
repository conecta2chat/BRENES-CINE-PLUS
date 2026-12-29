
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static("public"));

const usuarios = new Map();

io.on("connection", (socket) => {
  socket.on("join", (datos = {}) => {
    const nombre = String(datos.nombre || "Invitado")
      .trim()
      .slice(0, 20);

    const emoji = String(datos.emoji || "😀").slice(0, 8);

    usuarios.set(socket.id, { nombre, emoji });

    io.emit("users", Array.from(usuarios.values()));
  });

  socket.on("chat message", (datos = {}) => {
    const usuario = usuarios.get(socket.id);
    if (!usuario) return;

    const mensaje = String(datos.mensaje || "").trim().slice(0, 500);
    if (!mensaje) return;

    io.emit("chat message", {
      nombre: usuario.nombre,
      emoji: usuario.emoji,
      mensaje
    });
  });

  socket.on("disconnect", () => {
    usuarios.delete(socket.id);
    io.emit("users", Array.from(usuarios.values()));
  });
});

server.listen(PORT, () => {
  console.log(`BRENES CINE+ funcionando en el puerto ${PORT}`);
});

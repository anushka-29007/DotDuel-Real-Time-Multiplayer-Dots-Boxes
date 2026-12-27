const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const app = express();
const server = http.createServer(app);
const io = new Server(server);
const rooms = {};

app.use(express.static(__dirname));
function generateRoomCode() {
    let roomCode;
    do{
        roomCode= Math.random().toString(36).substring(2, 7).toUpperCase();
}while(rooms[roomCode]);
    return roomCode;
}
function createGame() {
    return {
        lines: [],
        boxes: {},
        scores: [0, 0],
        currentPlayer: 1,
        gameOver: false,
        playerSockets: [null, null]
    };
}

function sendGameState(roomCode) {
    const room = rooms[roomCode];
    if (!room) return;
    io.to(roomCode).emit("gamestate", {
        lines: room.lines,
        boxes: room.boxes,
        scores: room.scores,
        currentPlayer: room.currentPlayer,
        gameOver: room.gameOver,
        playersConnected: room.playerSockets.map(Boolean)
    });
}

function isBoxComplete(room, row, col) {
    const requiredLines = [
        `h-${row}-${col}`,
        `h-${row + 1}-${col}`,
        `v-${row}-${col}`,
        `v-${row}-${col + 1}`
    ];
    return requiredLines.every(line => room.lines.includes(line));
}

function checkCompletedBoxes(room, type, row, col) {
    const possibleBoxes = [];
    if (type === "horizontal") {
        if (row > 0) possibleBoxes.push([row - 1, col]);
        if (row < 4) possibleBoxes.push([row, col]);
    } else {
        if (col > 0) possibleBoxes.push([row, col - 1]);
        if (col < 4) possibleBoxes.push([row, col]);
    }

    let completed = false;
    for (const [boxRow, boxCol] of possibleBoxes) {
        const boxKey = `${boxRow}-${boxCol}`;
        if (!room.boxes[boxKey] && isBoxComplete(room, boxRow, boxCol)) {
            room.boxes[boxKey] = room.currentPlayer;
            room.scores[room.currentPlayer - 1]++;
            completed = true;
        }
    }
    return completed;
}

io.on("connection", socket => {
    socket.on("createroom", callback => {
        const roomCode=generateRoomCode();
        rooms[roomCode] = createGame();
        rooms[roomCode].playerSockets[0] = socket.id;
        socket.join(roomCode);
        callback({ success: true, roomcode: roomCode, playerNumber: 1 });
        sendGameState(roomCode);
    });

    socket.on("joinRoom", (roomCode, callback) => {
        roomCode = String(roomCode).toUpperCase().trim();
        const room = rooms[roomCode];
        if (!room) return callback({ success: false, message: "Room not found." });
        const slot = room.playerSockets.indexOf(null);
        if (slot === -1) return callback({ success: false, message: "Room is full." });
        room.playerSockets[slot] = socket.id;
        socket.join(roomCode);
        callback({ success: true, roomcode: roomCode, playerNumber: slot + 1 });
        sendGameState(roomCode);
    });

    socket.on("makemove", data => {
        const { roomcode: roomCode, type, row, col } = data;
        const room = rooms[roomCode];
        if (!room || room.gameOver || !room.playerSockets.every(Boolean) || room.playerSockets[room.currentPlayer - 1] !== socket.id) return;
        const valid = Number.isInteger(row) && Number.isInteger(col) && (
            (type === "horizontal" && row >= 0 && row <= 4 && col >= 0 && col < 4) ||
            (type === "vertical" && row >= 0 && row < 4 && col >= 0 && col <= 4)
        );
        if (!valid) return;
        const lineKey = `${type === "horizontal" ? "h" : "v"}-${row}-${col}`;
        if (room.lines.includes(lineKey)) return;
        room.lines.push(lineKey);
        const completed = checkCompletedBoxes(room, type, row, col);
        if (room.scores[0] + room.scores[1] === 16) room.gameOver = true;
        if (!completed && !room.gameOver) room.currentPlayer = room.currentPlayer === 1 ? 2 : 1;
        sendGameState(roomCode);
    });

    socket.on("restartGame", roomCode => {
        const room = rooms[roomCode];
        if (!room || room.playerSockets[0] !== socket.id) return;
        const players = room.playerSockets;
        rooms[roomCode] = createGame();
        rooms[roomCode].playerSockets = players;
        sendGameState(roomCode);
    });

    socket.on("disconnect", () => {
        for (const roomCode of Object.keys(rooms)) {
            const room = rooms[roomCode];
            const index = room.playerSockets.indexOf(socket.id);
            if (index !== -1) {
                room.playerSockets[index] = null;
                sendGameState(roomCode);
            }
        }
    });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});

# DotDuel-Real-Time-Multiplayer-Dots-Boxes
A real-time multiplayer Dots and Boxes game built with HTML, CSS, JavaScript, Node.js, Express, and Socket.IO. Create rooms, share invite links, and play with friends across different browsers and devices with synchronized turns, live scores, automatic winner detection, and responsive gameplay.
## 🎮 About the Project

**DotDuel** is a real-time multiplayer implementation of the classic Dots and Boxes game. It allows two players to connect through a shared game room and compete by drawing lines to complete boxes.

The game uses Socket.IO to synchronize moves between players, ensuring that both players see the same game state in real time.

## ✨ Features

- **Create Game Rooms:** Create a unique room and invite another player.
- **Join with Room Code:** Join an existing game using its room code.
- **Shareable Invite Links:** Share a direct link with your opponent.
- **Real-Time Gameplay:** Moves and game updates are synchronized instantly.
- **Turn Management:** Players take turns drawing horizontal and vertical lines.
- **Automatic Box Detection:** Completed boxes are detected and awarded to the respective player.
- **Live Scoreboard:** Scores update automatically as boxes are completed.
- **Extra Turn Rule:** Completing a box allows the player to take another turn.
- **Winner Detection:** Automatically identifies the winner when the board is completed.
- **Restart Option:** Start a new game after the current match.
- **Responsive Design:** Play across desktop, tablet, and mobile screens.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML | Game structure |
| CSS | Styling and responsive layout |
| JavaScript | Game logic and client-side interactions |
| Node.js | Server-side runtime |
| Express.js | Web server |
| Socket.IO | Real-time communication between players |

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <your-repository-url>
```

### 2. Navigate to the Project Folder

```bash
cd DotDuel
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Server

```bash
npm start
```

### 5. Open the Game

Visit:

```text
http://localhost:3000
```

Create a room and share its room code or invitation link with another player.

## 🎯 How to Play

1. Player 1 creates a room.
2. Player 2 joins using the room code or invitation link.
3. Players take turns selecting lines between adjacent dots.
4. Complete the four sides of a box to claim it.
5. The player with the most completed boxes wins.

## 📌 Future Improvements

- Player reconnection support.
- Game history and statistics.
- Improved room management.
- Enhanced gameplay experience.

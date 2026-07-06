# ⚔️ King's Conquest

A multiplayer chess variant with AI practice opponents, built with plain HTML and an IRC-based backend.

**Code:** Nellie Roberts  
**Producer:** mistermotherfuckingroboto  
**Artwork:** Community artists

## Game Rules

- **Starting Position**: Each player begins with one King in opposite corners (Player 1: bottom-left, Player 2: top-right)
- **Movement**: Kings can move one square in any direction (like standard chess)
- **Summoning**: On your turn, you can move a piece OR summon a new random piece adjacent to your King
- **Pieces**: Pawns, Knights, Bishops, Rooks, Queens (summoned randomly)
- **Winning Conditions**:
  - Defeat the opponent's King
  - Move your King off the opposite edge of the board

## AI Opponents (Practice Mode)

Choose from 4 unique AI personalities:

### 👻 BLINKY - The Mean Fighter
- **Style**: Aggressive and ruthless
- **Strategy**: Prioritizes King capture and escape, loves captures
- **Best for**: Learning defensive tactics
- **Difficulty**: Hard

### 👻 STINKY - The Unpredictable
- **Style**: Chaotic and risky
- **Strategy**: Does random, unexpected moves and crazy summons
- **Best for**: Dealing with unpredictability
- **Difficulty**: Medium-Hard

### 👻 INKY - The Stupid One
- **Style**: Not too bright
- **Strategy**: Makes dumb random moves, often forgets the goal
- **Best for**: Building confidence
- **Difficulty**: Easy

### 👻 CLYDE - The Intentional Loser
- **Style**: Throws games on purpose
- **Strategy**: Avoids winning conditions, stays away from your King
- **Best for**: Practicing offense and aggression
- **Difficulty**: Super Easy

## Architecture

### Frontend
- **index.html** - Pure HTML game board, UI, and lobby interface
- **game.js** - Game logic, board state, piece movement, turn management
- **ai.js** - AI opponent personalities and decision-making
- **irc-client.js** - IRC client for WebSocket communication and multiplayer sync

### Backend
- **irc-server.js** - Node.js IRC server supporting both TCP and WebSocket connections

## How to Run

### Start the IRC Server
```bash
npm install
node irc-server.js
```
Server runs on:
- IRC (TCP): `localhost:6667`
- WebSocket: `localhost:6668`

### Play the Game
1. Open `index.html` in your browser
2. Choose "Practice AI" or "Multiplayer"
3. For AI: Pick your opponent (Blinky, Stinky, Inky, or Clyde)
4. For Multiplayer: Enter IRC server details and nickname
5. Start playing!

## Controls

- **Click a piece** to select it
- **Click a highlighted square** to move
- **Summon Piece** - Summon a random piece next to your King
- **End Turn** - Pass control to opponent
- **New Game** - Reset the board
- **Back to Lobby** - Leave the game

## Chat

The chat allows players to communicate in real-time via IRC PRIVMSG. AI opponents also respond with personality!

## Features

✅ Real-time multiplayer via IRC  
✅ 4 unique AI personalities for practice  
✅ 8x8 chess board with piece movement  
✅ Random piece summoning mechanic  
✅ Chat lobby system  
✅ Game state synchronization  
✅ Pure HTML/CSS/JavaScript frontend (no frameworks)  
✅ AI with distinct play styles and personalities  

## Future Enhancements

- Enhanced piece capture mechanics
- Spectator mode with queue system
- Player ratings/leaderboard
- Move history and replays
- Custom board themes
- Sound effects
- More AI personalities

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, IRC Protocol
- **Communication**: WebSocket + TCP

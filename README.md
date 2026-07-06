# ♔ King's Conquest

A multiplayer chess variant with AI practice opponents. Code by Nellie Roberts, produced by mistermotherfuckingroboto.

## Game Rules

**Pieces**: Standard chess setup with unique movement rules:
- **Pawns**: Move 1 square forward (2 on first move), attack diagonally. Reaching opposite side restores a special piece.
- **Knights, Bishops, Rooks, Queens**: Standard chess moves
- **Kings**: Move 1 square in any direction, win by reaching opposite edge

**Special Moves**: Each piece (except King) has ONE special move per game.

**Modes**:
- Free anonymous play (AI practice)
- Paid play ($2 AUD entry, $3 to winner, $1 upkeep)
- Spectators queue when stakes are placed

## Running

```bash
npm install
node irc-server.js
```
Open `index.html` in browser. Choose AI practice or multiplayer.

## Rules
- No racial slurs - instant permaban + winnings confiscation
- Otherwise unrestricted chat
- Two active players, queue system for spectators

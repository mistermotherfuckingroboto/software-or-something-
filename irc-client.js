// Simple IRC Client for game communication
// Coded by Sentinel

class IRCClient {
    constructor(server, port, nick) {
        this.server = server;
        this.port = port;
        this.nick = nick;
        this.channel = '#kingconquest';
        this.socket = null;
        this.connected = false;
        this.queue = [];
        this.gameOpponent = null;
    }

    connect() {
        return new Promise((resolve, reject) => {
            try {
                // Note: In a real browser, you'd use WebSocket
                // For now, we simulate IRC via a backend proxy
                this.socket = new WebSocket(`ws://${this.server}:${this.port}`);
                
                this.socket.onopen = () => {
                    this.connected = true;
                    this.sendRaw(`NICK ${this.nick}`);
                    this.sendRaw(`USER ${this.nick} 0 * :${this.nick}`);
                    this.sendRaw(`JOIN ${this.channel}`);
                    resolve();
                };
                
                this.socket.onmessage = (event) => {
                    this.handleMessage(event.data);
                };
                
                this.socket.onerror = (error) => {
                    reject(error);
                };
                
                this.socket.onclose = () => {
                    this.connected = false;
                    addChatMessage('system', 'Disconnected from IRC server.');
                };
            } catch (e) {
                reject(e);
            }
        });
    }

    sendRaw(message) {
        if (this.socket && this.connected) {
            this.socket.send(message + '\r\n');
        }
    }

    sendMessage(message) {
        this.sendRaw(`PRIVMSG ${this.channel} :${message}`);
    }

    handleMessage(rawMessage) {
        const lines = rawMessage.split('\n');
        for (const line of lines) {
            if (!line.trim()) continue;
            
            // Parse IRC message
            const match = line.match(/:([^!]+)!.*PRIVMSG.*:(.+)/);
            if (match) {
                const [, nick, message] = match;
                this.handleGameMessage(nick, message);
            }
        }
    }

    handleGameMessage(nick, message) {
        if (message.startsWith('MOVE:')) {
            const [, from, to] = message.split(':');
            if (game.gameActive) {
                // Opponent's move
                const piece = game.board[parseInt(from)];
                if (piece) {
                    game.board[parseInt(to)] = piece;
                    game.board[parseInt(from)] = null;
                    renderBoard();
                    updateGameInfo();
                    switchTurn();
                }
            }
        } else if (message.startsWith('SUMMON:')) {
            const [, square, piece] = message.split(':');
            game.board[parseInt(square)] = { type: piece, player: game.currentTurn === 1 ? 2 : 1 };
            renderBoard();
            updateGameInfo();
        } else if (message === 'ENDTURN') {
            switchTurn();
        } else {
            // Regular chat message
            addChatMessage(nick === game.localPlayer ? 'player1' : 'player2', `${nick}: ${message}`);
        }
    }

    disconnect() {
        if (this.socket) {
            this.sendRaw(`PART ${this.channel}`);
            this.sendRaw('QUIT');
            this.socket.close();
        }
    }
}

let ircClient = null;

async function connectToIRC() {
    const server = document.getElementById('irc-server').value || 'localhost';
    const port = document.getElementById('irc-port').value || '6667';
    const nick = document.getElementById('player-nick').value || 'Player' + Math.floor(Math.random() * 10000);
    
    if (!nick) {
        addChatMessage('system', 'Please enter a nickname.');
        return;
    }
    
    try {
        addChatMessage('system', `Connecting to ${server}:${port} as ${nick}...`);
        ircClient = new IRCClient(server, port, nick);
        game.localPlayer = nick;
        game.isMultiplayer = true;
        game.playerNumber = 1; // For now, always player 1 in multiplayer
        
        await ircClient.connect();
        
        document.getElementById('lobby').classList.remove('active');
        document.getElementById('game-container').style.display = 'flex';
        
        addChatMessage('system', `Connected! Waiting for opponent...`);
        initBoard();
    } catch (error) {
        addChatMessage('system', `Connection failed: ${error.message}`);
    }
}

function disconnectIRC() {
    if (ircClient) {
        ircClient.disconnect();
        ircClient = null;
    }
    game.isMultiplayer = false;
}

function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    
    if (message && ircClient && ircClient.connected) {
        ircClient.sendMessage(message);
        addChatMessage('player1', `You: ${message}`);
        input.value = '';
    }
}

function ircSendGameMessage(message) {
    if (ircClient && ircClient.connected) {
        ircClient.sendMessage(message);
    }
}

// Allow Enter to send chat
document.addEventListener('DOMContentLoaded', () => {
    const chatInput = document.getElementById('chat-input');
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendChatMessage();
            }
        });
    }
});
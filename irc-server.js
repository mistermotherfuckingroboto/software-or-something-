// Simple IRC server for local testing
// Coded by Sentinel
// Run with: node irc-server.js

const net = require('net');
const WebSocket = require('ws');

const IRC_PORT = 6667;
const WS_PORT = 6668;

class IRCServer {
    constructor() {
        this.clients = new Map();
        this.channels = new Map();
        this.gameQueues = new Map();
    }

    start() {
        // TCP IRC Server
        const server = net.createServer((socket) => {
            const clientId = Math.random().toString(36).substr(2, 9);
            const client = {
                id: clientId,
                socket: socket,
                nick: null,
                channels: new Set(),
            };

            this.clients.set(clientId, client);

            socket.on('data', (data) => {
                const lines = data.toString().split('\r\n');
                for (const line of lines) {
                    if (line.trim()) {
                        this.handleCommand(clientId, line);
                    }
                }
            });

            socket.on('end', () => {
                this.clients.delete(clientId);
            });
        });

        server.listen(IRC_PORT, () => {
            console.log(`IRC Server listening on port ${IRC_PORT}`);
        });

        // WebSocket Server (for browser clients)
        const wss = new WebSocket.Server({ port: WS_PORT });
        wss.on('connection', (ws) => {
            const clientId = Math.random().toString(36).substr(2, 9);
            const client = {
                id: clientId,
                ws: ws,
                nick: null,
                channels: new Set(),
            };

            this.clients.set(clientId, client);

            ws.on('message', (data) => {
                const lines = data.toString().split('\n');
                for (const line of lines) {
                    if (line.trim()) {
                        this.handleCommand(clientId, line.trim());
                    }
                }
            });

            ws.on('close', () => {
                this.clients.delete(clientId);
            });
        });

        console.log(`WebSocket Server listening on port ${WS_PORT}`);
    }

    handleCommand(clientId, command) {
        const client = this.clients.get(clientId);
        if (!client) return;

        const parts = command.split(' ');
        const cmd = parts[0].toUpperCase();

        switch (cmd) {
            case 'NICK':
                client.nick = parts[1];
                this.broadcast(`${client.nick} joined the server`);
                break;

            case 'USER':
                break; // Already handled by NICK

            case 'JOIN':
                const channel = parts[1];
                if (!this.channels.has(channel)) {
                    this.channels.set(channel, new Set());
                }
                this.channels.get(channel).add(clientId);
                client.channels.add(channel);
                this.broadcastToChannel(channel, `${client.nick} joined ${channel}`);
                break;

            case 'PRIVMSG':
                const target = parts[1];
                const message = command.substring(command.indexOf(':') + 1);
                if (target.startsWith('#')) {
                    this.broadcastToChannel(target, `${client.nick}: ${message}`);
                }
                break;

            case 'PART':
                const partChannel = parts[1];
                if (this.channels.has(partChannel)) {
                    this.channels.get(partChannel).delete(clientId);
                }
                client.channels.delete(partChannel);
                break;

            case 'QUIT':
                this.clients.delete(clientId);
                break;
        }
    }

    broadcast(message) {
        for (const client of this.clients.values()) {
            this.sendToClient(client, message);
        }
    }

    broadcastToChannel(channel, message) {
        if (!this.channels.has(channel)) return;
        
        const channelClients = this.channels.get(channel);
        for (const clientId of channelClients) {
            const client = this.clients.get(clientId);
            if (client) {
                this.sendToClient(client, message);
            }
        }
    }

    sendToClient(client, message) {
        const ircMessage = `:server 200 * :${message}`;
        if (client.socket) {
            client.socket.write(ircMessage + '\r\n');
        } else if (client.ws && client.ws.readyState === WebSocket.OPEN) {
            client.ws.send(ircMessage);
        }
    }
}

const server = new IRCServer();
server.start();
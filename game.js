// Game state
const game = {
    board: Array(64).fill(null),
    currentTurn: 1, // 1 or 2
    selectedSquare: null,
    validMoves: [],
    gameActive: false,
    localPlayerId: null,
    isMultiplayer: false,
    aiOpponent: null,
    playerNumber: 1, // In AI mode, player is always 1
};

// Piece types
const PIECES = {
    KING: 'K',
    QUEEN: 'Q',
    ROOK: 'R',
    BISHOP: 'B',
    KNIGHT: 'N',
    PAWN: 'P',
};

const PIECE_SYMBOLS = {
    K: '♔',
    Q: '♕',
    R: '♖',
    B: '♗',
    N: '♘',
    P: '♙',
};

// Initialize board with kings in corners
function initBoard() {
    game.board = Array(64).fill(null);
    // Player 1 King at bottom-left (a1 = 56)
    game.board[56] = { type: PIECES.KING, player: 1 };
    // Player 2 King at top-right (h8 = 7)
    game.board[7] = { type: PIECES.KING, player: 2 };
    game.currentTurn = 1;
    game.selectedSquare = null;
    game.validMoves = [];
    game.gameActive = true;
    renderBoard();
    updateGameInfo();
    updateButtonStates();
}

function renderBoard() {
    const boardEl = document.getElementById('board');
    boardEl.innerHTML = '';
    
    for (let i = 0; i < 64; i++) {
        const square = document.createElement('div');
        const row = Math.floor(i / 8);
        const col = i % 8;
        const isLight = (row + col) % 2 === 0;
        
        square.className = `square ${isLight ? 'light' : 'dark'}`;
        square.id = `square-${i}`;
        
        // Highlight selected square
        if (i === game.selectedSquare) {
            square.classList.add('selected');
        }
        
        // Highlight valid moves
        if (game.validMoves.includes(i)) {
            square.classList.add('valid-move');
        }
        
        // Add piece if present
        if (game.board[i]) {
            const piece = game.board[i];
            const pieceEl = document.createElement('div');
            pieceEl.className = `piece player${piece.player}`;
            pieceEl.textContent = PIECE_SYMBOLS[piece.type];
            square.appendChild(pieceEl);
        }
        
        square.addEventListener('click', () => handleSquareClick(i));
        boardEl.appendChild(square);
    }
}

function handleSquareClick(squareIndex) {
    if (!game.gameActive) return;
    
    // If AI is playing, don't allow interaction
    if (game.aiOpponent && game.currentTurn !== game.playerNumber) return;
    
    // If it's not your turn in multiplayer, don't allow interaction
    if (game.isMultiplayer && game.currentTurn !== game.playerNumber) return;
    
    // If clicking on your own piece, select it
    const clickedPiece = game.board[squareIndex];
    if (clickedPiece && clickedPiece.player === game.currentTurn) {
        game.selectedSquare = squareIndex;
        game.validMoves = getValidMoves(squareIndex);
        renderBoard();
        return;
    }
    
    // If a piece is selected and this is a valid move, move it
    if (game.selectedSquare !== null && game.validMoves.includes(squareIndex)) {
        movePiece(game.selectedSquare, squareIndex);
        return;
    }
    
    // Otherwise deselect
    game.selectedSquare = null;
    game.validMoves = [];
    renderBoard();
}

function getValidMoves(fromSquare) {
    const piece = game.board[fromSquare];
    if (!piece) return [];
    
    const row = Math.floor(fromSquare / 8);
    const col = fromSquare % 8;
    const moves = [];
    
    // King moves one square in any direction
    const directions = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1],           [0, 1],
        [1, -1],  [1, 0],  [1, 1],
    ];
    
    for (const [dr, dc] of directions) {
        const newRow = row + dr;
        const newCol = col + dc;
        
        if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
            const targetSquare = newRow * 8 + newCol;
            const targetPiece = game.board[targetSquare];
            
            // Can move to empty square or capture opponent's piece
            if (!targetPiece || targetPiece.player !== piece.player) {
                moves.push(targetSquare);
            }
        }
    }
    
    // Check for escape moves (moving off the board)
    if (piece.type === PIECES.KING) {
        // Player 1 (red) can escape off bottom or right
        if (row === 7) moves.push(-1); // Escape bottom
        if (col === 7) moves.push(-2); // Escape right
        
        // Player 2 (blue) can escape off top or left
        if (row === 0) moves.push(-3); // Escape top
        if (col === 0) moves.push(-4); // Escape left
    }
    
    return moves;
}

function movePiece(fromSquare, toSquare) {
    const piece = game.board[fromSquare];
    
    // Handle escape moves
    if (toSquare < 0) {
        endGame(`Player ${piece.player} wins by escaping the board!`);
        if (game.isMultiplayer) broadcastMove(fromSquare, toSquare);
        return;
    }
    
    // Check for capture
    if (game.board[toSquare]?.type === PIECES.KING) {
        endGame(`Player ${piece.player} wins by defeating the king!`);
        if (game.isMultiplayer) broadcastMove(fromSquare, toSquare);
        return;
    }
    
    game.board[toSquare] = piece;
    game.board[fromSquare] = null;
    
    game.selectedSquare = null;
    game.validMoves = [];
    
    if (game.isMultiplayer) broadcastMove(fromSquare, toSquare);
    switchTurn();
    
    // If AI's turn, schedule AI move
    if (game.aiOpponent && game.gameActive) {
        setTimeout(() => {
            if (game.currentTurn === 2) {
                aiMakeMove(game.aiOpponent);
            }
        }, 500);
    }
}

function summonPiece() {
    if (!game.gameActive) {
        addChatMessage('system', 'Game is not active.');
        return;
    }
    
    if (game.aiOpponent && game.currentTurn !== game.playerNumber) return;
    if (game.isMultiplayer && game.currentTurn !== game.playerNumber) return;
    
    // Find first empty square for current player's king
    const kingSquare = game.board.findIndex(p => p?.type === PIECES.KING && p.player === game.currentTurn);
    if (kingSquare === -1) return;
    
    const row = Math.floor(kingSquare / 8);
    const col = kingSquare % 8;
    
    // Try to place piece adjacent to king
    const directions = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1],           [0, 1],
        [1, -1],  [1, 0],  [1, 1],
    ];
    
    for (const [dr, dc] of directions) {
        const newRow = row + dr;
        const newCol = col + dc;
        
        if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
            const targetSquare = newRow * 8 + newCol;
            if (!game.board[targetSquare]) {
                // Randomly summon a piece type
                const pieceTypes = [PIECES.PAWN, PIECES.KNIGHT, PIECES.BISHOP, PIECES.ROOK, PIECES.QUEEN];
                const randomPiece = pieceTypes[Math.floor(Math.random() * pieceTypes.length)];
                
                game.board[targetSquare] = { type: randomPiece, player: game.currentTurn };
                if (game.isMultiplayer) broadcastSummon(targetSquare, randomPiece);
                addChatMessage('system', `Player ${game.currentTurn} summoned a ${randomPiece}!`);
                renderBoard();
                updateGameInfo();
                switchTurn();
                
                // If AI's turn, schedule AI move
                if (game.aiOpponent && game.gameActive) {
                    setTimeout(() => {
                        if (game.currentTurn === 2) {
                            aiMakeMove(game.aiOpponent);
                        }
                    }, 500);
                }
                return;
            }
        }
    }
    
    addChatMessage('system', 'No space to summon a piece!');
}

function switchTurn() {
    game.currentTurn = game.currentTurn === 1 ? 2 : 1;
    updateGameInfo();
    updateButtonStates();
}

function endTurn() {
    if (game.aiOpponent && game.currentTurn !== game.playerNumber) return;
    switchTurn();
    
    if (game.isMultiplayer) broadcastEndTurn();
    
    // If AI's turn, schedule AI move
    if (game.aiOpponent && game.gameActive) {
        setTimeout(() => {
            if (game.currentTurn === 2) {
                aiMakeMove(game.aiOpponent);
            }
        }, 500);
    }
}

function endGame(reason) {
    game.gameActive = false;
    document.getElementById('win-condition').textContent = reason;
    document.getElementById('win-condition').style.display = 'block';
    addChatMessage('system', reason);
    updateButtonStates();
}

function resetGame() {
    initBoard();
    document.getElementById('win-condition').style.display = 'none';
    addChatMessage('system', 'Game reset!');
    
    // If playing AI, make AI move if it's AI's turn
    if (game.aiOpponent && game.gameActive) {
        setTimeout(() => {
            if (game.currentTurn === 2) {
                aiMakeMove(game.aiOpponent);
            }
        }, 500);
    }
}

function updateGameInfo() {
    const p1King = game.board.find(p => p?.type === PIECES.KING && p.player === 1);
    const p2King = game.board.find(p => p?.type === PIECES.KING && p.player === 2);
    
    if (!p1King || !p2King) return;
    
    const p1Pieces = game.board.filter(p => p?.player === 1).length;
    const p2Pieces = game.board.filter(p => p?.player === 2).length;
    
    const player2Name = game.aiOpponent ? game.aiOpponent.toUpperCase() : 'Blue';
    document.getElementById('current-turn').textContent = `Player ${game.currentTurn} (${game.currentTurn === 1 ? 'Red' : player2Name})`;
    document.getElementById('p1-pieces').textContent = `${p1Pieces} piece${p1Pieces !== 1 ? 's' : ''}`;
    document.getElementById('p2-pieces').textContent = `${p2Pieces} piece${p2Pieces !== 1 ? 's' : ''}`;
}

function updateButtonStates() {
    const isPlayerTurn = game.currentTurn === game.playerNumber;
    document.getElementById('summon-btn').disabled = !game.gameActive || !isPlayerTurn;
    document.getElementById('end-turn-btn').disabled = !game.gameActive || !isPlayerTurn;
}

function setGameMode(mode) {
    document.getElementById('multiplayer-mode').style.display = mode === 'multiplayer' ? 'block' : 'none';
    document.getElementById('ai-mode').classList.toggle('active', mode === 'ai');
}

function startAIGame(aiType) {
    game.isMultiplayer = false;
    game.aiOpponent = aiType;
    game.playerNumber = 1;
    
    document.getElementById('lobby').classList.remove('active');
    document.getElementById('game-container').style.display = 'flex';
    
    const aiNames = {
        blinky: 'BLINKY (Mean Fighter)',
        stinky: 'STINKY (Unpredictable)',
        inky: 'INKY (Stupid)',
        clyde: 'CLYDE (Throws Games)'
    };
    
    addChatMessage('system', `Playing against ${aiNames[aiType]}!`);
    addChatMessage('ai', `${aiNames[aiType]} has joined the game.`);
    
    initBoard();
}

function backToLobby() {
    document.getElementById('game-container').style.display = 'none';
    document.getElementById('lobby').classList.add('active');
    if (game.isMultiplayer && ircClient) {
        disconnectIRC();
    }
    game.aiOpponent = null;
    game.isMultiplayer = false;
    addChatMessage('system', 'Returned to lobby.');
}

function addChatMessage(type, message) {
    const chatMessages = document.getElementById('chat-messages');
    const messageEl = document.createElement('div');
    messageEl.className = `chat-message ${type}`;
    messageEl.textContent = message;
    chatMessages.appendChild(messageEl);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// IRC integration stubs (implemented in irc-client.js)
function broadcastMove(from, to) {
    ircSendGameMessage(`MOVE:${from}:${to}`);
}

function broadcastSummon(square, piece) {
    ircSendGameMessage(`SUMMON:${square}:${piece}`);
}

function broadcastEndTurn() {
    ircSendGameMessage('ENDTURN');
}
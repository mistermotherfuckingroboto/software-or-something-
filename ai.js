// AI Opponents
// Coded by Sentinel

const AI_NAMES = {
    blinky: 'BLINKY',
    stinky: 'STINKY',
    inky: 'INKY',
    clyde: 'CLYDE'
};

function aiMakeMove(aiType) {
    if (!game.gameActive || game.currentTurn !== 2) return;
    
    // Small delay for realism
    setTimeout(() => {
        if (!game.gameActive) return;
        
        let moveChosen = false;
        
        switch(aiType) {
            case 'blinky':
                moveChosen = blinkyMove();
                break;
            case 'stinky':
                moveChosen = stinkyMove();
                break;
            case 'inky':
                moveChosen = inkyMove();
                break;
            case 'clyde':
                moveChosen = clydeMove();
                break;
        }
        
        if (!moveChosen) {
            // If no special move, just end turn
            switchTurn();
            if (game.gameActive) {
                setTimeout(() => aiMakeMove(aiType), 500);
            }
        }
    }, 800);
}

// BLINKY: Mean fighter - aggressive, goes for captures and escapes
function blinkyMove() {
    const pieces = getPiecesForPlayer(2);
    if (pieces.length === 0) return false;
    
    // First priority: King escape
    const kingSquare = pieces.find(p => game.board[p].type === PIECES.KING);
    if (kingSquare !== undefined) {
        const escapeMoves = getValidMoves(kingSquare).filter(m => m < 0);
        if (escapeMoves.length > 0) {
            addChatMessage('ai', 'BLINKY: I\'m outta here!');
            movePiece(kingSquare, escapeMoves[0]);
            return true;
        }
    }
    
    // Second priority: Capture opponent's King
    const movesThatCapture = [];
    for (const piece of pieces) {
        const moves = getValidMoves(piece);
        for (const move of moves) {
            if (move >= 0 && game.board[move]?.type === PIECES.KING && game.board[move].player === 1) {
                movesThatCapture.push([piece, move]);
            }
        }
    }
    if (movesThatCapture.length > 0) {
        const [from, to] = movesThatCapture[0];
        addChatMessage('ai', 'BLINKY: YOU\'RE GOING DOWN!');
        movePiece(from, to);
        return true;
    }
    
    // Third priority: Any capture
    const capturesAvailable = [];
    for (const piece of pieces) {
        const moves = getValidMoves(piece);
        for (const move of moves) {
            if (move >= 0 && game.board[move]?.player === 1) {
                capturesAvailable.push([piece, move]);
            }
        }
    }
    if (capturesAvailable.length > 0) {
        const [from, to] = capturesAvailable[Math.floor(Math.random() * capturesAvailable.length)];
        addChatMessage('ai', 'BLINKY: Take THIS!');
        movePiece(from, to);
        return true;
    }
    
    // Fourth priority: Summon or move to advance
    if (Math.random() < 0.6) {
        summonPiece();
        return true;
    }
    
    // Move aggressively forward
    const randomPiece = pieces[Math.floor(Math.random() * pieces.length)];
    const moves = getValidMoves(randomPiece);
    if (moves.length > 0) {
        const aggressiveMoves = moves.filter(m => m >= 0);
        if (aggressiveMoves.length > 0) {
            movePiece(randomPiece, aggressiveMoves[0]);
            return true;
        }
    }
    
    return false;
}

// STINKY: Unpredictable and risky - does random stuff
function stinkyMove() {
    const pieces = getPiecesForPlayer(2);
    if (pieces.length === 0) return false;
    
    // Sometimes risky escape
    if (Math.random() < 0.3) {
        const kingSquare = pieces.find(p => game.board[p].type === PIECES.KING);
        if (kingSquare !== undefined) {
            const escapeMoves = getValidMoves(kingSquare).filter(m => m < 0);
            if (escapeMoves.length > 0) {
                addChatMessage('ai', 'STINKY: YOLO!');
                movePiece(kingSquare, escapeMoves[0]);
                return true;
            }
        }
    }
    
    // Random chance to summon
    if (Math.random() < 0.7) {
        summonPiece();
        return true;
    }
    
    // Do something completely random
    const randomPiece = pieces[Math.floor(Math.random() * pieces.length)];
    const moves = getValidMoves(randomPiece);
    if (moves.length > 0) {
        const randomMove = moves[Math.floor(Math.random() * moves.length)];
        if (randomMove >= 0 || Math.random() < 0.4) { // Sometimes try escape even if unlikely
            movePiece(randomPiece, randomMove);
            return true;
        }
    }
    
    return false;
}

// INKY: A bit stupid - makes dumb moves
function inkyMove() {
    const pieces = getPiecesForPlayer(2);
    if (pieces.length === 0) return false;
    
    // Sometimes forget the goal and summon instead
    if (Math.random() < 0.5) {
        summonPiece();
        return true;
    }
    
    // Pick a random piece and do whatever
    const randomPiece = pieces[Math.floor(Math.random() * pieces.length)];
    const moves = getValidMoves(randomPiece);
    
    if (moves.length > 0) {
        // Only pick safe moves (not escape)
        const safeMoves = moves.filter(m => m >= 0);
        if (safeMoves.length > 0) {
            const move = safeMoves[Math.floor(Math.random() * safeMoves.length)];
            movePiece(randomPiece, move);
            return true;
        }
    }
    
    return false;
}

// CLYDE: Tries not to win - throws games on purpose
function clydeMove() {
    const pieces = getPiecesForPlayer(2);
    if (pieces.length === 0) return false;
    
    // Check if we COULD win - if so, DON'T
    const kingSquare = pieces.find(p => game.board[p].type === PIECES.KING);
    
    if (kingSquare !== undefined) {
        const escapeMoves = getValidMoves(kingSquare).filter(m => m < 0);
        const captureKingMoves = getValidMoves(kingSquare).filter(m => 
            m >= 0 && game.board[m]?.type === PIECES.KING && game.board[m].player === 1
        );
        
        // If we can win, deliberately don't
        if (escapeMoves.length > 0 || captureKingMoves.length > 0) {
            addChatMessage('ai', 'CLYDE: Nah, I\'ll just hang out...');
            // Just summon or do nothing
            summonPiece();
            return true;
        }
    }
    
    // Sometimes do nothing and just summon
    if (Math.random() < 0.4) {
        summonPiece();
        return true;
    }
    
    // Move in a non-threatening way
    const nonThreatening = [];
    for (const piece of pieces) {
        const moves = getValidMoves(piece);
        for (const move of moves) {
            // Avoid moves near enemy king
            if (move >= 0) {
                const enemyKing = game.board.findIndex(p => p?.type === PIECES.KING && p.player === 1);
                const distance = Math.abs(move - enemyKing);
                if (distance > 5) { // Stay away
                    nonThreatening.push([piece, move]);
                }
            }
        }
    }
    
    if (nonThreatening.length > 0) {
        const [from, to] = nonThreatening[Math.floor(Math.random() * nonThreatening.length)];
        movePiece(from, to);
        return true;
    }
    
    // Fallback: random move
    const randomPiece = pieces[Math.floor(Math.random() * pieces.length)];
    const moves = getValidMoves(randomPiece);
    if (moves.length > 0) {
        const safeMoves = moves.filter(m => m >= 0);
        if (safeMoves.length > 0) {
            movePiece(randomPiece, safeMoves[0]);
            return true;
        }
    }
    
    return false;
}

function getPiecesForPlayer(playerNum) {
    const pieces = [];
    for (let i = 0; i < 64; i++) {
        if (game.board[i]?.player === playerNum) {
            pieces.push(i);
        }
    }
    return pieces;
}
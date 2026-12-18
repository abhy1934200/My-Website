document.addEventListener("DOMContentLoaded", () => {
    const SQUARE_SIZE = 80;

    // Outer clipped window
    const layer = document.createElement("div");
    layer.id = "chess-bg-layer";

    // Inner sliding board holding both the squares and the pieces
    const board = document.createElement("div");
    board.id = "chess-sliding-board";
    layer.appendChild(board);
    document.body.prepend(layer);

    // Calculate visible grid dimensions so pieces spread across the whole screen
    const visibleWidth = Math.max(800, window.innerWidth - 260);
    const visibleHeight = Math.max(600, window.innerHeight);
    const maxCols = Math.floor(visibleWidth / SQUARE_SIZE);
    const maxRows = Math.floor(visibleHeight / SQUARE_SIZE);

    // Offset by +2 because #chess-sliding-board starts at top:-160px, left:-160px
    const minCol = 2;
    const minRow = 2;

    // Generate 12 pieces evenly spread across the full viewport on dark squares
    const symbols = ["♔", "♕", "♜", "♝", "♞", "♟", "♟", "♞", "♝", "♜", "♟", "♟"];
    const usedCoords = new Set();

    function getSpreadDarkSquare(index) {
        // Divide screen into left, center-left, center-right, and right zones
        const zones = [
            [0.05, 0.25],
            [0.25, 0.50],
            [0.50, 0.75],
            [0.75, 0.95]
        ];
        const zone = zones[index % zones.length];

        for (let attempt = 0; attempt < 50; attempt++) {
            const cRangeStart = minCol + Math.floor(maxCols * zone[0]);
            const cRangeEnd = Math.max(cRangeStart + 1, minCol + Math.floor(maxCols * zone[1]));
            let col = Math.floor(Math.random() * (cRangeEnd - cRangeStart)) + cRangeStart;
            let row = minRow + Math.floor(Math.random() * Math.max(4, maxRows - 1));

            // Keep strictly on dark squares (col + row is odd)
            if ((col + row) % 2 === 0) {
                col += 1;
            }

            const key = `${col},${row}`;
            if (!usedCoords.has(key)) {
                usedCoords.add(key);
                return { col, row };
            }
        }
        return { col: minCol + index, row: minRow + (index % 2) + 1 };
    }

    function setGridPos(el, col, row) {
        el.dataset.col = col;
        el.dataset.row = row;
        el.style.left = `${col * SQUARE_SIZE}px`;
        el.style.top = `${row * SQUARE_SIZE}px`;
    }

    function getPieceAt(col, row, exclude = null) {
        const allPieces = board.querySelectorAll(".bg-piece:not(.captured)");
        for (const p of allPieces) {
            if (p !== exclude && Number(p.dataset.col) === col && Number(p.dataset.row) === row) {
                return p;
            }
        }
        return null;
    }

    // Check that no pieces block a sliding path (Rook, Bishop, Queen)
    function isPathClear(fromCol, fromRow, toCol, toRow) {
        const stepCol = Math.sign(toCol - fromCol);
        const stepRow = Math.sign(toRow - fromRow);
        let currCol = fromCol + stepCol;
        let currRow = fromRow + stepRow;

        while (currCol !== toCol || currRow !== toRow) {
            if (getPieceAt(currCol, currRow)) {
                return false;
            }
            currCol += stepCol;
            currRow += stepRow;
        }
        return true;
    }

    // Standard chess movement validation
    function isValidMove(piece, fromCol, fromRow, toCol, toRow, targetPiece) {
        const dCol = toCol - fromCol;
        const dRow = toRow - fromRow;
        const absCol = Math.abs(dCol);
        const absRow = Math.abs(dRow);

        // Staying in the same spot is allowed (cancels drag)
        if (dCol === 0 && dRow === 0) return true;

        const symbol = piece.textContent;

        switch (symbol) {
            case "♔": // King: 1 square any direction
                return absCol <= 1 && absRow <= 1;

            case "♕": // Queen: straight or diagonal, unblocked
                if (dCol === 0 || dRow === 0 || absCol === absRow) {
                    return isPathClear(fromCol, fromRow, toCol, toRow);
                }
                return false;

            case "♜": // Rook: horizontal or vertical, unblocked
                if (dCol === 0 || dRow === 0) {
                    return isPathClear(fromCol, fromRow, toCol, toRow);
                }
                return false;

            case "♝": // Bishop: diagonal, unblocked
                if (absCol === absRow) {
                    return isPathClear(fromCol, fromRow, toCol, toRow);
                }
                return false;

            case "♞": // Knight: L-shape (can jump)
                return (absCol === 2 && absRow === 1) || (absCol === 1 && absRow === 2);

            case "♟": { // Pawn: forward 1 (or 2 if unmoved), capture 1 diagonally
                const hasMoved = piece.dataset.moved === "true";
                // Forward move (up the board = -row)
                if (dCol === 0 && !targetPiece) {
                    if (dRow === -1) return true;
                    if (!hasMoved && dRow === -2 && !getPieceAt(fromCol, fromRow - 1)) return true;
                }
                // Diagonal capture
                if (absCol === 1 && dRow === -1 && targetPiece) {
                    return true;
                }
                return false;
            }

            default:
                return true;
        }
    }

    symbols.forEach((symbol, index) => {
        const { col, row } = getSpreadDarkSquare(index);
        const piece = document.createElement("div");
        piece.className = "bg-piece";
        piece.textContent = symbol;
        piece.dataset.moved = "false";
        setGridPos(piece, col, row);

        let isDragging = false;
        let offsetX = 0;
        let offsetY = 0;
        let startCol = col;
        let startRow = row;

        piece.addEventListener("mousedown", (e) => {
            if (piece.classList.contains("captured")) return;
            isDragging = true;
            startCol = Number(piece.dataset.col);
            startRow = Number(piece.dataset.row);
            piece.classList.remove("settling", "invalid-move");
            piece.classList.add("dragging");

            const rect = piece.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;
        });

        document.addEventListener("mousemove", (e) => {
            if (!isDragging) return;
            const boardRect = board.getBoundingClientRect();
            const x = e.clientX - boardRect.left - offsetX;
            const y = e.clientY - boardRect.top - offsetY;
            piece.style.left = `${x}px`;
            piece.style.top = `${y}px`;
        });

        document.addEventListener("mouseup", () => {
            if (!isDragging) return;
            isDragging = false;
            piece.classList.remove("dragging");

            const currentLeft = parseFloat(piece.style.left);
            const currentTop = parseFloat(piece.style.top);
            const targetCol = Math.round(currentLeft / SQUARE_SIZE);
            const targetRow = Math.round(currentTop / SQUARE_SIZE);
            const targetPiece = getPieceAt(targetCol, targetRow, piece);

            if (!isValidMove(piece, startCol, startRow, targetCol, targetRow, targetPiece)) {
                // Illegal move -> snap back and shake
                setGridPos(piece, startCol, startRow);
                piece.classList.add("invalid-move");
                setTimeout(() => piece.classList.remove("invalid-move"), 300);
                return;
            }

            // Valid move! Capture if another piece is on the target square
            if (targetPiece && (targetCol !== startCol || targetRow !== startRow)) {
                targetPiece.classList.add("captured");
                setTimeout(() => targetPiece.remove(), 320);
            }

            if (targetCol !== startCol || targetRow !== startRow) {
                piece.dataset.moved = "true";
            }

            setGridPos(piece, targetCol, targetRow);
            piece.classList.add("settling");
            setTimeout(() => piece.classList.remove("settling"), 300);
        });

        board.appendChild(piece);
    });
});

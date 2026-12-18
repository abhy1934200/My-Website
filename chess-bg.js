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

    // 12 pieces scattered across dark squares
    const initialPieces = [
        { symbol: "♔", col: 2, row: 1 },
        { symbol: "♕", col: 4, row: 5 },
        { symbol: "♜", col: 7, row: 2 },
        { symbol: "♝", col: 9, row: 4 },
        { symbol: "♞", col: 3, row: 6 },
        { symbol: "♟", col: 6, row: 3 },
        { symbol: "♟", col: 1, row: 4 },
        { symbol: "♞", col: 8, row: 1 },
        { symbol: "♝", col: 5, row: 6 },
        { symbol: "♜", col: 10, row: 5 },
        { symbol: "♟", col: 11, row: 2 },
        { symbol: "♟", col: 4, row: 3 }
    ];

    // Helper to position a piece by grid coordinates
    function setGridPos(el, col, row) {
        el.dataset.col = col;
        el.dataset.row = row;
        el.style.left = `${col * SQUARE_SIZE}px`;
        el.style.top = `${row * SQUARE_SIZE}px`;
    }

    initialPieces.forEach(({ symbol, col, row }) => {
        const piece = document.createElement("div");
        piece.className = "bg-piece";
        piece.textContent = symbol;
        setGridPos(piece, col, row);

        let isDragging = false;
        let offsetX = 0;
        let offsetY = 0;

        piece.addEventListener("mousedown", (e) => {
            if (piece.classList.contains("captured")) return;
            isDragging = true;
            piece.classList.remove("settling");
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

            // Snap to the nearest 80x80 square
            const currentLeft = parseFloat(piece.style.left);
            const currentTop = parseFloat(piece.style.top);
            const targetCol = Math.round(currentLeft / SQUARE_SIZE);
            const targetRow = Math.round(currentTop / SQUARE_SIZE);

            // Check if another piece is already on that square -> CAPTURE it
            const allPieces = board.querySelectorAll(".bg-piece:not(.captured)");
            allPieces.forEach((other) => {
                if (
                    other !== piece &&
                    Number(other.dataset.col) === targetCol &&
                    Number(other.dataset.row) === targetRow
                ) {
                    other.classList.add("captured");
                    setTimeout(() => other.remove(), 320);
                }
            });

            // Drop and bounce into place
            setGridPos(piece, targetCol, targetRow);
            piece.classList.add("settling");
            setTimeout(() => piece.classList.remove("settling"), 300);
        });

        board.appendChild(piece);
    });
});

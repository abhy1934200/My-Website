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

    // 6 pieces placed strictly on dark squares (col + row is odd for dark squares here)
    const initialPieces = [
        { symbol: "♔", col: 2, row: 3 },
        { symbol: "♕", col: 4, row: 5 },
        { symbol: "♜", col: 7, row: 2 },
        { symbol: "♝", col: 9, row: 4 },
        { symbol: "♞", col: 3, row: 6 },
        { symbol: "♟", col: 6, row: 3 }
    ];

    initialPieces.forEach(({ symbol, col, row }) => {
        const piece = document.createElement("div");
        piece.className = "bg-piece";
        piece.textContent = symbol;

        piece.style.left = `${col * SQUARE_SIZE}px`;
        piece.style.top = `${row * SQUARE_SIZE}px`;

        let isDragging = false;
        let offsetX = 0;
        let offsetY = 0;

        piece.addEventListener("mousedown", (e) => {
            isDragging = true;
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

            // Snap squarely to the center of the nearest 80x80 square
            const currentLeft = parseFloat(piece.style.left);
            const currentTop = parseFloat(piece.style.top);
            const snappedX = Math.round(currentLeft / SQUARE_SIZE) * SQUARE_SIZE;
            const snappedY = Math.round(currentTop / SQUARE_SIZE) * SQUARE_SIZE;

            piece.style.left = `${snappedX}px`;
            piece.style.top = `${snappedY}px`;
        });

        board.appendChild(piece);
    });
});

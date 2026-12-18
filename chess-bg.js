document.addEventListener("DOMContentLoaded", () => {
    const SQUARE_SIZE = 80;

    // Create the background container
    const layer = document.createElement("div");
    layer.id = "chess-bg-layer";
    document.body.prepend(layer);

    // The 6 pieces placed on starting dark squares (col, row)
    const initialPieces = [
        { symbol: "♔", col: 1, row: 1 },
        { symbol: "♕", col: 3, row: 5 },
        { symbol: "♜", col: 6, row: 2 },
        { symbol: "♝", col: 8, row: 4 },
        { symbol: "♞", col: 2, row: 6 },
        { symbol: "♟", col: 5, row: 1 }
    ];

    initialPieces.forEach(({ symbol, col, row }) => {
        const piece = document.createElement("div");
        piece.className = "bg-piece";
        piece.textContent = symbol;

        // Place on grid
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
            const layerRect = layer.getBoundingClientRect();
            const x = e.clientX - layerRect.left - offsetX;
            const y = e.clientY - layerRect.top - offsetY;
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
            const snappedX = Math.round(currentLeft / SQUARE_SIZE) * SQUARE_SIZE;
            const snappedY = Math.round(currentTop / SQUARE_SIZE) * SQUARE_SIZE;

            piece.style.left = `${snappedX}px`;
            piece.style.top = `${snappedY}px`;
        });

        layer.appendChild(piece);
    });
});

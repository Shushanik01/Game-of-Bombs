let gridSize = 10;
let bombCount = 10;
let grid = [];
let gameState = 'playing';
let revealedCells = 0;
let flaggedCells = 0;
let flagMode = false;
let startTime = null;
let timer = null;

function startGame() {
    createGrid();
    placeBombs();
    calculateNumbers();
    renderGrid();
    updateUI();
    startTimer();
}

function createGrid() {
    grid = [];
    for (let i = 0; i < gridSize; i++) {
        grid[i] = [];
        for (let j = 0; j < gridSize; j++) {
            grid[i][j] = {
                isBomb: false,
                isRevealed: false,
                isFlagged: false,
                neighborBombs: 0,
                row: i,
                col: j
            };
        }
    }
}

function placeBombs() {
    let bombsPlaced = 0;
    while (bombsPlaced < bombCount) {
        let row = Math.floor(Math.random() * gridSize);
        let col = Math.floor(Math.random() * gridSize);
        
        if (!grid[row][col].isBomb) {
            grid[row][col].isBomb = true;
            bombsPlaced++;
        }
    }
}

function calculateNumbers() {
    for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
            if (!grid[row][col].isBomb) {
                grid[row][col].neighborBombs = countNeighborBombs(row, col);
            }
        }
    }
}


function countNeighborBombs(row, col) {
    let count = 0;
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            let newRow = row + i;
            let newCol = col + j;
            
            if (isValidCell(newRow, newCol) && grid[newRow][newCol].isBomb) {
                count++;
            }
        }
    }
    return count;
}

function isValidCell(row, col) {
    return row >= 0 && row < gridSize && col >= 0 && col < gridSize;
}

function renderGrid() {
    let gameGrid = document.getElementById('game-grid');
    gameGrid.innerHTML = '';
    
    for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
            let cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = row;
            cell.dataset.col = col;
            
        
            cell.addEventListener('click', function(e) {
                cellClick(e);
            });
            
            
            cell.addEventListener('contextmenu', function(e) {
                rightClick(e);
            });
            
            gameGrid.appendChild(cell);
        }
    }
}

function cellClick(event) {
    if (gameState !== 'playing') return;
    
    let row = parseInt(event.target.dataset.row);
    let col = parseInt(event.target.dataset.col);
    let cell = grid[row][col];
    
    if (cell.isFlagged) return;

    if (flagMode) {
        toggleFlag(row, col);
        return;
    }

    revealCell(row, col);
}

function rightClick(event) {
    event.preventDefault();
    if (gameState !== 'playing') return;
    
    let row = parseInt(event.target.dataset.row);
    let col = parseInt(event.target.dataset.col);
    
    toggleFlag(row, col);
}


function toggleFlag(row, col) {
    let cell = grid[row][col];
    if (cell.isRevealed) return;

    cell.isFlagged = !cell.isFlagged;
    
    if (cell.isFlagged) {
        flaggedCells++;
    } else {
        flaggedCells--;
    }
    
    updateCellDisplay(row, col);
    updateUI();
}

function revealCell(row, col) {
    let cell = grid[row][col];
    if (cell.isRevealed || cell.isFlagged) return;

    cell.isRevealed = true;
    revealedCells++;

    if (cell.isBomb) {
        gameOver(false);
        return;
    }

    if (cell.neighborBombs === 0) {
        revealNeighbors(row, col);
    }

    updateCellDisplay(row, col);
    checkWinCondition();
}

function revealNeighbors(row, col) {
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            let newRow = row + i;
            let newCol = col + j;
            
            if (isValidCell(newRow, newCol)) {
                revealCell(newRow, newCol);
            }
        }
    }
}

function updateCellDisplay(row, col) {
    let cellElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    let cell = grid[row][col];

    cellElement.className = 'cell';

    if (cell.isFlagged) {
        cellElement.classList.add('flagged');
        cellElement.textContent = '';
    } else if (cell.isRevealed) {
        cellElement.classList.add('revealed');
        
        if (cell.isBomb) {
            cellElement.classList.add('bomb');
            cellElement.textContent = '💣';
        } else if (cell.neighborBombs > 0) {
            cellElement.textContent = cell.neighborBombs;
            cellElement.classList.add(`number-${cell.neighborBombs}`);
        } else {
            cellElement.classList.add('safe');
            cellElement.textContent = '';
        }
    } else {
        cellElement.textContent = '';
    }
}

function checkWinCondition() {
    let totalCells = gridSize * gridSize;
    if (revealedCells === totalCells - bombCount) {
        gameOver(true);
    }
}

function gameOver(won) {
    if (won) {
        gameState = 'won';
    } else {
        gameState = 'lost';
    }
    
    stopTimer();

    if (!won) {
        for (let row = 0; row < gridSize; row++) {
            for (let col = 0; col < gridSize; col++) {
                if (grid[row][col].isBomb) {
                    grid[row][col].isRevealed = true;
                    updateCellDisplay(row, col);
                }
            }
        }
    }

    showGameOverDialog(won);
}

function showGameOverDialog(won) {
    let gameOverDiv = document.getElementById('game-over');
    let resultTitle = document.getElementById('game-result');
    let resultMessage = document.getElementById('game-message');

    if (won) {
        resultTitle.textContent = '🎉 Դուք հաղթեցիք! 🎉';
        resultTitle.className = 'win';
        resultMessage.textContent = `Շնորհավորություններ! Դուք հաղթեցիք ${getElapsedTime()} վայրկյանում:`;
    } else {
        resultTitle.textContent = '💥 Խաղի Վերջ 💥';
        resultTitle.className = 'lose';
        resultMessage.textContent = 'Դուք բոմբի վրա կանգնեցիք: Փորձեք նորից!';
    }

    gameOverDiv.style.display = 'flex';
}

function startTimer() {
    startTime = Date.now();
    timer = setInterval(function() {
        if (gameState === 'playing') {
            updateTimer();
        }
    }, 100);
}

function stopTimer() {
    if (timer) {
        clearInterval(timer);
    }
}

function updateTimer() {
    let elapsed = getElapsedTime();
    document.getElementById('timer').textContent = elapsed.toString().padStart(3, '0');
}

function getElapsedTime() {
    return Math.floor((Date.now() - startTime) / 1000);
}

function updateUI() {
    document.getElementById('bomb-count').textContent = bombCount;
    document.getElementById('flag-count').textContent = flaggedCells;
}

function startNewGame() {
    gameState = 'playing';
    revealedCells = 0;
    flaggedCells = 0;
    stopTimer();
    document.getElementById('game-over').style.display = 'none';
    startGame();
}


function toggleFlagMode() {
    flagMode = !flagMode;
    let flagModeSpan = document.getElementById('flag-mode');
    
    if (flagMode) {
        flagModeSpan.textContent = 'Միացված';
    } else {
        flagModeSpan.textContent = 'Անջատված';
    }
}


document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
});

window.onload = function() {
    startGame();
};
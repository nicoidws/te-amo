// ========== CONFIGURACIÓN DEL JUEGO ==========
const gameConfig = {
    totalPairs: 8,
    cardSymbols: ['💕', '💖', '💗', '💝', '💘', '💓', '💞', '🥰'],
    matchDelay: 1000,
    messageDisplayTime: 2000
};

// ========== ESTADO DEL JUEGO ==========
let gameState = {
    cards: [],
    flippedCards: [],
    matchedPairs: 0,
    moves: 0,
    isProcessing: false,
    timer: 0,
    timerInterval: null,
    gameStarted: false
};

// ========== MENSAJES MOTIVACIONALES ==========
const loveMessages = [
    '¡Excelente! 💕',
    '¡Muy bien mi amor! 💖',
    '¡Eres increíble! ✨',
    '¡Perfecta pareja! 💝',
    '¡Sigue así amor! 💘',
    '¡Maravilloso! 🌟',
    '¡Eres la mejor! 💗',
    '¡Te amo! ❤️'
];

// ========== ELEMENTOS DEL DOM ==========
const elements = {
    startScreen: document.getElementById('start-screen'),
    gameScreen: document.getElementById('game-screen'),
    victoryScreen: document.getElementById('victory-screen'),
    startButton: document.getElementById('start-button'),
    restartButton: document.getElementById('restart-button'),
    playAgainButton: document.getElementById('play-again-button'),
    gameBoard: document.getElementById('game-board'),
    movesCount: document.getElementById('moves-count'),
    pairsCount: document.getElementById('pairs-count'),
    timer: document.getElementById('timer'),
    gameMessages: document.getElementById('game-messages'),
    finalTime: document.getElementById('final-time'),
    finalMoves: document.getElementById('final-moves'),
    heartsContainer: document.getElementById('hearts-container'),
    audioToggle: document.getElementById('audio-toggle'),
    backgroundMusic: document.getElementById('background-music')
};

// ========== INICIALIZACIÓN ==========
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    createBackgroundHearts();
    initializeAudio();
});

function initializeEventListeners() {
    elements.startButton.addEventListener('click', startGame);
    elements.restartButton.addEventListener('click', restartGame);
    elements.playAgainButton.addEventListener('click', restartGame);
    elements.audioToggle.addEventListener('click', toggleAudio);
}

// ========== FUNCIONES PRINCIPALES DEL JUEGO ==========

function startGame() {
    switchScreen('game');
    initializeGame();
    createGameBoard();
    startTimer();
}

function initializeGame() {
    gameState = {
        cards: [],
        flippedCards: [],
        matchedPairs: 0,
        moves: 0,
        isProcessing: false,
        timer: 0,
        timerInterval: null,
        gameStarted: true
    };
    updateUI();
}

function createGameBoard() {
    // Crear array de cartas (cada símbolo dos veces)
    const symbols = [...gameConfig.cardSymbols, ...gameConfig.cardSymbols];
    
    // Mezclar cartas
    const shuffledSymbols = shuffleArray(symbols);
    
    // Crear elementos de carta
    elements.gameBoard.innerHTML = '';
    shuffledSymbols.forEach((symbol, index) => {
        const card = createCardElement(symbol, index);
        elements.gameBoard.appendChild(card);
        gameState.cards.push({
            element: card,
            symbol: symbol,
            isFlipped: false,
            isMatched: false
        });
    });
}

function createCardElement(symbol, index) {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.index = index;
    
    const cardFront = document.createElement('div');
    cardFront.className = 'card-face card-front';
    cardFront.textContent = symbol;
    
    const cardBack = document.createElement('div');
    cardBack.className = 'card-face card-back';
    
    card.appendChild(cardFront);
    card.appendChild(cardBack);
    
    card.addEventListener('click', () => handleCardClick(index));
    
    return card;
}

function handleCardClick(index) {
    const card = gameState.cards[index];
    
    // Verificar si se puede voltear la carta
    if (gameState.isProcessing || 
        card.isFlipped || 
        card.isMatched || 
        gameState.flippedCards.length >= 2) {
        return;
    }
    
    // Voltear carta
    flipCard(card);
    gameState.flippedCards.push(card);
    
    // Si hay dos cartas volteadas, verificar coincidencia
    if (gameState.flippedCards.length === 2) {
        gameState.moves++;
        updateUI();
        checkMatch();
    }
}

function flipCard(card) {
    card.isFlipped = true;
    card.element.classList.add('flipped');
}

function unflipCard(card) {
    card.isFlipped = false;
    card.element.classList.remove('flipped');
}

function checkMatch() {
    gameState.isProcessing = true;
    const [card1, card2] = gameState.flippedCards;
    
    if (card1.symbol === card2.symbol) {
        // ¡Coincidencia!
        setTimeout(() => {
            handleMatch(card1, card2);
        }, gameConfig.matchDelay);
    } else {
        // No coinciden
        setTimeout(() => {
            unflipCard(card1);
            unflipCard(card2);
            gameState.flippedCards = [];
            gameState.isProcessing = false;
        }, gameConfig.matchDelay);
    }
}

function handleMatch(card1, card2) {
    card1.isMatched = true;
    card2.isMatched = true;
    card1.element.classList.add('matched');
    card2.element.classList.add('matched');
    
    gameState.matchedPairs++;
    gameState.flippedCards = [];
    gameState.isProcessing = false;
    
    updateUI();
    showRandomMessage();
    createMatchHearts(card1.element);
    createMatchHearts(card2.element);
    
    // Verificar si ganó
    if (gameState.matchedPairs === gameConfig.totalPairs) {
        setTimeout(() => {
            endGame();
        }, 1000);
    }
}

function endGame() {
    stopTimer();
    elements.finalTime.textContent = formatTime(gameState.timer);
    elements.finalMoves.textContent = gameState.moves;
    
    // Crear explosión de corazones
    createVictoryHearts();
    
    setTimeout(() => {
        switchScreen('victory');
    }, 500);
}

function restartGame() {
    stopTimer();
    elements.gameMessages.innerHTML = '';
    switchScreen('game');
    initializeGame();
    createGameBoard();
    startTimer();
}

// ========== FUNCIONES DE UI ==========

function updateUI() {
    elements.movesCount.textContent = gameState.moves;
    elements.pairsCount.textContent = `${gameState.matchedPairs}/${gameConfig.totalPairs}`;
    elements.timer.textContent = formatTime(gameState.timer);
}

function switchScreen(screenName) {
    elements.startScreen.classList.remove('active');
    elements.gameScreen.classList.remove('active');
    elements.victoryScreen.classList.remove('active');
    
    if (screenName === 'start') {
        elements.startScreen.classList.add('active');
    } else if (screenName === 'game') {
        elements.gameScreen.classList.add('active');
    } else if (screenName === 'victory') {
        elements.victoryScreen.classList.add('active');
    }
}

function showRandomMessage() {
    const message = loveMessages[Math.floor(Math.random() * loveMessages.length)];
    const messageElement = document.createElement('div');
    messageElement.className = 'message';
    messageElement.textContent = message;
    
    elements.gameMessages.innerHTML = '';
    elements.gameMessages.appendChild(messageElement);
    
    setTimeout(() => {
        messageElement.style.opacity = '0';
        setTimeout(() => {
            if (elements.gameMessages.contains(messageElement)) {
                elements.gameMessages.removeChild(messageElement);
            }
        }, 500);
    }, gameConfig.messageDisplayTime);
}

// ========== TEMPORIZADOR ==========

function startTimer() {
    gameState.timer = 0;
    updateUI();
    gameState.timerInterval = setInterval(() => {
        gameState.timer++;
        updateUI();
    }, 1000);
}

function stopTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// ========== EFECTOS DE PARTÍCULAS ==========

function createBackgroundHearts() {
    setInterval(() => {
        if (Math.random() > 0.7) {
            const heart = createHeartParticle();
            elements.heartsContainer.appendChild(heart);
            
            setTimeout(() => {
                if (elements.heartsContainer.contains(heart)) {
                    elements.heartsContainer.removeChild(heart);
                }
            }, 4000);
        }
    }, 300);
}

function createHeartParticle() {
    const heart = document.createElement('div');
    heart.className = 'heart-particle';
    heart.textContent = ['❤️', '💕', '💖', '💗'][Math.floor(Math.random() * 4)];
    heart.style.left = Math.random() * 100 + '%';
    heart.style.animationDuration = (2 + Math.random() * 2) + 's';
    heart.style.animationDelay = Math.random() * 2 + 's';
    return heart;
}

function createMatchHearts(cardElement) {
    const rect = cardElement.getBoundingClientRect();
    const numHearts = 5;
    
    for (let i = 0; i < numHearts; i++) {
        const heart = document.createElement('div');
        heart.textContent = '❤️❤️❤️';
        heart.style.position = 'fixed';
        heart.style.left = rect.left + rect.width / 2 + 'px';
        heart.style.top = rect.top + rect.height / 2 + 'px';
        heart.style.fontSize = '20px';
        heart.style.pointerEvents = 'none';
        heart.style.zIndex = '1000';
        heart.style.transition = 'all 1s ease-out';
        
        document.body.appendChild(heart);
        
        setTimeout(() => {
            const angle = (Math.PI * 2 * i) / numHearts;
            const distance = 50 + Math.random() * 50;
            heart.style.transform = `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) scale(1.5)`;
            heart.style.opacity = '0';
        }, 10);
        
        setTimeout(() => {
            if (document.body.contains(heart)) {
                document.body.removeChild(heart);
            }
        }, 1000);
    }
}

function createVictoryHearts() {
    const numHearts = 30;
    
    for (let i = 0; i < numHearts; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.textContent = ['❤️', '💕', '💖', '💗', '💝', '💘'][Math.floor(Math.random() * 6)];
            heart.style.position = 'fixed';
            heart.style.left = Math.random() * 100 + '%';
            heart.style.top = '100%';
            heart.style.fontSize = (20 + Math.random() * 20) + 'px';
            heart.style.pointerEvents = 'none';
            heart.style.zIndex = '1000';
            heart.style.transition = 'all 2s ease-out';
            
            document.body.appendChild(heart);
            
            setTimeout(() => {
                heart.style.top = '-10%';
                heart.style.transform = `rotate(${Math.random() * 360}deg) scale(1.5)`;
                heart.style.opacity = '0';
            }, 10);
            
            setTimeout(() => {
                if (document.body.contains(heart)) {
                    document.body.removeChild(heart);
                }
            }, 2000);
        }, i * 50);
    }
}

// ========== UTILIDADES ==========

function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

// ========== CONTROL DE AUDIO ==========

function initializeAudio() {
    // Configurar volumen inicial
    elements.backgroundMusic.volume = 0.3;
    
    // Intentar reproducir automáticamente (algunos navegadores lo permiten)
    const playPromise = elements.backgroundMusic.play();
    
    if (playPromise !== undefined) {
        playPromise
            .then(() => {
                // Reproducción exitosa
                elements.audioToggle.classList.add('playing');
                updateAudioIcon(false);
            })
            .catch((error) => {
                // Auto-play bloqueado, requerirá interacción del usuario
                console.log('Auto-play bloqueado. El usuario debe iniciar la música manualmente.');
                updateAudioIcon(true);
            });
    }
}

function toggleAudio() {
    if (elements.backgroundMusic.paused) {
        // Reproducir música
        elements.backgroundMusic.play()
            .then(() => {
                elements.audioToggle.classList.add('playing');
                updateAudioIcon(false);
            })
            .catch((error) => {
                console.error('Error al reproducir audio:', error);
            });
    } else {
        // Pausar música
        elements.backgroundMusic.pause();
        elements.audioToggle.classList.remove('playing');
        updateAudioIcon(true);
    }
}

function updateAudioIcon(isMuted) {
    const icon = elements.audioToggle.querySelector('.audio-icon');
    if (isMuted) {
        icon.textContent = '🔇';
        elements.audioToggle.classList.add('muted');
    } else {
        icon.textContent = '🔊';
        elements.audioToggle.classList.remove('muted');
    }
}

// Asegurar que la música continúe en diferentes navegadores
elements.backgroundMusic.addEventListener('ended', () => {
    elements.backgroundMusic.currentTime = 0;
    elements.backgroundMusic.play();
});

// Manejar errores de carga de audio
elements.backgroundMusic.addEventListener('error', (e) => {
    console.error('Error al cargar el audio:', e);
    elements.audioToggle.style.display = 'none'; // Ocultar control si hay error
});

// ========== MANEJO DE VISIBILIDAD ==========

document.addEventListener('visibilitychange', () => {
    if (document.hidden && gameState.gameStarted && gameState.timerInterval) {
        // Pausar el timer cuando la pestaña no está visible
        stopTimer();
    } else if (!document.hidden && gameState.gameStarted && !gameState.timerInterval) {
        // Reanudar el timer cuando la pestaña vuelve a estar visible
        startTimer();
    }
});

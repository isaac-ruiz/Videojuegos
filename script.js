document.addEventListener("DOMContentLoaded", () => {
    // --- LÓGICA PARA MOSTRAR BLOQUES ---
    const hiddenElements = document.querySelectorAll('.hidden');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
            }
        });
    });
    hiddenElements.forEach((el) => observer.observe(el));
    
    // --- LÓGICA DEL MINI-JUEGO ---
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const startBtn = document.getElementById('startGameBtn');
    const overlay = document.getElementById('game-overlay');
    const messageEl = document.getElementById('game-message');

    let player, collectibles, enemies, score, gameActive;

    const PIECE_COLORS = ['#3498db', '#f1c40f', '#e67e22', '#e74c3c', '#2ecc71'];
    const PIECE_TEXT = ['Idea', 'Plan', 'Código', 'Test', 'Patch'];

    function init() {
        player = {
            x: canvas.width / 2 - 15,
            y: canvas.height / 2 - 15,
            width: 30,
            height: 30,
            speed: 5,
            dx: 0,
            dy: 0
        };

        collectibles = [];
        for (let i = 0; i < 5; i++) {
            collectibles.push({
                x: Math.random() * (canvas.width - 20),
                y: Math.random() * (canvas.height - 30),
                width: 70,
                height: 30,
                color: PIECE_COLORS[i],
                text: PIECE_TEXT[i]
            });
        }

        enemies = [];
        const enemyTypes = ['sleep', 'party', 'phone'];
        for (let i = 0; i < 3; i++) {
            enemies.push({
                x: Math.random() * (canvas.width - 30),
                y: Math.random() * (canvas.height - 30),
                width: 30,
                height: 30,
                speed: 0.8 + Math.random() * 0.5, // Velocidad de seguimiento
                type: enemyTypes[i]
            });
        }

        score = 0;

        // Asegurarse de que el juego se detenga si ya estaba corriendo
        if (gameActive === false) {
            gameActive = true;
            update();
            return;
        }

        gameActive = true;
        overlay.style.display = 'none';
        update();
    }

    function drawPlayer() {
        ctx.fillStyle = '#e0e0e0';
        ctx.fillRect(player.x, player.y, player.width, player.height);
    }

    function drawCollectibles() {
        collectibles.forEach(piece => {
            // Dibuja el rectángulo
            ctx.fillStyle = piece.color;
            ctx.fillRect(piece.x, piece.y, piece.width, piece.height); 

            // Dibuja el texto centrado
            ctx.fillStyle = '#121212'; 
            ctx.font = '16px Roboto';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(piece.text, piece.x + piece.width / 2, piece.y + piece.height / 2); 
        });

        // Añade un efecto de brillo a la siguiente pieza a recolectar
        if (collectibles.length > 0) {
            const nextPiece = collectibles[0];
            ctx.globalAlpha = 0.5 + Math.sin(Date.now() / 200) * 0.5; // Efecto pulsante
            ctx.strokeStyle = nextPiece.color;
            ctx.lineWidth = 4;
            ctx.strokeRect(nextPiece.x, nextPiece.y, nextPiece.width, nextPiece.height);
            ctx.globalAlpha = 1.0;
        }
    }

    function drawEnemies() {
        enemies.forEach(enemy => {
            ctx.font = '20px Roboto';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            switch (enemy.type) {
                case 'sleep':
                    // Dibuja una burbuja de sueño
                    ctx.fillStyle = '#ecf0f1';
                    ctx.beginPath();
                    ctx.arc(enemy.x + 15, enemy.y + 15, 15, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#34495e';
                    ctx.font = '14px Roboto';
                    ctx.fillText('Zzz', enemy.x + 15, enemy.y + 15);
                    break;
                case 'party':
                    // Dibuja un cono de fiesta
                    ctx.fillStyle = '#9b59b6';
                    ctx.beginPath();
                    ctx.moveTo(enemy.x + 15, enemy.y);
                    ctx.lineTo(enemy.x + 5, enemy.y + 30);
                    ctx.lineTo(enemy.x + 25, enemy.y + 30);
                    ctx.closePath();
                    ctx.fill();
                    // Confeti
                    ctx.fillStyle = '#f1c40f';
                    ctx.fillRect(enemy.x - 5, enemy.y + 5, 5, 5);
                    ctx.fillStyle = '#e74c3c';
                    ctx.fillRect(enemy.x + 28, enemy.y + 15, 5, 5);
                    break;
                case 'phone':
                    // Dibuja un celular
                    ctx.fillStyle = '#34495e'; // Carcasa
                    ctx.beginPath();
                    ctx.roundRect(enemy.x, enemy.y, 28, 40, 5);
                    ctx.fill();
                    ctx.fillStyle = '#3498db'; // Pantalla
                    ctx.fillRect(enemy.x + 3, enemy.y + 3, 22, 28);
                    ctx.fillStyle = '#ecf0f1'; // Botón
                    ctx.beginPath();
                    ctx.arc(enemy.x + 14, enemy.y + 35, 3, 0, Math.PI * 2);
                    ctx.fill();
                    break;
            }
        });
    }

    function drawScore() {
        ctx.fillStyle = '#fff';
        ctx.font = '20px Roboto';
        ctx.textAlign = 'center';
        ctx.fillText(`Piezas: ${score}/5`, canvas.width / 2, 30);
    }

    function movePlayer() {
        player.x += player.dx;
        player.y += player.dy;

        // Detección de bordes
        if (player.x < 0) player.x = 0;
        if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
        if (player.y < 0) player.y = 0;
        if (player.y + player.height > canvas.height) player.y = canvas.height - player.height;
    }

    function moveEnemies() {
        enemies.forEach(enemy => {
            // Lógica de seguimiento
            const vecX = (player.x + player.width / 2) - (enemy.x + enemy.width / 2);
            const vecY = (player.y + player.height / 2) - (enemy.y + enemy.height / 2);
            const dist = Math.sqrt(vecX * vecX + vecY * vecY);

            if (dist > 0) {
                enemy.x += (vecX / dist) * enemy.speed;
                enemy.y += (vecY / dist) * enemy.speed;
            }
        });
    }

    function checkCollisions() {
        // --- Lógica de recolección secuencial ---
        if (collectibles.length > 0) {
            const nextPiece = collectibles[0]; // El objetivo es siempre el primer elemento del array
            if (
                player.x < nextPiece.x + nextPiece.width &&
                player.x + player.width > nextPiece.x &&
                player.y < nextPiece.y + nextPiece.height &&
                player.y + player.height > nextPiece.y
            ) {
                collectibles.shift(); // Elimina el primer elemento del array
                score++;
            }
        }
        // --- Fin de la lógica secuencial ---

        // Colisión con enemigos
        enemies.forEach(enemy => {
            if (
                player.x < enemy.x + enemy.width &&
                player.x + player.width > enemy.x &&
                player.y < enemy.y + enemy.height &&
                player.y + player.height > enemy.y
            ) {
                gameActive = false;
                messageEl.textContent = '¡Te has distraído!';
                startBtn.textContent = 'Intentar de Nuevo';
                overlay.style.display = 'flex';
            }
        });
    }

    function update() {
        if (!gameActive) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        drawPlayer();
        drawCollectibles();
        drawEnemies();
        drawScore();
        movePlayer();
        moveEnemies();
        checkCollisions();

        if (score === 5) {
            gameActive = false;
            messageEl.textContent = '¡Juego Creado!';
            startBtn.textContent = 'Jugar de Nuevo';
            overlay.style.display = 'flex';
        }

        requestAnimationFrame(update);
    }

    function move(e) {
        if (e.key === 'ArrowRight' || e.key === 'd') player.dx = player.speed;
        else if (e.key === 'ArrowLeft' || e.key === 'a') player.dx = -player.speed;
        else if (e.key === 'ArrowUp' || e.key === 'w') player.dy = -player.speed;
        else if (e.key === 'ArrowDown' || e.key === 's') player.dy = player.speed;
    }

    function stop(e) {
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'ArrowLeft' || e.key === 'a') {
            player.dx = 0;
        }
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'ArrowDown' || e.key === 's') {
            player.dy = 0;
        }
    }

    startBtn.addEventListener('click', init);
    document.addEventListener('keydown', move);
    document.addEventListener('keyup', stop);
});
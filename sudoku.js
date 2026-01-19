const grid = document.getElementById('grid');
        const status = document.getElementById('status');
        const timerDisplay = document.getElementById('timer');
        
        const tableroInicial = [
            5,3,0, 0,7,0, 0,0,0,
            6,0,0, 1,9,5, 0,0,0,
            0,9,8, 0,0,0, 0,6,0,
            8,0,0, 0,6,0, 0,0,3,
            4,0,0, 8,0,3, 0,0,1,
            7,0,0, 0,2,0, 0,0,6,
            0,6,0, 0,0,0, 2,8,0,
            0,0,0, 4,1,9, 0,0,5,
            0,0,0, 0,8,0, 0,7,9
        ];

        let segundos = 0;
        let timerInterval = null;
        let juegoIniciado = false;

        function iniciarTimer() {
            if (!juegoIniciado) {
                juegoIniciado = true;
                timerInterval = setInterval(() => {
                    segundos++;
                    let m = Math.floor(segundos / 60).toString().padStart(2, '0');
                    let s = (segundos % 60).toString().padStart(2, '0');
                    timerDisplay.innerText = `${m}:${s}`;
                }, 1000);
            }
        }

        function detenerTimer() {
            clearInterval(timerInterval);
        }

        function crearTablero() {
            grid.innerHTML = '';
            grid.classList.remove('board-success');
            timerDisplay.classList.remove('timer-win');
            timerDisplay.innerText = "00:00";
            segundos = 0;
            juegoIniciado = false;
            detenerTimer();

            tableroInicial.forEach((num, i) => {
                const input = document.createElement('input');
                input.type = 'text';
                input.className = 'cell';
                input.maxLength = 1;

                if (num !== 0) {
                    input.value = num;
                    input.classList.add('fixed');
                    input.readOnly = true;
                } else {
                    input.addEventListener('input', (e) => {
                        iniciarTimer(); // El tiempo empieza al escribir
                        e.target.value = e.target.value.replace(/[^1-9]/g, '');
                        e.target.classList.remove('invalid');
                    });
                }
                grid.appendChild(input);
            });
            status.innerText = "¡Mucha suerte!";
        }

        function validarPartida() {
            const inputs = document.querySelectorAll('.cell');
            let matriz = [];
            for (let i = 0; i < 9; i++) {
                let fila = [];
                for (let j = 0; j < 9; j++) {
                    let v = inputs[i * 9 + j].value;
                    fila.push(v === "" ? 0 : parseInt(v));
                }
                matriz.push(fila);
            }

            let error = false;
            inputs.forEach(i => i.classList.remove('invalid'));

            for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                    const num = matriz[r][c];
                    if (num === 0) error = true;
                    else {
                        matriz[r][c] = 0;
                        if (!isValid(matriz, r, c, num)) {
                            inputs[r * 9 + c].classList.add('invalid');
                            error = true;
                        }
                        matriz[r][c] = num;
                    }
                }
            }

            if (!error) {
                detenerTimer();
                status.innerText = "¡SUDOKU COMPLETADO!";
                status.style.color = "#22c55e";
                grid.classList.add('board-success');
                timerDisplay.classList.add('timer-win');
            } else {
                status.innerText = "Revisa los errores en rojo.";
                status.style.color = "#ef4444";
            }
        }

        // Lógica Backtracking
        function isValid(b, r, c, n) {
            for (let i = 0; i < 9; i++) {
                if (b[r][i] === n || b[i][c] === n) return false;
                if (b[3*Math.floor(r/3)+Math.floor(i/3)][3*Math.floor(c/3)+i%3] === n) return false;
            }
            return true;
        }

        function solve(board) {
            for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                    if (board[r][c] === 0) {
                        for (let n = 1; n <= 9; n++) {
                            if (isValid(board, r, c, n)) {
                                board[r][c] = n;
                                if (solve(board)) return true;
                                board[r][c] = 0;
                            }
                        }
                        return false;
                    }
                }
            }
            return true;
        }

        function resolverAutomatico() {
            detenerTimer();
            let matriz = [];
            const inputs = document.querySelectorAll('.cell');
            for (let i = 0; i < 9; i++) {
                let f = [];
                for (let j = 0; j < 9; j++) f.push(inputs[i*9+j].classList.contains('fixed') ? parseInt(inputs[i*9+j].value) : 0);
                matriz.push(f);
            }
            if (solve(matriz)) {
                inputs.forEach((input, i) => {
                    input.value = matriz[Math.floor(i/9)][i%9];
                    input.classList.remove('invalid');
                });
                validarPartida();
            }
        }

        function nuevaPartida() { crearTablero(); }
        window.onload = crearTablero;
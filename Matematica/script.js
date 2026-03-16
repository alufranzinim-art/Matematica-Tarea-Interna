let solucionesTotales = [];
let solucionesUnicas = [];
let indiceActual = 0;

function ejecutarSimulacion() {
    const n = parseInt(document.getElementById('inputN').value);
    solucionesTotales = [];
    solucionesUnicas = [];
    
    const t0 = performance.now();
    resolver(Array.from({length: n}, () => Array(n).fill(0)), 0, n);
    const t1 = performance.now();

    document.getElementById('resultado_panel').style.display = "block";
    actualizarTabla(n, (t1 - t0).toFixed(2));
    
    if (solucionesTotales.length > 0) {
        dibujarTablero(solucionesTotales[0], n);
    }
}

function resolver(tablero, col, n) {
    if (col >= n) {
        const nuevaSol = tablero.map(f => [...f]);
        solucionesTotales.push(nuevaSol);
        if (!esSimetrica(nuevaSol, n)) {
            solucionesUnicas.push(nuevaSol);
        }
        return;
    }
    for (let i = 0; i < n; i++) {
        if (esSeguro(tablero, i, col, n)) {
            tablero[i][col] = 1;
            resolver(tablero, col + 1, n);
            tablero[i][col] = 0;
        }
    }
}

function esSeguro(tablero, fila, col, n) {
    for (let i = 0; i < col; i++) if (tablero[fila][i] === 1) return false;
    for (let i=fila, j=col; i>=0 && j>=0; i--, j--) if (tablero[i][j] === 1) return false;
    for (let i=fila, j=col; j>=0 && i<n; i++, j--) if (tablero[i][j] === 1) return false;
    return true;
}

function esSimetrica(tablero, n) {
    for (let unica of solucionesUnicas) {
        const simetrias = generarSimetrias(unica, n);
        const sTablero = JSON.stringify(tablero);
        if (simetrias.some(s => JSON.stringify(s) === sTablero)) return true;
    }
    return false;
}

function generarSimetrias(t, n) {
    let sim = [];
    let curr = t;
    for (let i = 0; i < 4; i++) {
        curr = rotar(curr, n);
        sim.push(curr);
        sim.push(espejar(curr, n));
    }
    return sim;
}

function rotar(t, n) {
    let res = Array.from({length: n}, () => Array(n).fill(0));
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) res[c][n-1-r] = t[r][c];
    return res;
}

function espejar(t, n) {
    return t.map(fila => [...fila].reverse());
}

function actualizarTabla(n, ms) {
    const comb = calcularnCr(n * n, n);
    
    const pTotal = ((solucionesTotales.length / comb) * 100).toFixed(15);
    const pUnica = ((solucionesUnicas.length / comb) * 100).toFixed(15);
    
    const ratio = solucionesUnicas.length > 0 ? (solucionesTotales.length / solucionesUnicas.length).toFixed(2) : 0;
    
    const fila = document.getElementById('cuerpoTabla').insertRow(0);
    fila.innerHTML = `
        <td><b>${n}x${n}</b></td>
        <td>${solucionesTotales.length} / ${solucionesUnicas.length}</td>
        <td>${pTotal}%</td>
        <td class="highlight">${pUnica}%</td>
        <td>${ratio}</td>
        <td>${ms} ms</td>
    `;
    
    document.getElementById('totalSol').innerText = solucionesTotales.length;
    document.getElementById('numSol').innerText = solucionesTotales.length > 0 ? 1 : 0;
}

function calcularnCr(n, r) {
    let res = 1;
    for (let i = 1; i <= r; i++) res = res * (n - i + 1) / i;
    return Math.round(res);
}

function dibujarTablero(matriz, n) {
    const contenedor = document.getElementById('tablero');
    contenedor.innerHTML = '';
    const size = n > 12 ? 25 : 40;
    contenedor.style.gridTemplateColumns = `repeat(${n}, ${size}px)`;
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            const celda = document.createElement('div');
            celda.className = `celda ${(i + j) % 2 === 0 ? 'blanca' : 'negra'}`;
            celda.style.width = size + "px"; celda.style.height = size + "px";
            celda.innerHTML = matriz[i][j] === 1 ? '♛' : '';
            contenedor.appendChild(celda);
        }
    }
}

function cambiarSolucion(p) {
    if (solucionesTotales.length === 0) return;
    const n = parseInt(document.getElementById('inputN').value);
    indiceActual = (indiceActual + p + solucionesTotales.length) % solucionesTotales.length;
    document.getElementById('numSol').innerText = indiceActual + 1;
    dibujarTablero(solucionesTotales[indiceActual], n);
}
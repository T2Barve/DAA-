const ROWS = 20;
const COLS = 20;

let masterGrid = [];
let startNode = null;
let endNode = null;
let isLocked = false;
let isDrawingWalls = false;
let isDrawingWeights = false;

// Chart Instances
let timeChartInst = null;
let nodesChartInst = null;
const algos = ["bfs", "dfs", "dijkstra", "astar"];

// DOM Elements
const runAllBtn = document.getElementById("runAllBtn");
const smartModeBtn = document.getElementById("smartModeBtn");
const failCaseBtn = document.getElementById("failCaseBtn");
const resetPathsBtn = document.getElementById("resetPathsBtn");
const resetBoardBtn = document.getElementById("resetBoardBtn");
const randomTrafficBtn = document.getElementById("randomTrafficBtn");

const resultsBody = document.getElementById("resultsBody");
const conclusionBox = document.getElementById("conclusionBox");
const chartsContainer = document.getElementById("chartsContainer");
const exportWordBtn = document.getElementById("exportWordBtn");
const exportImgBtn = document.getElementById("exportImgBtn");

const speedSlider = document.getElementById("speedSlider");
const speedValue = document.getElementById("speedValue");
const drawWeightSlider = document.getElementById("drawWeightSlider");
const drawWeightValue = document.getElementById("drawWeightValue");

// Initialization
function initGrids() {
    masterGrid = [];
    startNode = null;
    endNode = null;

    algos.forEach(a => {
        let g = document.getElementById(`grid-${a}`);
        g.innerHTML = "";
        g.style.gridTemplateColumns = `repeat(${COLS}, var(--cell-size))`;
        g.style.gridTemplateRows = `repeat(${ROWS}, var(--cell-size))`;
    });

    for (let r = 0; r < ROWS; r++) {
        let currentRow = [];
        for (let c = 0; c < COLS; c++) {
            let nodeObj = { r, c, isStart: false, isEnd: false, isWall: false, weight: 1 };
            currentRow.push(nodeObj);
            
            algos.forEach(a => {
                let cell = document.createElement("div");
                cell.className = "cell";
                cell.id = `cell-${a}-${r}-${c}`;
                
                cell.addEventListener("mousedown", (e) => handleMouseDown(e, r, c));
                cell.addEventListener("mouseenter", (e) => handleMouseEnter(e, r, c));
                cell.addEventListener("mouseup", () => handleMouseUp());
                
                document.getElementById(`grid-${a}`).appendChild(cell);
            });
        }
        masterGrid.push(currentRow);
    }
}

// Global UI synchronization
function syncCellDOM(r, c) {
    let node = masterGrid[r][c];
    algos.forEach(a => {
        let cell = document.getElementById(`cell-${a}-${r}-${c}`);
        cell.className = "cell"; // Reset
        
        if (node.isStart) cell.classList.add("start");
        else if (node.isEnd) cell.classList.add("end");
        else if (node.isWall) cell.classList.add("wall");
        else if (node.weight > 1) {
            cell.innerText = node.weight;
            if(node.weight <= 3) cell.classList.add("traffic-low");
            else if(node.weight <= 6) cell.classList.add("traffic-med");
            else cell.classList.add("traffic-high");
        } else {
            cell.innerText = "";
        }
    });
}

// Interactions
function handleMouseDown(e, r, c) {
    if (isLocked) return;
    e.preventDefault();
    let node = masterGrid[r][c];
    if (node.isWall) {
        node.isWall = false;
        syncCellDOM(r, c);
        return;
    }
    
    if (!startNode) {
        startNode = node; node.isStart = true; syncCellDOM(r, c);
    } else if (!endNode && node !== startNode) {
        endNode = node; node.isEnd = true; syncCellDOM(r, c);
    } else if (node !== startNode && node !== endNode) {
        if (e.shiftKey) { isDrawingWeights = true; toggleWeight(r, c); }
        else { isDrawingWalls = true; toggleWall(r, c); }
    }
}

function handleMouseEnter(e, r, c) {
    if (isLocked) return;
    if (isDrawingWalls && !e.shiftKey) toggleWall(r, c);
    else if (isDrawingWeights || (isDrawingWalls && e.shiftKey)) toggleWeight(r, c);
}

function handleMouseUp() {
    isDrawingWalls = false;
    isDrawingWeights = false;
}

function toggleWall(r, c) {
    let node = masterGrid[r][c];
    if (node.isStart || node.isEnd || node.weight > 1) return;
    node.isWall = true;
    syncCellDOM(r, c);
}

function toggleWeight(r, c) {
    let node = masterGrid[r][c];
    if (node.isStart || node.isEnd || node.isWall) return;
    node.weight = parseInt(drawWeightSlider.value);
    syncCellDOM(r, c);
}

// Sliders Listeners
speedSlider.addEventListener("input", (e) => {
    let val = e.target.value;
    speedValue.innerText = val < 30 ? "Slow" : (val < 70 ? "Normal" : "Fast");
});

drawWeightSlider.addEventListener("input", (e) => {
    let val = e.target.value;
    let label = val <= 3 ? "Low" : (val <= 6 ? "Medium" : "High");
    drawWeightValue.innerText = `${val} (${label})`;
});

// Board Reset Logic
function clearPaths() {
    if (isLocked) return;
    algos.forEach(a => {
        document.getElementById(`stat-visited-${a}`).innerText = "0";
        document.getElementById(`stat-cost-${a}`).innerText = "0";
        document.getElementById(`stat-steps-${a}`).innerText = "0";
    });
    for(let r=0; r<ROWS; r++){
        for(let c=0; c<COLS; c++){
            syncCellDOM(r, c);
        }
    }
    resultsBody.innerHTML = `<tr class="empty-state"><td colspan="5">Run algorithms to view analysis</td></tr>`;
    conclusionBox.style.display = 'none';
    chartsContainer.style.display = 'none';
}

function resetBoard() {
    if (isLocked) return;
    initGrids();
    clearPaths();
}

function generateRandomTraffic() {
    if (isLocked) return;
    for(let r=0; r<ROWS; r++){
        for(let c=0; c<COLS; c++){
            let n = masterGrid[r][c];
            if(!n.isStart && !n.isEnd && !n.isWall && Math.random() < 0.3) {
                n.weight = Math.floor(Math.random() * 9) + 2; // 2 to 10
                syncCellDOM(r, c);
            }
        }
    }
}

// Copy logical grid for isolated algorithmic simulation
function getIsolatedGridMap() {
    let isolated = [];
    for(let r=0; r<ROWS; r++){
        let row = [];
        for(let c=0; c<COLS; c++){
            row.push({...masterGrid[r][c], isVisited: false, previousNode: null, distance: Infinity, f: Infinity, g: Infinity, h: 0});
        }
        isolated.push(row);
    }
    return isolated;
}

function getNeighbors(node, gridObj) {
    const n = []; const { r, c } = node;
    if (r > 0) n.push(gridObj[r - 1][c]);
    if (c < COLS - 1) n.push(gridObj[r][c + 1]);
    if (r < ROWS - 1) n.push(gridObj[r + 1][c]);
    if (c > 0) n.push(gridObj[r][c - 1]);
    return n.filter(x => !x.isWall);
}

function getPath(endNode) {
    let p = []; let curr = endNode;
    while(curr !== null) { p.unshift(curr); curr = curr.previousNode; }
    return p.length > 1 ? p : [];
}

// ------ ALGORITHMS ------

// BFS ignores edge weight differences. It purely calculates path length by jump count.
function simulateBFS() {
    let g = getIsolatedGridMap();
    let start = g[startNode.r][startNode.c];
    let end = g[endNode.r][endNode.c];
    let visited = []; let queue = [start]; start.isVisited = true;
    
    let t0 = performance.now();
    while (queue.length > 0) {
        let curr = queue.shift();
        visited.push(curr);
        if (curr === end) break;
        
        for (let n of getNeighbors(curr, g)) {
            if (!n.isVisited) {
                n.isVisited = true; n.previousNode = curr; queue.push(n);
            }
        }
    }
    return { visited, path: getPath(end), time: Math.max(0.1, performance.now() - t0) };
}

function simulateDFS() {
    let g = getIsolatedGridMap();
    let start = g[startNode.r][startNode.c];
    let end = g[endNode.r][endNode.c];
    let visited = []; let stack = [start]; start.isVisited = true;
    
    let t0 = performance.now();
    while (stack.length > 0) {
        let curr = stack.pop();
        if (!visited.includes(curr)) visited.push(curr);
        if (curr === end) break;
        
        let nbrs = getNeighbors(curr, g);
        for (let i = nbrs.length - 1; i >= 0; i--) {
            if (!nbrs[i].isVisited) {
                nbrs[i].isVisited = true; nbrs[i].previousNode = curr; stack.push(nbrs[i]);
            }
        }
    }
    return { visited, path: getPath(end), time: Math.max(0.1, performance.now() - t0) };
}

function simulateDijkstra() {
    let g = getIsolatedGridMap();
    let start = g[startNode.r][startNode.c];
    let end = g[endNode.r][endNode.c];
    let visited = []; start.distance = 0;
    let unvisited = g.flat().filter(n => !n.isWall);
    
    let t0 = performance.now();
    while (unvisited.length > 0) {
        unvisited.sort((a, b) => a.distance - b.distance);
        let curr = unvisited.shift();
        if (curr.distance === Infinity) break;
        
        curr.isVisited = true; visited.push(curr);
        if (curr === end) break;
        
        for (let n of getNeighbors(curr, g)) {
            let alt = curr.distance + n.weight; 
            if (alt < n.distance) { n.distance = alt; n.previousNode = curr; }
        }
    }
    return { visited, path: getPath(end), time: Math.max(0.1, performance.now() - t0) };
}

function simulateAStar() {
    let g = getIsolatedGridMap();
    let start = g[startNode.r][startNode.c];
    let end = g[endNode.r][endNode.c];
    let visited = []; let openSet = [start];
    start.g = 0; start.h = Math.abs(start.r - end.r) + Math.abs(start.c - end.c); start.f = start.h;

    let t0 = performance.now();
    while (openSet.length > 0) {
        openSet.sort((a, b) => a.f - b.f);
        let curr = openSet.shift();
        curr.isVisited = true; visited.push(curr);
        if (curr === end) break;
        
        for (let n of getNeighbors(curr, g)) {
            if (n.isVisited) continue;
            let tempG = curr.g + n.weight;
            let better = false;
            
            if (!openSet.includes(n)) { openSet.push(n); better = true; }
            else if (tempG < n.g) { better = true; }
            
            if (better) {
                n.previousNode = curr; n.g = tempG;
                n.h = Math.abs(n.r - end.r) + Math.abs(n.c - end.c); n.f = n.g + n.h;
            }
        }
    }
    return { visited, path: getPath(end), time: Math.max(0.1, performance.now() - t0) };
}

// Concurrent Animation Engine
async function delay() {
    let waitTime = 101 - parseInt(speedSlider.value);
    return new Promise(r => setTimeout(r, waitTime));
}

async function animateAlgorithmStream(algoKey, visited, path) {
    let cost = 0;
    
    // Animate Visited
    for (let i = 0; i < visited.length; i++) {
        let node = visited[i];
        if (!node.isStart && !node.isEnd) {
            document.getElementById(`cell-${algoKey}-${node.r}-${node.c}`).classList.add("visited");
            // Live Stats
            document.getElementById(`stat-visited-${algoKey}`).innerText = i + 1;
        }
        await delay();
    }
    
    // Animate Path
    for (let i = 0; i < path.length; i++) {
        let node = path[i];
        if (!node.isStart && !node.isEnd) {
            document.getElementById(`cell-${algoKey}-${node.r}-${node.c}`).classList.add("path");
        }
        cost += node.isStart ? 0 : node.weight;
        document.getElementById(`stat-cost-${algoKey}`).innerText = cost;
        document.getElementById(`stat-steps-${algoKey}`).innerText = i + 1;
        await delay();
    }
}

// Orchestrator
async function runAllAlgorithms() {
    if (!startNode || !endNode) return showToast("Set Start and End explicitly!");
    isLocked = true; clearPaths(); resultsBody.innerHTML = ""; setButtonsDisabled(true);
    
    showToast("Simultaneously calculating & analyzing arrays...");
    
    // Execute logic sequentially in JS, but virtually simultaneous (fractions of ms)
    let rBfs = simulateBFS();
    let rDfs = simulateDFS();
    let rDij = simulateDijkstra();
    let rAst = simulateAStar();
    
    let simData = [
        { key: "bfs", name: "BFS", res: rBfs },
        { key: "dfs", name: "DFS", res: rDfs },
        { key: "dijkstra", name: "Dijkstra", res: rDij },
        { key: "astar", name: "A*", res: rAst }
    ];
    
    // Run visual stream sequentially if requested, but simultaneous fits "Show 4 grids simultaneously and each runs independently" better.
    let animPromises = simData.map(d => animateAlgorithmStream(d.key, d.res.visited, d.res.path));
    await Promise.all(animPromises);
    
    // Consolidate Results table
    let tableResults = [];
    simData.forEach(d => {
        let trueCost = 0;
        if(d.res.path.length > 0) d.res.path.forEach(n => trueCost += (n.isStart ? 0 : n.weight));
        
        let row = {
            name: d.name,
            time: d.res.time,
            pathLength: d.res.path.length > 0 ? (d.res.path.length - 1) : "Failed",
            visited: d.res.visited.length,
            cost: d.res.path.length > 0 ? trueCost : "Failed",
            rawVisited: d.res.visited.length,
            rawCost: trueCost
        };
        tableResults.push(row);
        appendHtmlRow(row);
    });
    
    highlightWinner(tableResults);
    renderCharts(tableResults);
    conclusionBox.style.display = "block";
    showToast("Analysis Complete!");
    isLocked = false; setButtonsDisabled(false);
}

async function runFailCase() {
    if(isLocked) return;
    initGrids();
    
    // FIX: clear all existing node states from being start/end manually overriding
    masterGrid.flat().forEach(n => { n.isStart = false; n.isEnd = false; });
    
    startNode = masterGrid[9][2]; startNode.isStart = true;
    endNode = masterGrid[9][17]; endNode.isEnd = true;
    
    // Create a strict blocker with one gap
    for(let c=5; c<15; c++) {
        masterGrid[5][c].isWall = true;
        masterGrid[13][c].isWall = true;
    }
    masterGrid[6][5].isWall = true; masterGrid[7][5].isWall = true; masterGrid[8][5].isWall = true; 
    masterGrid[10][5].isWall = true; masterGrid[11][5].isWall = true; masterGrid[12][5].isWall = true;
    masterGrid[6][14].isWall = true; masterGrid[7][14].isWall = true; masterGrid[8][14].isWall = true; 
    masterGrid[10][14].isWall = true; masterGrid[11][14].isWall = true; masterGrid[12][14].isWall = true;
    
    // Create heavy traffic right in the middle (the straight path)
    for(let c=6; c<14; c++) {
        masterGrid[9][c].weight = 10;
        masterGrid[8][c].weight = 10;
        masterGrid[10][c].weight = 10;
    }
    
    // Provide a long traffic-free detour around the top & bottom
    for(let c=6; c<14; c++) {
        masterGrid[6][c].weight = 1; // Unweighted detour
        masterGrid[12][c].weight = 1;
    }
    
    syncAll();
    showToast("Loaded: Short path has severe traffic. Dijkstra/A* will find the detour.");
}

function syncAll() {
    for(let r=0; r<ROWS; r++) for(let c=0; c<COLS; c++) syncCellDOM(r, c);
}

// UI Results formatting
function appendHtmlRow(r) {
    let tr = document.createElement("tr");
    tr.id = `row-${r.name.replace('*', 's')}`;
    tr.innerHTML = `<td><strong>${r.name}</strong></td><td>${r.time.toFixed(3)} ms</td><td>${r.pathLength}</td><td>${r.visited}</td><td>${r.cost}</td>`;
    resultsBody.appendChild(tr);
}

function highlightWinner(results) {
    let valid = results.filter(r => r.cost !== "Failed");
    if(valid.length === 0) return;
    valid.sort((a,b) => {
        if(a.cost === b.cost) {
            return a.rawVisited - b.rawVisited;
        }
        return a.rawCost - b.rawCost; 
    });
    let w = valid[0];
    let domRow = document.getElementById(`row-${w.name.replace('*', 's')}`);
    if(domRow) domRow.classList.add("winner");
}

function renderCharts(res) {
    chartsContainer.style.display = "flex";
    let labels = res.map(r => r.name);
    let times = res.map(r => r.time);
    let visits = res.map(r => r.rawVisited);
    let bg = ['#3b82f6','#ef4444','#10b981','#8b5cf6'];
    
    let tCtx = document.getElementById('timeChart').getContext('2d');
    if(timeChartInst) timeChartInst.destroy();
    timeChartInst = new Chart(tCtx, {
        type: 'bar',
        data: { labels: labels, datasets: [{ label: 'Execution Time (ms)', data: times, backgroundColor: bg }] },
        options: { plugins: { legend: { labels: { color: '#fff'} } }, scales: { y: { ticks: { color: '#94a3b8' } }, x: { ticks: { color: '#94a3b8' } } } }
    });

    let nCtx = document.getElementById('nodesChart').getContext('2d');
    if(nodesChartInst) nodesChartInst.destroy();
    nodesChartInst = new Chart(nCtx, {
        type: 'bar',
        data: { labels: labels, datasets: [{ label: 'Nodes Scanned', data: visits, backgroundColor: bg }] },
        options: { plugins: { legend: { labels: { color: '#fff'} } }, scales: { y: { ticks: { color: '#94a3b8' } }, x: { ticks: { color: '#94a3b8' } } } }
    });
}

function setButtonsDisabled(state) {
    runAllBtn.disabled = state; smartModeBtn.disabled = state;
    resetPathsBtn.disabled = state; resetBoardBtn.disabled = state;
    randomTrafficBtn.disabled = state; failCaseBtn.disabled = state;
}

function showToast(msg) {
    const t = document.getElementById("toast"); t.innerText = msg;
    t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 3000);
}

// Quick smart mode logic for one off run
async function runSmartMode() {
    if(!startNode || !endNode) return showToast("Set Start/End");
    let hasW = masterGrid.flat().some(n => n.weight > 1);
    let numWall = masterGrid.flat().filter(n => n.isWall).length;
    let target = hasW ? "dijkstra" : (numWall > 50 ? "astar" : "bfs");
    showToast(`🧠 Smart Mode Selection: ${target.toUpperCase()}`);
    
    isLocked = true; clearPaths();
    let sim;
    if(target === "dijkstra") sim = simulateDijkstra();
    else if(target === "astar") sim = simulateAStar();
    else sim = simulateBFS();
    
    await animateAlgorithmStream(target, sim.visited, sim.path);
    isLocked = false;
}

// Exports
exportWordBtn.addEventListener("click", () => {
    let content = document.getElementById("analysis-section").innerHTML;
    let tableStyles = `
        <style>
            table { border-collapse: collapse; width: 100%; border: 1px solid black; }
            th, td { border: 1px solid black; padding: 8px; text-align: center; }
            th { background-color: #f2f2f2; }
            .winner { background-color: #d4edda; }
        </style>
    `;
    let header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'>" + tableStyles + "</head><body><h1>Intelligent Pathfinding Results</h1>";
    let footer = "</body></html>";
    // Strip Canvas outputs
    let cleanContent = content.replace(/<canvas\b[^<]*(?:(?!<\/canvas>)<[^<]*)*<\/canvas>/gi, "<p>[Charts excluded in text format]</p>");
    let blob = new Blob(['\ufeff', header + cleanContent + footer], { type: 'application/msword' });
    let a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "Algorithms_Analysis.doc";
    a.click();
});

exportImgBtn.addEventListener("click", () => {
    showToast("Capturing Image...");
    html2canvas(document.getElementById("report-content"), { scale: 2, useCORS: true, backgroundColor: "#0f172a" }).then(canvas => {
        let a = document.getElementById("downloadAnchorElem");
        a.href = canvas.toDataURL("image/jpeg", 0.95);
        a.download = "Pathfinding_Snapshot.jpg";
        a.click();
    });
});

// Binds
runAllBtn.addEventListener("click", runAllAlgorithms);
smartModeBtn.addEventListener("click", runSmartMode);
failCaseBtn.addEventListener("click", runFailCase);
resetPathsBtn.addEventListener("click", clearPaths);
resetBoardBtn.addEventListener("click", resetBoard);
randomTrafficBtn.addEventListener("click", generateRandomTraffic);

window.onload = initGrids;
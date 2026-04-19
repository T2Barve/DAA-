# Intelligent Pathfinding & Real-Time Traffic Optimization System

A professional, visual web-based environment designed to run and mathematically contrast the performance of fundamental graph traversal algorithms (`BFS`, `DFS`, `Dijkstra`, and `A*`) within complex weighted (traffic) grids dynamically.

Built natively using pure HTML, CSS, and vanilla JavaScript without external dependencies (excluding Chart.js for visualization and HTML2Canvas for imaging).

![Demo Preview](preview.jpg) *(Include a screenshot here later!)*

## 🌟 Core Features

- **Concurrent Multi-Algorithm Execution:** Visualize Breadth-First Search, Depth-First Search, Dijkstra's Algorithm, and A* Search simultaneously racing on 4 side-by-side matrices seamlessly keeping exact state.
- **Real-Time Traffic System:** Go beyond simple maze barriers. You can manually paint 'Traffic' weights onto grid nodes (ranging from 1-10) using `Shift + Click`. Dijkstra and A* correctly interpret and route around these mathematical penalty chokepoints.
- **Fail Case Visualization:** Click **"Test Weighted Scenario"** to dynamically spawn a pre-configured architecture explicitly constructed to force unweighted algorithms (BFS) into costly bottlenecks while cost-aware algorithms detour optimally.
- **Live Performance Extraction:** Underneath each matrix, real-time metrics enumerate: Nodes Visited, Accrued Path Cost, and Exact Steps Taken dynamically.
- **Analytics & Export Dashboard:** 
  - Generates comprehensive Chart.js comparison visualizations analyzing Execution Time (ms) vs. Node Expansion.
  - One-click native exports to **Microsoft Word (.doc)** formatted tables and **High-Resolution JPEGs** for direct academic Viva submission!

## ⚙️ How to Run

Because this is a pure Vanilla JS frontend application, there are no build steps, Node packages, or Python dependencies required!

1. Clone or download this repository.
2. Double-click on `index.html` to open it in any modern web browser.
3. Done! 

_(Note: Only Image export might encounter localized CORS issues without a standard HTTP server depending on your strict browser rules. Simply run a basic `python -m http.server` if needed for image extraction)._

## 🎮 Interface Controls

- **Left-Click:** Place `Start` Node $\rightarrow$ Place `End` Node $\rightarrow$ Paint solid impenetrable `Obstacle Walls`.
- **Shift + Click (or Drag):** Paint weighted traffic paths referencing the variable Weight Slider.
- **Run All:** Fires all 4 algorithms simultaneously across exactly matching coordinate grids to mathematically contrast the visual results natively.
- **Smart Mode:** The system automatically analyzes the geometric matrix structure and selects the mathematically optimal algorithm to deploy based on traffic density and wall counts.

## 🧠 Algorithmic Implementations Tested

* **Breadth-First Search (BFS):** Unweighted $O(V+E)$ baseline guaranteeing shortest physical steps, but absolutely failing upon cost-penalties.
* **Depth-First Search (DFS):** Naive branch exhaustion rendering non-optimal geometric conclusions.
* **Dijkstra's Algorithm:** Baseline Greedy configuration $O((V+E)\log V)$ perfectly isolating overall matrix costs to guarantee shortest penalty trajectories.
* **A* Search Algorithm:** Heavily optimized Dijkstra configuration incorporating custom Manhattan Heuristics targeting the goal vector rapidly instead of purely expanding outward evenly.

---
**Course:** Design and Analysis of Algorithms (DAA)
**Author:** T2Barve

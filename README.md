# 🚀 3SVK Season 4 Workspace — Team `stars` (ID-6)

Welcome to the official **3SVK National Research & Cloud Innovation Challenge Season 4** submission repository for **Team `stars`**.

## 👥 Team Roster & Details
- **Team Name:** `stars`
- **Institution:** Annamacharya Institute of Technology and Sciences, Rajampet
- **Team Leader:** Nadendla Mahammad Abbas (B.Tech CSE, 3rd Year)
- **GitHub Profile:** [https://github.com/nadendlamahammadabbas](https://github.com/nadendlamahammadabbas)

---

## 🌌 Project: Lunar Terra (3D Planetary Reconnaissance & Habitability Platform)

**Project Lunar Terra** is a cloud-native, full-stack 3D planetary exploration and habitability assessment platform supporting **Moon (Luna)**, **Mars**, **Earth**, **Mercury**, and **Venus**. It combines Three.js / React Three Fiber 3D simulations, pole-clamped 50 km square NASA/USGS WMTS swaths, 10 coordinate-only environmental physics parameters, a 3-epoch temporal evolution strip, a $0.05^\circ$ L1/L2 spatial cache, and a hazard-first habitability & biosignature tracker.

---

## 📁 Repository Structure

- [`paper.md`](./paper.md) — Full technical research paper (architecture, mathematical models, empirical benchmarks, and references)
- [`/src/`](./src/) — Full-stack source code, Docker configuration, tests, and benchmark suite:
  - [`/src/backend/`](./src/backend/) — Node.js + Express REST API, JWT rotation, SQLite/PostgreSQL dual-mode persistence, planetary physics & habitability services (`17/17` tests passing)
  - [`/src/frontend/`](./src/frontend/) — React 18 + Three.js (`@react-three/fiber`) + GSAP + Tailwind CSS UI (`3/3` Vitest tests passing, clean Vite build)
  - [`/src/benchmarks/`](./src/benchmarks/) — Reproducible benchmark & asset generation scripts (`evaluate_models.mjs`, `generate_assets.mjs`, `benchmark_results.json`)
  - [`/src/Dockerfile`](./src/Dockerfile) & [`/src/docker-compose.yml`](./src/docker-compose.yml) — Containerized cloud deployment configuration
- [`/assets/`](./assets/) — Vector architecture diagram and empirical benchmark plots referenced in `paper.md`:
  - `system_architecture.svg`
  - `spatial_cache_latency.svg`
  - `sustainability_by_latitude.svg`
  - `meridian_convergence.svg`

---

## 📊 Key Verified Results

- **Automated Test Suites:** **20/20 passing** (`17/17` backend integration tests + `3/3` frontend Vitest unit tests)
- **3-Tier $0.05^\circ$ Spatial Cache Speedup:** **5,326.53×** faster on L1 memory hits (`0.0014 ms` mean) vs. cold computation (`7.4902 ms` mean), and **43.85×** faster on L2 SQLite hits (`0.1708 ms` mean)
- **Habitability Ordering Invariant:** **100% (10/10)** compliance placing non-living exclusion zones strictly above viable habitat candidates across all 5 celestial bodies

---

## 🚀 Quickstart & Reproduction

### 1. Backend Setup & Tests
```bash
cd src/backend
cp .env.example .env
npm install
npm test        # Runs 17 integration tests
npm run dev     # Starts API server on port 5000
```

### 2. Frontend Setup, Tests & Build
```bash
cd src/frontend
cp .env.example .env
npm install
npm test        # Runs 3 Vitest unit tests
npm run build   # Builds production bundle
npm run dev     # Starts Vite dev server on port 5173
```

### 3. Re-run Scientific Benchmarks & Regenerate Plots
```bash
cd src/benchmarks
node evaluate_models.mjs
node generate_assets.mjs
```

### 4. Containerized Deployment (Docker)
```bash
cd src
docker compose up --build
```

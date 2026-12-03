# Project Lunar Terra: A Cloud-Native 3D Planetary Reconnaissance, Spatial-Caching, and Habitability Assessment Platform

**Event:** 3SVK National Research & Cloud Innovation Challenge — Season 4  
**Team:** Team `stars` (ID-6)  
**Author:** Nadendla Mahammad Abbas (B.Tech CSE, 3rd Year — Team Leader)  
**Institution:** Annamacharya Institute of Technology and Sciences, Rajampet  
**Repository:** `3SVK-Research/Season-4-Team-stars-ID-6`

---

## Abstract

Planning robotic traverses, in-situ resource utilization (ISRU), and human outpost siting across extraterrestrial bodies requires synthesizing heterogeneous orbital imagery, thermal inertia models, ionizing radiation budgets, and geotechnical hazard assessments into a unified operational interface. Existing planetary GIS portals often separate raw Web Map Tile Service (WMTS) viewers from environmental physics engines, impose high query latency on repeated regional lookups, or obscure hostile exclusion zones beneath optimistic suitability averages.

We present **Project Lunar Terra**, a full-stack, cloud-native 3D planetary reconnaissance and habitability assessment platform supporting **Moon (Luna)**, **Mars**, **Earth**, **Mercury**, and **Venus**. The system introduces: (1) a coordinate-only preprocessing pipeline (`PlanetaryMetricsService`) that derives 10 mandatory environmental parameters and 6 mission-readiness metrics solely from $(\phi, \lambda)$ without manual data entry; (2) a pole-clamped 50 km square swath projection (`NasaImageryService`) preserving a strict `1:1` aspect ratio across all five planetary radii; (3) a two-tier $0.05^\circ$ spatial caching architecture (`CacheService`) backed by an L1 in-memory store and L2 dual-mode PostgreSQL/SQLite persistence; and (4) a hazard-first habitability engine (`HabitabilityService`) that enforces a strict ordering invariant placing non-living exclusion zones ahead of viable habitats and astrobiological biosignature trackers. Empirical evaluation across 45 latitude-body combinations, 600 cache latency probes, and 20 automated integration and unit tests demonstrates **5,326.53×** L1 speedup over cold computation ($0.0014\text{ ms}$ vs. $7.4902\text{ ms}$ mean), **100% (10/10)** habitability hazard-ordering invariant compliance, and **20/20** passing backend and frontend tests.

**Keywords:** Planetary Reconnaissance, Spatial Caching, Habitability Assessment, NASA/USGS WMTS, Cloud-Native Architecture, Three.js, Astrobiology Telemetry.

---

## 1. Introduction & Problem Statement

Extraterrestrial mission planning—spanning NASA's Artemis lunar south pole architecture, Mars Sample Return, and comparative planetology—faces three recurring software engineering and scientific usability bottlenecks:

1. **Fragmented Multi-Body Telemetry:** Researchers must query separate portals (e.g., LRO QuickMap, Mars Trek, EOSDIS Worldview) to correlate orbital imagery with thermal, radiation, and regolith properties.
2. **Coordinate-to-Swath Distortion at High Latitudes:** Naive equirectangular bounding boxes collapse or distort at polar latitudes ($\lvert\phi\rvert \ge 70^\circ$), where high-priority targets such as Shackleton Crater and lunar Peaks of Eternal Light reside.
3. **Hazard Masking in Suitability Scores:** Aggregated habitability scores can mask lethal micro-environments (e.g., unshielded $1.42\text{ mSv/day}$ solar particle event zones or $38^\circ$ scree slopes) if hostile sectors are not explicitly surfaced before viable habitat candidates.

**Project Lunar Terra** addresses these challenges through an integrated React 18 + Three.js (`@react-three/fiber`) + Node.js/Express + PostgreSQL/SQLite platform. Users authenticate through a hardened JWT rotation gateway, navigate a 3D orbital observatory, and inspect any coordinate $(\phi, \lambda)$ across five celestial bodies with deterministic provenance tagging (`MEASURED` vs. `MODELED`).

---

## 2. Related Work & Planetary Data Foundations

Project Lunar Terra aligns its telemetry schemas and WMTS tile endpoints with established NASA and USGS planetary reconnaissance datasets:

| Celestial Body | Primary Mission / Instrument | WMTS / Telemetry Basis | Resolution |
| :--- | :--- | :--- | :--- |
| **Moon (Luna)** | LRO (LROC WAC, Diviner, CRaTER), LADEE, ALSEP | `LRO_WAC_Mosaic_Global_303P` | $100\text{ m/px}$ |
| **Mars** | MRO (CTX), Viking MDIM 2.1, Curiosity SAM / RAD | `Mars_Viking_MDIM21_ClrMosaic_global_232m` | $232\text{ m/px}$ |
| **Earth** | Terra & Aqua / Suomi NPP (MODIS, VIIRS) | `MODIS_Terra_CorrectedReflectance_TrueColor` | $250\text{ m/px}$ |
| **Mercury** | MESSENGER (MDIS Global Mosaic) | `Mercury_MESSENGER_MDIS_Basemap_BDR_Mosaic_Global_166m` | $166\text{ m/px}$ |
| **Venus** | Magellan Orbiter (SAR F-MAP) | `Venus_Magellan_Radar_Color_Global_75m` | $75\text{ m/px}$ |

Unlike static Earth-only analog catalogs, Project Lunar Terra couples real-time coordinate-driven physics preprocessing with a multi-epoch temporal strip (`-5 Yr Archive`, `Present Day`, and `+5 Yr AI-Simulated Projection`) and a strict non-living-first habitability subdivision.

---

## 3. Cloud-Native System Architecture

The system follows a decoupled three-tier architecture designed for containerized cloud deployment (`src/Dockerfile`, `src/docker-compose.yml`) and horizontal API scaling.

![System Architecture](./assets/system_architecture.svg)

### 3.1 Frontend Presentation & 3D Simulation Layer (`src/frontend/`)
- **3D Cover & Orbital Command Bridge:** Built with React 18, Three.js (`r160`), `@react-three/fiber`, and GSAP (`3.15`). Features a procedural 3,800-particle starfield, looping launch/satellite telemetry animation, and a 6-theme HUD cycle (*Launch*, *Landing*, *Exploring*, *Rover Mobility*, *Soil Chemistry*, *Geology*).
- **Glassmorphism Authentication:** `backdrop-filter: blur(24px)` modal communicating with `/api/auth` for registration, login, and token refresh.
- **50 km Square Map & Multi-Planet Explorer:** Renders a strict `1:1` orbital swath centered on a pulsing red beacon (`#FF3B30`), paired with the 10-parameter telemetry grid, 3-epoch timeline modal, habitability sector list, and the static *Customize* multi-planet module.

### 3.2 Backend API & Service Layer (`src/backend/`)
- **Security & Auth Pipeline:** Bcrypt password hashing (cost factor 12), short-lived JWT access tokens, `httpOnly` refresh token rotation, and `express-rate-limit` protection.
- **Domain Services:**
  - `NasaImageryService`: Computes pole-clamped 50 km square bounding boxes and WMTS tile URLs (`{z}/{y}/{x}`).
  - `PlanetaryMetricsService`: Derives the 10 compulsory environmental parameters and 6 customize-module technology metrics solely from `(body, lat, lon)`.
  - `HabitabilityService`: Subdivides the 50 km region into ranked sectors and attaches astrobiological biosignature telemetry.
  - `CacheService`: Implements two-tier spatial bucketing (`0.05°` grid) across L1 `Map` memory (bounded at 500 entries) and L2 `data_cache` SQL persistence.

### 3.3 Dual-Mode Persistence (`src/backend/src/db/`)
- **Production Mode:** PostgreSQL connection pool (`pg`) with `JSONB` payloads and `ON CONFLICT` upserts.
- **Development / Edge Fallback:** Automatic SQLite (`sqlite3`) initialization when PostgreSQL credentials are absent, ensuring zero-configuration local reproducibility.

---

## 4. Mathematical & Geophysical Models

### 4.1 Pole-Clamped 50 km Square Swath Projection
Given planetary mean radius $R_b \in \{1737.4, 3389.5, 6371.0, 2439.7, 6051.8\}\text{ km}$ and half-width $r = 25\text{ km}$ (yielding a $50\text{ km} \times 50\text{ km}$ square field of view), `NasaImageryService.getBoundingBox` computes the latitude half-span $\Delta\phi$ and longitude half-span $\Delta\lambda$:

$$\Delta\phi = \frac{r}{R_b} \cdot \frac{180}{\pi}, \qquad \Delta\lambda = \frac{\Delta\phi}{\max\left(0.08,\ \cos\left(\phi \cdot \frac{\pi}{180}\right)\right)}$$

Clamping $\cos(\phi) \ge 0.08$ prevents division-by-zero singularities near $\phi = \pm 90^\circ$ while preserving accurate meridian convergence up to $\lvert\phi\rvert \approx 85.4^\circ$. Bounding coordinates are clamped to $\phi \in [-90^\circ, 90^\circ]$ and $\lambda \in [-180^\circ, 180^\circ]$.

### 4.2 Coordinate-Only Environmental & Sustainability Model
For **Moon (Luna)**, diurnal surface extremes ($T_{\max}, T_{\min}$) and the composite sustainability index $S_{\text{moon}} \in [15, 85]$ are computed from latitude $\phi$:

$$T_{\max} = \begin{cases} -160^\circ\text{C}, & \lvert\phi\rvert > 80^\circ \\ 120 \cos(\phi), & \lvert\phi\rvert \le 80^\circ \end{cases}, \qquad T_{\min} = \begin{cases} -246^\circ\text{C}, & \lvert\phi\rvert > 80^\circ \\ -130 - 0.4\lvert\phi\rvert, & \lvert\phi\rvert \le 80^\circ \end{cases}$$

$$d_{\text{ice}} = \max\left(12,\ 0.25 \cdot \frac{90 - \min(89.9, \phi)}{90} \cdot 2700\right)\text{ km}$$

$$S_{\text{moon}} = \mathrm{clip}\Big(( \mathbb{I}_{[\lvert\phi\rvert > 80^\circ]} ? 45 : 30 ) + ( \mathbb{I}_{[d_{\text{ice}} < 50]} ? 25 : 10 ) + 15\cos(\phi),\ 15,\ 85\Big)$$

Analogous physics-grounded models compute diurnal thermal curves, ionizing radiation ($\text{mSv/day}$), barometric vacuum/pressure ($\text{Pa}$), electrostatic/aeolian dust hazards, gravity ($\text{m/s}^2$), and provenance badges across **Mars**, **Earth**, **Mercury**, and **Venus**.

### 4.3 Two-Tier $0.05^\circ$ Spatial Bucketing
To eliminate redundant recomputation and protect external NASA/USGS WMTS quotas during interactive panning, `CacheService` quantizes every coordinate to a $0.05^\circ$ spatial bucket:

$$\phi_{\text{bucket}} = \frac{\mathrm{round}(20 \cdot \phi)}{20}, \qquad \lambda_{\text{bucket}} = \frac{\mathrm{round}(20 \cdot \lambda)}{20}$$

At the lunar equator ($R_{\text{moon}} = 1737.4\text{ km}$), $0.05^\circ$ corresponds to $\approx 1.52\text{ km}$ ground resolution, guaranteeing that queries within a localized landing zone resolve directly from L1 memory or L2 SQL storage.

### 4.4 Hazard-First Habitability Invariant
`HabitabilityService.assessHabitability` enforces a strict structural invariant across all bodies: every sector classified as `type === 'non_living'` (e.g., unshielded crater crests, electrostatic dust plains, $38^\circ$ scree slopes, perchlorate flats) **must** appear at array indices strictly preceding any `viable_habitat` or `sustainable_resource` sector (e.g., basaltic lava tubes, Peaks of Eternal Light, polar cold traps).

---

## 5. Experimental Evaluation & Benchmarks

All experiments were executed reproducibly using `src/benchmarks/evaluate_models.mjs` (raw outputs in `src/benchmarks/benchmark_results.json`) and the automated backend/frontend test suites.

### 5.1 3-Tier Spatial Cache Latency
We evaluated 50 cold coordinate computations on Mars followed by 50 L2 SQLite lookups (with L1 cleared and $\pm 0.01^\circ$ coordinate jitter inside the same $0.05^\circ$ bucket) and 500 L1 in-memory lookups:

| Cache Tier | Samples | Mean Latency (ms) | P95 Latency (ms) | Speedup vs. Cold |
| :--- | :---: | :---: | :---: | :---: |
| **Cold Compute + DB Write** | 50 | `7.4902` | `21.3329` | `1.00×` |
| **L2 SQLite Spatial Cache** | 50 | `0.1708` | `0.4189` | `43.85×` |
| **L1 In-Memory Cache** | 500 | `0.0014` | `0.0018` | **`5,326.53×`** |

L1 in-memory hits also achieve a **121.43×** speedup over L2 SQLite lookups (`0.0014 ms` vs. `0.1708 ms`), keeping interactive UI panning sub-millisecond.

![Spatial Cache Latency Comparison](./assets/spatial_cache_latency.svg)

### 5.2 Multi-Body Sustainability & Thermal Sweep
Sweeping 9 latitude bands $\phi \in \{-85^\circ, -70^\circ, -45^\circ, -15^\circ, 0^\circ, 15^\circ, 45^\circ, 70^\circ, 85^\circ\}$ across all 5 bodies ($\lambda = 137.4^\circ$) yields:
- **Moon:** Sustainability peaks at `71.3` at $\phi = +85^\circ$ (proximate to south/north polar water-ice cold traps with $d_{\text{ice}} < 50\text{ km}$), dips to `45.1` at $\pm 70^\circ$, and reaches `55.0` at the equator ($\bar{T} = -5^\circ\text{C}$, $1.36\text{ mSv/day}$).
- **Mars:** Diurnal mean temperature varies smoothly from $-35^\circ\text{C}$ (equator) to $-81.3^\circ\text{C}$ ($\pm 85^\circ$) with $0.64\text{ mSv/day}$ radiation and steady `55.0` sustainability.
- **Earth:** Baseline `95.0` sustainability ($15^\circ\text{C}$, $0.008\text{ mSv/day}$, $9.81\text{ m/s}^2$).
- **Mercury & Venus:** Extreme thermal/radiation regimes yield `18.0` (Mercury: $167^\circ\text{C}$, $2.45\text{ mSv/day}$) and `8.0` (Venus: $464^\circ\text{C}$, $0.01\text{ mSv/day}$).

![Sustainability Score Across Latitude Bands](./assets/sustainability_by_latitude.svg)

### 5.3 Meridian Convergence & Habitability Invariant Verification
- **Bounding Box Convergence:** Across 25 `(body, lat)` combinations, $\Delta\lambda / \Delta\phi$ scales cleanly from `1.000×` at $0^\circ$ to `1.155×` ($30^\circ$), `2.000×` ($60^\circ$), `3.864×` ($75^\circ$), and `11.474×` ($85^\circ$) while maintaining `spanKm = 50` and `aspectRatio = "1:1"`.
- **Habitability Ordering Invariant:** Across all **10/10** equatorial and polar test cases (`moon`, `mars`, `earth`, `mercury`, `venus` at $0^\circ$ and $78^\circ$), `orderingInvariantPassed === true` (`100%` compliance).

![Meridian Convergence Ratio](./assets/meridian_convergence.svg)

### 5.4 Automated Test Suite Verification
- **Backend Integration Suite (`node --test tests/*.test.js`):** **17/17 passing** (10 auth/JWT/DB schema tests + 7 planetary explore/cache/timeline/habitability tests).
- **Frontend Unit Suite (`vitest run`):** **3/3 passing** (offline celestial body fallback, 1:1 50 km bounding-box & red pin contract, graceful endpoint fallback).
- **Production Bundle (`vite build`):** **Clean build** (`1,536` modules transformed).

---

## 6. Limitations & Future Work

1. **Live Raster Ingestion:** While WMTS tile endpoints point directly to live NASA Trek and GIBS servers, environmental physics parameters currently combine measured mission baselines with deterministic analytical models. Future work will ingest GeoTIFF elevation (LOLA/MOLA DEMs) via serverless Cloud Functions for pixel-level slope and roughness computation.
2. **Distributed Redis L1/L2 Tiering:** Replacing the single-process `Map` L1 cache with Redis Cluster will allow horizontal multi-replica scaling in Kubernetes/Cloud Run deployments.
3. **Astrobiology Spectral Integration:** Connecting `HabitabilityService` to live Mars Reconnaissance Orbiter CRISM spectral libraries for automated hydrated-mineral detection.

---

## 7. References

1. Paige, D. A., et al. (2010). *The Lunar Reconnaissance Orbiter Diviner Lunar Radiometer Experiment*. Space Science Reviews, 150(1-4), 125–160.
2. Spence, H. E., et al. (2010). *CRaTER: The Cosmic Ray Telescope for the Effects of Radiation Experiment on the Lunar Reconnaissance Orbiter*. Space Science Reviews, 150(1-4), 243–284.
3. Hassler, D. M., et al. (2014). *Mars' Surface Radiation Environment Measured with the Mars Science Laboratory's Curiosity Rover*. Science, 343(6169).
4. NASA Solar System Treks & USGS Astrogeology Science Center. *WMTS Planetary Basemap Endpoints (Moon, Mars, Mercury, Venus)*. `https://trek.nasa.gov/`.
5. NASA EOSDIS Worldview / Global Imagery Browse Services (GIBS). *MODIS Terra Corrected Reflectance*. `https://gibs.earthdata.nasa.gov/`.

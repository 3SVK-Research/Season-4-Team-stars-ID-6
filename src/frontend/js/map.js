/**
 * Twin Earth - Map Controller
 * Integrates Leaflet.js with dark aerospace aesthetic and dynamic pin styling.
 */

let analogMap = null;
let markerLayer = null;
let allSitesCache = [];
let top5SiteIds = new Set();
let mapFilterMode = "all"; // "all" | "top5"

function initAnalogMap() {
  if (analogMap) return;

  const mapEl = document.getElementById("analog-map");
  if (!mapEl) return;

  // Initialize centered on Atlantic / Global perspective
  analogMap = L.map("analog-map", {
    center: [20.0, 0.0],
    zoom: 2,
    minZoom: 1.5,
    maxZoom: 12,
    zoomControl: true,
    attributionControl: false
  });

  // Dark aerospace CartoDB Dark Matter tile layer
  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    subdomains: "abcd",
    maxZoom: 19
  }).addTo(analogMap);

  markerLayer = L.layerGroup().addTo(analogMap);
}

function updateMapMarkers(sites, topResults = []) {
  if (!analogMap) initAnalogMap();
  if (!markerLayer) return;

  markerLayer.clearLayers();
  allSitesCache = sites || [];
  top5SiteIds = new Set((topResults || []).map(r => r.site_id));

  const filteredSites = mapFilterMode === "top5" 
    ? allSitesCache.filter(s => top5SiteIds.has(s.site_id))
    : allSitesCache;

  filteredSites.forEach(site => {
    if (!site.latitude || !site.longitude) return;

    const isTop5 = top5SiteIds.has(site.site_id);
    const topResult = (topResults || []).find(r => r.site_id === site.site_id);
    const scoreText = topResult ? `Score: ${topResult.score}` : `${site.biome}`;

    // Custom glowing SVG marker
    const markerColor = isTop5 ? "#ff9f1c" : "#00f0ff";
    const markerRadius = isTop5 ? 9 : 5;
    const pulseRing = isTop5 
      ? `<div style="position:absolute;top:-6px;left:-6px;width:24px;height:24px;border:2px solid #ff9f1c;border-radius:50%;animation:pulse-ring 2s infinite;"></div>` 
      : "";

    const customIcon = L.divIcon({
      className: "custom-map-pin",
      html: `
        <div style="position:relative;width:12px;height:12px;">
          ${pulseRing}
          <div style="width:${markerRadius * 2}px;height:${markerRadius * 2}px;background:${markerColor};border:2px solid #ffffff;border-radius:50%;box-shadow:0 0 10px ${markerColor};position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);"></div>
        </div>
      `,
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });

    const marker = L.marker([site.latitude, site.longitude], { icon: customIcon });

    const popupHtml = `
      <div style="font-family:'Inter',sans-serif;padding:4px 6px;min-width:180px;">
        <div style="font-family:'Chakra Petch',sans-serif;font-size:0.9rem;font-weight:700;color:#ffffff;margin-bottom:2px;">
          ${site.name}
        </div>
        <div style="font-size:0.75rem;color:#38bdf8;font-family:'Space Mono',monospace;">
          ${site.country} · ${scoreText}
        </div>
        <div style="font-size:0.72rem;color:#94a3b8;margin:6px 0;">
          ${site.description ? site.description.substring(0, 100) + '...' : ''}
        </div>
        <button onclick="inspectSite('${site.site_id}')" style="background:#0284c7;color:#ffffff;border:none;padding:4px 8px;border-radius:4px;font-size:0.68rem;cursor:pointer;width:100%;font-weight:600;">
          VIEW ANALOG METRICS
        </button>
      </div>
    `;

    marker.bindPopup(popupHtml);
    markerLayer.addLayer(marker);
  });
}

function mapResetView() {
  if (!analogMap) return;
  analogMap.setView([20.0, 0.0], 2);
}

function toggleMapFilter(mode) {
  mapFilterMode = mode;
  document.getElementById("map-subtitle").innerText = mode === "top5" 
    ? "FILTERED TO TOP-5 ANALOG CANDIDATES" 
    : "100 SITES LOADED · TOP 5 HIGHLIGHTED";
  updateMapMarkers(allSitesCache, window.CURRENT_TOP_RESULTS || []);
}

function focusSiteOnMap(lat, lon, zoom = 6) {
  if (!analogMap) return;
  analogMap.setView([lat, lon], zoom, { animate: true, duration: 1.2 });
}

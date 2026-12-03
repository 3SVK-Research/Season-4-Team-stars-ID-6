/**
 * Twin Earth - Fallback Data & Offline Cache
 * Provides immediate rendering while API is polling or if running standalone.
 */

window.FALLBACK_TARGETS = {
  "jezero": {
    "target_id": "jezero",
    "name": "Jezero Crater",
    "body": "Mars",
    "coordinates": { "latitude": 18.38, "longitude": 77.58 },
    "description": "An ancient 45-km wide Martian impact basin hosting a river delta system with smectite clay minerals and carbonate deposits (Perseverance landing site).",
    "raw_features": {
      "temperature": -60.0, "solar": 2.15, "slope": 14.5, "dryness": 99.5,
      "isolation": 100.0, "accessibility": 35.0, "terrain": 78.0, "roughness": 65.0
    }
  },
  "gale": {
    "target_id": "gale",
    "name": "Gale Crater",
    "body": "Mars",
    "coordinates": { "latitude": -5.38, "longitude": 137.44 },
    "description": "A 154-km wide crater featuring Aeolis Mons (Mount Sharp) at its center, with extensive stratified sedimentary rock strata detailing Mars' transition to extreme aridity.",
    "raw_features": {
      "temperature": -48.0, "solar": 2.35, "slope": 18.0, "dryness": 99.0,
      "isolation": 100.0, "accessibility": 40.0, "terrain": 72.0, "roughness": 70.0
    }
  },
  "shackleton": {
    "target_id": "shackleton",
    "name": "Shackleton Crater",
    "body": "Moon (Lunar South Pole)",
    "coordinates": { "latitude": -89.9, "longitude": 0.0 },
    "description": "A 21-km wide lunar impact crater whose interior lies in permanent shadow (cryogenic cold trap with water ice volatiles), while its high rim crests receive quasi-permanent sunlight.",
    "raw_features": {
      "temperature": -85.0, "solar": 4.80, "slope": 32.0, "dryness": 96.0,
      "isolation": 100.0, "accessibility": 20.0, "terrain": 88.0, "roughness": 82.0
    }
  }
};

window.FALLBACK_MISSIONS = {
  "rover": {
    "mission_id": "rover",
    "name": "Robotic Rover Exploration",
    "description": "Uncrewed autonomous surface exploration prioritizing negotiable slopes, wheel traction terrain, obstacle roughness avoidance, and solar power harvesting.",
    "weights": {
      "temperature": 0.05, "solar": 0.15, "slope": 0.25, "dryness": 0.05,
      "isolation": 0.05, "accessibility": 0.10, "terrain": 0.15, "roughness": 0.20
    }
  },
  "habitat": {
    "mission_id": "habitat",
    "name": "Long-Duration Crew Habitat",
    "description": "Pressurized human surface base outpost prioritizing thermal stability, reliable solar energy generation, logistical resupply accessibility, and psychological isolation fidelity.",
    "weights": {
      "temperature": 0.20, "solar": 0.15, "slope": 0.15, "dryness": 0.10,
      "isolation": 0.15, "accessibility": 0.15, "terrain": 0.05, "roughness": 0.05
    }
  },
  "eva": {
    "mission_id": "eva",
    "name": "Extravehicular Activity (EVA) & Spacesuit",
    "description": "Crew spacesuit mobility trials, gait analysis, biometric load testing, and manual field navigation across varied slopes, abrasive rocks, and thermal extremes.",
    "weights": {
      "temperature": 0.15, "solar": 0.10, "slope": 0.20, "dryness": 0.05,
      "isolation": 0.10, "accessibility": 0.10, "terrain": 0.15, "roughness": 0.15
    }
  },
  "isru": {
    "mission_id": "isru",
    "name": "In-Situ Resource Utilization (ISRU)",
    "description": "Subsurface volatiles prospecting, water ice extraction simulation, regolith sintering, oxygen production testing, and intensive high-power equipment operations.",
    "weights": {
      "temperature": 0.10, "solar": 0.20, "slope": 0.10, "dryness": 0.25,
      "isolation": 0.05, "accessibility": 0.15, "terrain": 0.10, "roughness": 0.05
    }
  },
  "geology": {
    "mission_id": "geology",
    "name": "Planetary Field Geology & Sampling",
    "description": "Scientific sample return field trials, stratigraphy correlation, impact crater ejecta analysis, mineralogical spectroscopic surveys, and structural geology mapping.",
    "weights": {
      "temperature": 0.05, "solar": 0.05, "slope": 0.15, "dryness": 0.15,
      "isolation": 0.10, "accessibility": 0.10, "terrain": 0.25, "roughness": 0.15
    }
  },
  "general": {
    "mission_id": "general",
    "name": "Multi-Domain General Purpose Analog",
    "description": "Comprehensive analog evaluation applying equal weighting across all eight planetary and operational dimensions.",
    "weights": {
      "temperature": 0.125, "solar": 0.125, "slope": 0.125, "dryness": 0.125,
      "isolation": 0.125, "accessibility": 0.125, "terrain": 0.125, "roughness": 0.125
    }
  }
};

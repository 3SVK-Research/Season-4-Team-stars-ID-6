/**
 * NASA Explorer — Habitability & Astrobiology Assessment Engine
 * 
 * Computes:
 * 1. 50 KM Regional Sector Subdivision (Non-Living Hostile Sectors listed FIRST at the TOP)
 * 2. Optimal Habitat & Sustainable Development Sectors (listed below non-living places)
 * 3. Living Things / Astrobiology Biosignature Tracking Telemetry
 */

export class HabitabilityService {
  /**
   * Evaluates the 50km radius around coordinates for habitat viability,
   * non-living zones, and astrobiological life tracking.
   */
  static assessHabitability(body, lat, lon, radiusKm = 50) {
    const bodyKey = (body || 'moon').toLowerCase();
    const latitude = Number(lat);
    const longitude = Number(lon);

    switch (bodyKey) {
      case 'mars':
        return this._assessMars(latitude, longitude, radiusKm);
      case 'earth':
        return this._assessEarth(latitude, longitude, radiusKm);
      case 'mercury':
        return this._assessMercury(latitude, longitude, radiusKm);
      case 'venus':
        return this._assessVenus(latitude, longitude, radiusKm);
      case 'moon':
      default:
        return this._assessMoon(latitude, longitude, radiusKm);
    }
  }

  // --- MOON ASSESSMENT ---
  static _assessMoon(lat, lon, radiusKm) {
    const isPolar = Math.abs(lat) >= 70;

    return {
      body: 'moon',
      bodyName: 'Moon / Luna',
      coordinates: { latitude: lat, longitude: lon, radiusKm },
      overallSuitabilityScore: isPolar ? 78 : 54,
      scoreMax: 100,
      summary: isPolar
        ? 'High-priority lunar outpost territory. Cold-trap crater shadows harbor water-ice deposits, and proximate peaks offer persistent solar illumination.'
        : 'Challenging equatorial/mid-latitude regolith. Demands deep subterranean shielding or sintered regolith barriers against 14-day thermal swings and GCR flux.',

      // REQUIREMENT 1: Non-living condition places MUST be shown at the TOP
      sectors: [
        {
          id: 'sec-nonliving-1',
          name: 'Direct Sunlit Crater Crest & Rim Ejecta',
          type: 'non_living',
          category: 'CRITICAL HAZARD ZONE (UNSURVIVABLE)',
          threatLevel: 'Extreme',
          badgeColor: 'red',
          coordinates: { lat: lat + 0.12, lon: lon - 0.08, offsetKm: 14.2 },
          radiationExposure: '1.42 mSv/day (Unshielded GCR + SPE focus)',
          thermalRange: '-130°C to +121°C (ΔT 251K thermal shock)',
          vacuumPressure: '1.0 × 10⁻¹⁰ Pa (Hard Vacuum)',
          reasonsNonLiving: [
            'Lethal unattenuated solar cosmic radiation and coronal mass ejection vulnerability',
            'Severe thermal shock destroying uninsulated mechanical seals and polymers',
            'Hypervelocity micrometeoroid bombardment (average impact velocity 20 km/s)',
            'Total absence of atmospheric pressure causing instantaneous biological ebullism',
          ],
          livingThingsDetected: false,
          recommendation: 'Strict Exclusion Zone for unshielded human operations. Uninhabitable.',
        },
        {
          id: 'sec-nonliving-2',
          name: 'Electrostatic Dust Levitating Plain',
          type: 'non_living',
          category: 'SEVERE CONTAMINATION ZONE (NON-LIVING)',
          threatLevel: 'High',
          badgeColor: 'red',
          coordinates: { lat: lat - 0.15, lon: lon + 0.11, offsetKm: 18.7 },
          radiationExposure: '1.35 mSv/day',
          thermalRange: '-180°C to +110°C',
          vacuumPressure: '1.0 × 10⁻¹⁰ Pa',
          reasonsNonLiving: [
            'Photoelectric daytime charging causing suspension of barbed vitric dust grains',
            'Sub-micron jagged silicate particles shred EVA spacesuit fabrics and pulmonary alveoli',
            'Zero moisture or volatile retention in dry regolith',
          ],
          livingThingsDetected: false,
          recommendation: 'Autonomous rover exploration only; decontamination airlocks mandatory.',
        },
        {
          id: 'sec-nonliving-3',
          name: 'Steep Impact Wall Scree (38° Angle of Repose)',
          type: 'non_living',
          category: 'GEOTECHNICAL INSTABILITY ZONE',
          threatLevel: 'Moderate-High',
          badgeColor: 'amber',
          coordinates: { lat: lat + 0.22, lon: lon + 0.05, offsetKm: 24.5 },
          radiationExposure: '1.28 mSv/day',
          thermalRange: '-200°C to +90°C',
          vacuumPressure: '1.0 × 10⁻¹⁰ Pa',
          reasonsNonLiving: [
            'Loose gravitational scree and boulder slip hazard',
            'Unstable surface preventing foundation anchoring for pressurized structures',
          ],
          livingThingsDetected: false,
          recommendation: 'Hazardous topography; unviable for habitat construction.',
        },

        // FOLLOWED BY: Viable Habitat & Sustainable Development Places
        {
          id: 'sec-habitat-1',
          name: 'Subsurface Basaltic Lava Tube Sanctuary',
          type: 'viable_habitat',
          category: 'PRIMARY HABITAT CANDIDATE',
          suitabilityScore: 88,
          badgeColor: 'emerald',
          coordinates: { lat: lat - 0.06, lon: lon - 0.04, offsetKm: 8.4 },
          shielding: '12m solid basalt overburden (99.8% GCR & SPE blockage)',
          thermalEnvironment: 'Isothermal -20°C (Stable constant baseline year-round)',
          sustainableDevelopment: {
            isruRating: 'Excellent',
            waterAccess: isPolar ? 'High (Proximate to cold traps)' : 'Moderate (Regolith reduction needed)',
            structuralFeasibility: 'Natural roof eliminates need for heavy surface concrete',
            powerInfrastructure: 'Requires surface umbilical tether to rim solar array or nuclear micro-reactor (Kilopower)',
          },
          recommendation: 'Top candidate for pressurized long-duration permanent settlement module.',
        },
        {
          id: 'sec-habitat-2',
          name: isPolar ? 'Crater Rim Peak of Eternal Light (PEL)' : 'Elevated Mare Plateau Base',
          type: 'viable_habitat',
          category: 'POWER & SUSTAINABILITY HUB',
          suitabilityScore: 82,
          badgeColor: 'emerald',
          coordinates: { lat: lat + 0.08, lon: lon + 0.09, offsetKm: 12.1 },
          shielding: 'Engineered sintered regolith berms required (2.5m thickness)',
          thermalEnvironment: isPolar ? '-50°C steady' : '-130°C to +100°C cyclic',
          sustainableDevelopment: {
            isruRating: 'Very High',
            solarEnergyAvailability: isPolar ? '89% continuous illumination' : '50% diurnal (14-day battery cycle)',
            resourceExtraction: 'Titanium-rich Ilmenite (FeTiO₃) for oxygen pyrolysis',
          },
          recommendation: 'Optimal location for primary photovoltaic generation and communications mast.',
        },
        {
          id: 'sec-habitat-3',
          name: isPolar ? 'Permanently Shadowed Crater Cold-Trap' : 'Valley Sintering Basin',
          type: 'sustainable_resource',
          category: 'ISRU WATER & FUEL RESERVOIR',
          suitabilityScore: 76,
          badgeColor: 'sky',
          coordinates: { lat: lat - 0.18, lon: lon - 0.14, offsetKm: 21.0 },
          shielding: 'Topographical crater wall deflection',
          thermalEnvironment: 'Cryogenic 40K (-233°C)',
          sustainableDevelopment: {
            isruRating: 'Maximum (Life Support Critical)',
            waterIceReserve: isPolar ? '5.5 wt% water-ice detected by LCROSS/LEND' : 'Trace trapped hydroxyls',
            fuelProduction: 'Electrolysis yields LH₂ rocket fuel and breathable LOX for return missions',
          },
          recommendation: 'Cryogenic mining depot; automated robotic extraction advised.',
        },
      ],

      // REQUIREMENT 2: Living Things / Astrobiology Tracker
      livingThingsTelemetry: {
        detected: false,
        status: 'Acellular / 100% Abiotic Environment',
        classification: 'Zero Biological Activity (Airless Hard Vacuum)',
        carbonaceousMolecules: 'Trace meteoritic carbon fragments (< 0.05 ppb from chondrite impacts)',
        microbialExtremophileSurvival: 'Unviable on surface (Sterilized by UV flux & cosmic ions)',
        biomassDensity: '0.00 g/m²',
        biosignatureIndex: 0,
        scientificDisclaimer: 'The Moon possesses no native biosphere, moisture, or metabolic activity. All lunar samples returned to date remain completely sterile.',
      },
    };
  }

  // --- MARS ASSESSMENT ---
  static _assessMars(lat, lon, radiusKm) {
    const isGaleOrJezero = (Math.abs(lat - -4.59) < 15 && Math.abs(lon - 137.44) < 15) ||
                          (Math.abs(lat - 18.38) < 15 && Math.abs(lon - 77.58) < 15);

    return {
      body: 'mars',
      bodyName: 'Mars',
      coordinates: { latitude: lat, longitude: lon, radiusKm },
      overallSuitabilityScore: isGaleOrJezero ? 84 : 68,
      scoreMax: 100,
      summary: isGaleOrJezero
        ? 'Prime astrobiology & habitat territory. Ancient lacustrine sedimentary rocks contain preserved organic molecules and clay minerals for construction.'
        : 'Viable mid-latitude Martian terrain. Thin atmosphere (610 Pa) and subsurface water permafrost enable ISRU fuel generation and sheltered greenhouses.',

      // REQUIREMENT 1: Non-living condition places MUST be shown at the TOP
      sectors: [
        {
          id: 'sec-nonliving-mars-1',
          name: 'Hyper-Oxidized Perchlorate Salt Flats',
          type: 'non_living',
          category: 'LETHAL TOXICITY ZONE (STRICTLY NON-LIVING)',
          threatLevel: 'Extreme',
          badgeColor: 'red',
          coordinates: { lat: lat + 0.14, lon: lon - 0.10, offsetKm: 16.3 },
          radiationExposure: '0.72 mSv/day (Direct Solar Cosmic Rays)',
          thermalRange: '-90°C to -10°C (ΔT 80K)',
          vacuumPressure: '610 Pa (99.4% vacuum compared to Earth)',
          reasonsNonLiving: [
            'Soil saturated with 0.5%–1.0% toxic magnesium and calcium perchlorates (ClO₄⁻)',
            'Solar UV (200–300 nm) activates perchlorates into aggressive hypochlorite radicals that rapidly disintegrate living cellular membranes',
            'Severe thyroid and organ toxicity upon human exposure; requires chemical remediation before any agricultural use',
            'Extreme ambient dryness with water vapor pressure near triple point',
          ],
          livingThingsDetected: false,
          recommendation: 'Dangerous chemical hazard sector. Surface soil completely sterilized.',
        },
        {
          id: 'sec-nonliving-mars-2',
          name: 'High-Elevation Scarp & Dust Gale Ridge',
          type: 'non_living',
          category: 'ATMOSPHERIC COLLAPSE & SCOURING ZONE',
          threatLevel: 'High',
          badgeColor: 'red',
          coordinates: { lat: lat - 0.18, lon: lon + 0.15, offsetKm: 22.8 },
          radiationExposure: '0.85 mSv/day (Thinner atmospheric column)',
          thermalRange: '-115°C to -35°C',
          vacuumPressure: '320 Pa (Near-total loss of aerodynamic shielding)',
          reasonsNonLiving: [
            'Severe dust storm abrasion with ferric oxide suspended particles exceeding 120 km/h wind gusts',
            'Zero liquid water stability (sublimates immediately into vapor)',
            'Accelerated equipment degradation from electrostatically adhering iron dust',
          ],
          livingThingsDetected: false,
          recommendation: 'Unsuitable for surface structures or human activity; excessive wind load.',
        },
        {
          id: 'sec-nonliving-mars-3',
          name: 'Deep Frigid Shadow Basin (CO₂ Dry Ice Accumulation)',
          type: 'non_living',
          category: 'CRYOGENIC SUBLIMATION HAZARD',
          threatLevel: 'Moderate-High',
          badgeColor: 'amber',
          coordinates: { lat: lat + 0.25, lon: lon + 0.08, offsetKm: 27.4 },
          radiationExposure: '0.62 mSv/day',
          thermalRange: '-135°C to -60°C',
          vacuumPressure: '580 Pa',
          reasonsNonLiving: [
            'Seasonal solid carbon dioxide frost deposits cause rapid cryogenic structural fatigue',
            'Violent spring CO₂ gas geysers upon sublimation',
          ],
          livingThingsDetected: false,
          recommendation: 'Geologically volatile sector; avoid foundation placement.',
        },

        // FOLLOWED BY: Viable Habitat & Sustainable Development Places
        {
          id: 'sec-habitat-mars-1',
          name: 'Ancient Lacustrine Sedimentary Basin (Mudstone Shelter)',
          type: 'viable_habitat',
          category: 'OPTIMAL HABITAT CANDIDATE',
          suitabilityScore: 89,
          badgeColor: 'emerald',
          coordinates: { lat: lat - 0.05, lon: lon - 0.03, offsetKm: 7.2 },
          shielding: 'Partial crater rim atmospheric depression (increased air column 780 Pa)',
          thermalEnvironment: '-70°C to +5°C (Mild equatorial afternoon peaks)',
          sustainableDevelopment: {
            isruRating: 'Maximum',
            waterAccess: 'Shallow permafrost and phyllosilicate clays with 3-5% bound hydration',
            structuralFeasibility: 'Smectite and montmorillonite clay suitable for sintered Martian brick manufacturing',
            greenhousePotential: 'High: Subsurface pressurized biomes with filtered solar fiber-optics',
          },
          recommendation: 'Prime location for initial Martian settlement base and hydroponic food production.',
        },
        {
          id: 'sec-habitat-mars-2',
          name: 'Subterranean Volcanic Lava Tube Cave Entrance',
          type: 'viable_habitat',
          category: 'PERMANENT RADIATION SHELTER',
          suitabilityScore: 85,
          badgeColor: 'emerald',
          coordinates: { lat: lat + 0.07, lon: lon + 0.12, offsetKm: 14.1 },
          shielding: '15m intact basalt ceiling (shields 98.5% of cosmic rays)',
          thermalEnvironment: 'Stable -55°C (Eliminates severe diurnal 80K thermal swings)',
          sustainableDevelopment: {
            isruRating: 'High',
            habitatArchitecture: 'Deployable Kevlar-inflatable habitat pods anchored inside the cavern',
            powerGeneration: 'Surface photovoltaic array linked via power conduit to underground city',
          },
          recommendation: 'Safest long-term human colony zone with maximum radiation security.',
        },
        {
          id: 'sec-habitat-mars-3',
          name: 'Permafrost Glacial Apron Reservoir',
          type: 'sustainable_resource',
          category: 'ISRU PROPELLANT & FUEL FACTORY',
          suitabilityScore: 81,
          badgeColor: 'sky',
          coordinates: { lat: lat - 0.12, lon: lon - 0.16, offsetKm: 19.5 },
          shielding: 'Engineered regolith-filled gabion walls',
          thermalEnvironment: '-85°C to -20°C',
          sustainableDevelopment: {
            isruRating: 'Crucial (Sabatier Fuel Reactor)',
            fuelSynthesis: 'Sabatier reaction (CO₂ + 4H₂ → CH₄ + 2H₂O) synthesizes methane propellant for Earth return vehicle',
            waterPurity: 'High: 95% pure glacial ice under 1.5m insulating debris blanket',
          },
          recommendation: 'Automated fuel production plant; fuel reserves must reach 100% prior to crew arrival.',
        },
      ],

      // REQUIREMENT 2: Living Things / Astrobiology Biosignature Tracker
      livingThingsTelemetry: {
        detected: isGaleOrJezero,
        status: isGaleOrJezero ? 'Biosignature Target & Organic Molecules Tracked' : 'Astrobiology Target Candidate',
        classification: 'Active Astrobiological Science Investigation',
        organicCarbonConcentration: isGaleOrJezero
          ? '240 ppm organic carbon detected (Thiophenic, aromatic, and aliphatic molecules by Curiosity SAM & Perseverance SHERLOC)'
          : '35 ppm baseline organic carbon in sedimentary regolith',
        methanePlumeSpikes: '0.41 ppbv background with seasonal summer spikes to 21.0 ppbv (TLS-SAM detection)',
        subsurfaceBrineHabitability: 'Liquid perchlorate brine veins viable at 1.5m depth during perihelion warm seasons',
        microbialExtremophileSuitability: '68% survival viability for engineered methanogens (Methanosarcina) and Deinococcus radiodurans',
        biosignatureIndex: isGaleOrJezero ? 76 : 42,
        trackedBiosignatures: [
          { name: 'Aromatic & Alkyl Hydrocarbons', instrument: 'SAM GC-MS / SHERLOC Raman', status: 'CONFIRMED DETECTION' },
          { name: 'Cyclic Methane Spikes (CH₄)', instrument: 'Tunable Laser Spectrometer', status: 'ACTIVE PLUME SURVEILLANCE' },
          { name: 'Iron-Reducing Bacterial Biosignature Analogs', instrument: 'PIXL X-Ray Fluorescence', status: 'CANDIDATE TARGET' },
        ],
        scientificDisclaimer: 'Astrobiology Mission Notice: Organic macromolecules and cyclical methane surges have been confirmed by NASA rovers, representing prime biosignature candidates. Definitive extant or fossilized cellular life remains unconfirmed pending Mars Sample Return.',
      },
    };
  }

  // --- EARTH ASSESSMENT (Used in Customize Module) ---
  static _assessEarth(lat, lon, radiusKm) {
    return {
      body: 'earth',
      bodyName: 'Earth',
      coordinates: { latitude: lat, longitude: lon, radiusKm },
      overallSuitabilityScore: 96,
      scoreMax: 100,
      summary: 'Optimal terrestrial biosphere. Standard breathable atmosphere (101.3 kPa), magnetic magnetosphere protection, and active hydrological cycle.',
      sectors: [
        {
          id: 'sec-nonliving-earth-1',
          name: 'Hyper-Arid Salt Flat / Toxic Volcanic Fumarole',
          type: 'non_living',
          category: 'HAZARDOUS UNINHABITABLE TERRAIN',
          threatLevel: 'High',
          badgeColor: 'red',
          coordinates: { lat: lat + 0.15, lon: lon - 0.12, offsetKm: 18.2 },
          radiationExposure: '0.006 mSv/day (Terrestrial background)',
          thermalRange: '+15°C to +55°C',
          vacuumPressure: '101.3 kPa',
          reasonsNonLiving: [
            'Localized volcanic gas venting (SO₂, H₂S) lethal to unassisted respiration',
            'Severe lack of freshwater aquifer and hyper-saline ground encrustation',
          ],
          livingThingsDetected: false,
          recommendation: 'Geothermal energy harvest only; unsuitable for dense residential settlement.',
        },
        {
          id: 'sec-habitat-earth-1',
          name: 'Riparian Forest & Alluvial Agriculture Zone',
          type: 'viable_habitat',
          category: 'OPTIMAL TERRESTRIAL HABITAT',
          suitabilityScore: 98,
          badgeColor: 'emerald',
          coordinates: { lat: lat - 0.05, lon: lon + 0.04, offsetKm: 6.5 },
          shielding: 'Full geomagnetic dipole & ozone layer shielding',
          thermalEnvironment: '+12°C to +26°C temperate',
          sustainableDevelopment: {
            isruRating: 'Abundant',
            potableWater: 'Direct surface & aquifer extraction',
            biomassCapacity: 'High net primary agricultural productivity',
          },
          recommendation: 'Fully sustainable human habitat with closed-loop ecological balance.',
        },
      ],
      livingThingsTelemetry: {
        detected: true,
        status: 'Active Biosphere Thriving',
        classification: 'Dense Terrestrial Flora, Fauna, & Microbial Ecosystem',
        organicCarbonConcentration: '45,000 ppm organic soil humus',
        methanePlumeSpikes: '1,900 ppbv standard biogenic atmospheric equilibrium',
        subsurfaceBrineHabitability: 'Freshwater aquifer saturated with microscopic bio-flora',
        microbialExtremophileSuitability: '100% biological flourishing',
        biosignatureIndex: 100,
        biomassDensity: '12.4 kg/m² living biomass',
        scientificDisclaimer: 'Terrestrial control benchmark. Displays 100% life-bearing conditions for comparative planetary habitability analysis.',
      },
    };
  }

  // --- MERCURY & VENUS (For Customize Module) ---
  static _assessMercury(lat, lon, radiusKm) {
    return {
      body: 'mercury',
      bodyName: 'Mercury',
      coordinates: { latitude: lat, longitude: lon, radiusKm },
      overallSuitabilityScore: 28,
      scoreMax: 100,
      summary: 'Extreme solar thermal environment. Equatorial day basins reach +430°C under 9x solar flux. Only polar permanently shadowed craters offer cryogenic shelter.',
      sectors: [
        {
          id: 'sec-nonliving-merc-1',
          name: 'Solar Scorched Equatorial Basin',
          type: 'non_living',
          category: 'LETHAL THERMAL FURNACE (ABSOLUTE NON-LIVING)',
          threatLevel: 'Critical',
          badgeColor: 'red',
          coordinates: { lat: lat + 0.1, lon: lon - 0.1, offsetKm: 12 },
          radiationExposure: '4.8 mSv/day (Massive solar proton flux)',
          thermalRange: '-180°C to +430°C (ΔT 610K extreme)',
          vacuumPressure: '10⁻¹² Pa (Exosphere trace only)',
          reasonsNonLiving: [
            'Extreme solar thermal radiation exceeding +430°C, melting zinc and lead',
            'Unfiltered solar cosmic radiation and intense solar wind sputtering',
            'Total absence of atmosphere and volatile compounds',
          ],
          livingThingsDetected: false,
          recommendation: 'Immediate destruction of unshielded biological material. Completely non-living.',
        },
        {
          id: 'sec-habitat-merc-1',
          name: 'Polar Permanently Shadowed Pit (Water-Ice Core)',
          type: 'viable_habitat',
          category: 'COLD TRAP SANCTUARY',
          suitabilityScore: 62,
          badgeColor: 'sky',
          coordinates: { lat: 85.2, lon: lon, offsetKm: 25 },
          shielding: 'Crater rim deflecting direct sunlight',
          thermalEnvironment: '-180°C constant',
          sustainableDevelopment: {
            isruRating: 'High',
            waterIceReserve: 'Subsurface radar-reflective pure water-ice confirmed by MESSENGER',
          },
          recommendation: 'Viable cryogenic science research outpost.',
        },
      ],
      livingThingsTelemetry: {
        detected: false,
        status: 'Sterilized Solar Furnace',
        classification: 'Zero Biological Survival Capacity',
        organicCarbonConcentration: '< 0.01 ppb',
        methanePlumeSpikes: '0.00 ppbv',
        subsurfaceBrineHabitability: 'None (Thermal desiccation)',
        microbialExtremophileSuitability: '0% (Exceeds thermal threshold for organic bonds)',
        biosignatureIndex: 0,
        scientificDisclaimer: 'Mercury is an uninhabited, airless body subject to lethal solar irradiation.',
      },
    };
  }

  static _assessVenus(lat, lon, radiusKm) {
    return {
      body: 'venus',
      bodyName: 'Venus',
      coordinates: { latitude: lat, longitude: lon, radiusKm },
      overallSuitabilityScore: 22,
      scoreMax: 100,
      summary: 'Supercritical furnace on the surface. Surface is 93 bar and 465°C. In contrast, high-altitude cloud layers at 50-55 km altitude offer Earth-like pressure (1 atm) and temperature (+25°C).',
      sectors: [
        {
          id: 'sec-nonliving-venus-1',
          name: 'Crushing Basalt Lowlands (Supercritical CO₂)',
          type: 'non_living',
          category: 'CRUSHING ACID FURNACE (ABSOLUTE NON-LIVING)',
          threatLevel: 'Critical',
          badgeColor: 'red',
          coordinates: { lat, lon, offsetKm: 0 },
          radiationExposure: '0.05 mSv/day (Atmosphere absorbs radiation)',
          thermalRange: '+462°C to +470°C (Runaway greenhouse effect)',
          vacuumPressure: '9,300 kPa (93 atmospheres / crushing submarine depth)',
          reasonsNonLiving: [
            'Supercritical 93-atmosphere CO₂ pressure collapses all standard habitats',
            'Surface furnace of 465°C melts lead and destroys electronic semiconductors within hours',
            'Supercritical sulfuric acid haze droplets (H₂SO₄) corrode titanium and glass',
          ],
          livingThingsDetected: false,
          recommendation: 'Surface is totally uninhabitable for biological life.',
        },
        {
          id: 'sec-habitat-venus-1',
          name: '52 KM High-Altitude Aerostat Haven (Cloud Level)',
          type: 'viable_habitat',
          category: 'AEROSTAT CLOUD COLONY',
          suitabilityScore: 74,
          badgeColor: 'emerald',
          coordinates: { lat, lon, offsetKm: 52 },
          shielding: 'Atmospheric mass blocks radiation',
          thermalEnvironment: '+25°C to +35°C (Earth-like room temperature)',
          sustainableDevelopment: {
            isruRating: 'High',
            buoyancy: 'Breathable Earth air (N₂/O₂) is a lifting gas in dense Venusian CO₂',
            solarEnergy: 'Abundant solar reflection from upper clouds',
          },
          recommendation: 'Top candidate for floating cloud research stations.',
        },
      ],
      livingThingsTelemetry: {
        detected: false,
        status: 'Upper Cloud Phosphine Controversy',
        classification: 'Extremophile Cloud Biomarker Investigation',
        organicCarbonConcentration: 'Trace carbon monoxide and carbonyl sulfide',
        methanePlumeSpikes: 'Not detected',
        subsurfaceBrineHabitability: '0% on surface; putative sulfuric-acid tolerant microbes at 50km altitude',
        microbialExtremophileSuitability: '5% in upper clouds, 0% on surface',
        biosignatureIndex: 18,
        scientificDisclaimer: 'Putative phosphine (PH₃) detections in Venusian cloud decks remain actively debated; surface is completely sterile.',
      },
    };
  }
}

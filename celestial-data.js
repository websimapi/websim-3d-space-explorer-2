// Comprehensive celestial body data for 3D space simulation
export const CELESTIAL_DATA = {
    // Physics constants
    PHYSICS: {
        c: 299792458, // m/s
        G: 6.67430e-11, // m³/kg/s²
        AU: 1.496e8, // km
        LIGHT_YEAR: 9.461e12, // km
        PARSEC: 3.086e13, // km
        SOLAR_MASS: 1.989e30, // kg
        SOLAR_RADIUS: 696340 // km
    },

    // Stellar classifications
    STELLAR_TYPES: {
        O: { color: 0x9bb0ff, temp: 33000, mass: [16, 100], radius: [6.6, 25] },
        B: { color: 0xaabfff, temp: 20000, mass: [2.1, 16], radius: [1.8, 6.6] },
        A: { color: 0xcad7ff, temp: 8500, mass: [1.4, 2.1], radius: [1.4, 1.8] },
        F: { color: 0xf8f7ff, temp: 6750, mass: [1.04, 1.4], radius: [1.15, 1.4] },
        G: { color: 0xfff4ea, temp: 5500, mass: [0.8, 1.04], radius: [0.96, 1.15] },
        K: { color: 0xffd2a1, temp: 4000, mass: [0.45, 0.8], radius: [0.7, 0.96] },
        M: { color: 0xffad51, temp: 2800, mass: [0.08, 0.45], radius: [0.1, 0.7] }
    },

    // Solar System data
    SOLAR_SYSTEM: {
        star: {
            name: "Sun",
            type: "G2V",
            mass: 1.0, // solar masses
            radius: 1.0, // solar radii
            luminosity: 1.0,
            temperature: 5778,
            position: [0, 0, 0]
        },
        
        planets: [
            {
                name: "Mercury",
                type: "terrestrial",
                mass: 0.330e24, // kg
                radius: 2439.7, // km
                distance: 0.387, // AU
                period: 87.97, // days
                color: 0x8c7853,
                texture: "rocky",
                moons: []
            },
            {
                name: "Venus",
                type: "terrestrial",
                mass: 4.87e24,
                radius: 6051.8,
                distance: 0.723,
                period: 224.7,
                color: 0xffc649,
                texture: "cloudy",
                atmosphere: { pressure: 92, composition: "CO2" },
                moons: []
            },
            {
                name: "Earth",
                type: "terrestrial",
                mass: 5.97e24,
                radius: 6371,
                distance: 1.0,
                period: 365.25,
                color: 0x6b93d6,
                texture: "earth",
                atmosphere: { pressure: 1, composition: "N2/O2" },
                moons: [
                    {
                        name: "Moon",
                        radius: 1737.1,
                        distance: 60.3, // Earth radii
                        period: 27.32,
                        color: 0x9c9c9c
                    }
                ]
            },
            {
                name: "Mars",
                type: "terrestrial",
                mass: 0.642e24,
                radius: 3389.5,
                distance: 1.524,
                period: 686.98,
                color: 0xcd5c5c,
                texture: "desert",
                atmosphere: { pressure: 0.006, composition: "CO2" },
                moons: [
                    { name: "Phobos", radius: 11.1, distance: 9376, period: 0.319, color: 0x654321 },
                    { name: "Deimos", radius: 6.2, distance: 23463, period: 1.262, color: 0x654321 }
                ]
            },
            {
                name: "Jupiter",
                type: "gas_giant",
                mass: 1898e24,
                radius: 69911,
                distance: 5.204,
                period: 4332.6,
                color: 0xffa500,
                texture: "banded",
                atmosphere: { composition: "H2/He" },
                moons: [
                    { name: "Io", radius: 1821.6, distance: 421700, period: 1.769, color: 0xffff99 },
                    { name: "Europa", radius: 1560.8, distance: 671034, period: 3.551, color: 0xadd8e6 },
                    { name: "Ganymede", radius: 2634.1, distance: 1070412, period: 7.155, color: 0x8fbc8f },
                    { name: "Callisto", radius: 2410.3, distance: 1882709, period: 16.689, color: 0x696969 }
                ]
            },
            {
                name: "Saturn",
                type: "gas_giant",
                mass: 568e24,
                radius: 58232,
                distance: 9.582,
                period: 10759.2,
                color: 0xfad5a5,
                texture: "banded",
                rings: true,
                atmosphere: { composition: "H2/He" },
                moons: [
                    { name: "Titan", radius: 2574, distance: 1221830, period: 15.945, color: 0xdaa520 },
                    { name: "Enceladus", radius: 252.1, distance: 238020, period: 1.370, color: 0xf0f8ff }
                ]
            },
            {
                name: "Uranus",
                type: "ice_giant",
                mass: 86.8e24,
                radius: 25362,
                distance: 19.191,
                period: 30688.5,
                color: 0x4fd0e7,
                texture: "smooth",
                atmosphere: { composition: "H2/He/CH4" },
                moons: []
            },
            {
                name: "Neptune",
                type: "ice_giant",
                mass: 102e24,
                radius: 24622,
                distance: 30.070,
                period: 60182,
                color: 0x4169e1,
                texture: "smooth",
                atmosphere: { composition: "H2/He/CH4" },
                moons: [
                    { name: "Triton", radius: 1353.4, distance: 354759, period: 5.877, color: 0xffefd5 }
                ]
            }
        ],

        asteroids: [
            { name: "Ceres", radius: 473, distance: 2.766, color: 0x8c8c8c },
            { name: "Vesta", radius: 262.7, distance: 2.362, color: 0xa0a0a0 },
            { name: "Pallas", radius: 272.5, distance: 2.772, color: 0x909090 }
        ]
    },

    // Nearby star systems
    STAR_SYSTEMS: [
        {
            name: "Alpha Centauri",
            distance: 4.37, // light years
            position: [-4.37, 0, 0],
            stars: [
                { name: "Alpha Centauri A", type: "G2V", mass: 1.10, color: 0xfff4ea },
                { name: "Alpha Centauri B", type: "K1V", mass: 0.907, color: 0xffd2a1 },
                { name: "Proxima Centauri", type: "M5.5Ve", mass: 0.122, color: 0xffad51 }
            ]
        },
        {
            name: "Sirius",
            distance: 8.6,
            position: [8.6, 0, 0],
            stars: [
                { name: "Sirius A", type: "A1V", mass: 2.063, color: 0xcad7ff },
                { name: "Sirius B", type: "DA2", mass: 0.978, color: 0xffffff }
            ]
        },
        {
            name: "Vega",
            distance: 25.04,
            position: [0, 25.04, 0],
            stars: [
                { name: "Vega", type: "A0V", mass: 2.135, color: 0xcad7ff }
            ]
        }
    ],

    // Nebulae and deep space objects
    NEBULAE: [
        {
            name: "Orion Nebula",
            type: "emission",
            distance: 1344, // light years
            size: 24, // light years
            position: [0, 0, 1344],
            color: 0xff6b9d,
            particles: true
        },
        {
            name: "Crab Nebula",
            type: "supernova_remnant",
            distance: 6500,
            size: 11,
            position: [6500, 0, 0],
            color: 0x00d4ff,
            particles: true
        }
    ],

    // Visual parameters for rendering
    VISUAL: {
        star_size_multiplier: 0.1,
        planet_size_multiplier: 1000,
        distance_scale: 0.1,
        label_distance: 50,
        glow_intensity: 0.5,
        particle_count: 10000
    }
};

// Utility functions
export class CelestialUtils {
    static auToKm(au) {
        return au * CELESTIAL_DATA.PHYSICS.AU;
    }

    static solarMassToKg(solarMass) {
        return solarMass * CELESTIAL_DATA.PHYSICS.SOLAR_MASS;
    }

    static kelvinToColor(temperature) {
        // Convert temperature to RGB color
        if (temperature < 3700) return 0xffad51; // Red
        if (temperature < 5200) return 0xffd2a1; // Orange
        if (temperature < 6000) return 0xfff4ea; // Yellow
        if (temperature < 7500) return 0xf8f7ff; // White
        if (temperature < 10000) return 0xcad7ff; // Blue-white
        return 0x9bb0ff; // Blue
    }

    static calculateOrbitalPosition(distance, period, time) {
        const angle = (time / period) * 2 * Math.PI;
        return {
            x: distance * Math.cos(angle),
            z: distance * Math.sin(angle),
            y: 0
        };
    }

    static formatDistance(km) {
        if (km < 1e6) return `${(km / 1000).toFixed(1)} thousand km`;
        if (km < 1e9) return `${(km / 1e6).toFixed(1)} million km`;
        if (km < CELESTIAL_DATA.PHYSICS.AU) return `${(km / 1e9).toFixed(1)} billion km`;
        if (km < CELESTIAL_DATA.PHYSICS.LIGHT_YEAR) return `${(km / CELESTIAL_DATA.PHYSICS.AU).toFixed(2)} AU`;
        return `${(km / CELESTIAL_DATA.PHYSICS.LIGHT_YEAR).toFixed(2)} light years`;
    }

    static formatMass(kg) {
        if (kg < 1e24) return `${(kg / 1e21).toFixed(1)} × 10²¹ kg`;
        if (kg < CELESTIAL_DATA.PHYSICS.SOLAR_MASS) return `${(kg / 1e24).toFixed(1)} × 10²⁴ kg`;
        return `${(kg / CELESTIAL_DATA.PHYSICS.SOLAR_MASS).toFixed(2)} solar masses`;
    }
}


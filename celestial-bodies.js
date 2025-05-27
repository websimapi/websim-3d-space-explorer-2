import * as THREE from 'three';
import { CELESTIAL_DATA, CelestialUtils } from './celestial-data.js';

export class CelestialRenderer {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.celestialBodies = new Map();
        this.labels = [];
        this.labelsVisible = true;
        this.time = 0;
        this.timeScale = 1;
        
        this.createMaterials();
    }

    createMaterials() {
        // Star material with glow effect
        this.starMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                color: { value: new THREE.Color(0xffffff) }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform vec3 color;
                varying vec2 vUv;
                
                void main() {
                    vec2 center = vec2(0.5, 0.5);
                    float dist = distance(vUv, center);
                    float glow = 1.0 - smoothstep(0.0, 0.5, dist);
                    float flicker = 0.8 + 0.2 * sin(time * 10.0);
                    
                    gl_FragColor = vec4(color * glow * flicker, glow);
                }
            `,
            transparent: true,
            blending: THREE.AdditiveBlending
        });

        // Planet materials
        this.createPlanetMaterials();
        
        // Nebula material
        this.nebulaMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                color: { value: new THREE.Color(0xff6b9d) }
            },
            vertexShader: `
                varying vec3 vPosition;
                void main() {
                    vPosition = position;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform vec3 color;
                varying vec3 vPosition;
                
                float noise(vec3 p) {
                    return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
                }
                
                void main() {
                    float n = noise(vPosition * 0.1 + time * 0.1);
                    float alpha = smoothstep(0.3, 0.7, n) * 0.3;
                    gl_FragColor = vec4(color, alpha);
                }
            `,
            transparent: true,
            side: THREE.DoubleSide
        });
    }

    createPlanetMaterials() {
        this.planetMaterials = {
            terrestrial: new THREE.MeshPhongMaterial({ 
                color: 0x8c7853,
                shininess: 10 
            }),
            gas_giant: new THREE.MeshPhongMaterial({ 
                color: 0xffa500,
                shininess: 30 
            }),
            ice_giant: new THREE.MeshPhongMaterial({ 
                color: 0x4fd0e7,
                shininess: 50 
            }),
            moon: new THREE.MeshLambertMaterial({ 
                color: 0x9c9c9c 
            })
        };
    }

    createSolarSystem() {
        const solarSystem = CELESTIAL_DATA.SOLAR_SYSTEM;
        
        // Create the Sun
        this.createStar(solarSystem.star);
        
        // Create planets
        solarSystem.planets.forEach(planetData => {
            this.createPlanet(planetData);
        });
        
        // Create asteroid belt
        this.createAsteroidBelt();
        
        // Create starfield background
        this.createStarfield();
    }

    createStar(starData) {
        const geometry = new THREE.SphereGeometry(
            starData.radius * CELESTIAL_DATA.VISUAL.star_size_multiplier * 100,
            32, 32
        );
        
        const material = this.starMaterial.clone();
        material.uniforms.color.value = new THREE.Color(
            CELESTIAL_DATA.STELLAR_TYPES[starData.type.charAt(0)]?.color || 0xffffff
        );
        
        const star = new THREE.Mesh(geometry, material);
        star.position.set(...starData.position);
        star.userData = {
            type: 'star',
            name: starData.name,
            data: starData
        };
        
        this.scene.add(star);
        this.celestialBodies.set(starData.name, star);
        
        // Add point light
        const light = new THREE.PointLight(0xffffff, 2, 0);
        light.position.copy(star.position);
        this.scene.add(light);
        
        this.createLabel(star, starData.name);
    }

    createPlanet(planetData) {
        const scaledRadius = planetData.radius * CELESTIAL_DATA.VISUAL.planet_size_multiplier;
        const scaledDistance = planetData.distance * 149597870.7 * CELESTIAL_DATA.VISUAL.distance_scale;
        
        const geometry = new THREE.SphereGeometry(scaledRadius, 32, 32);
        let material;
        
        // Choose material based on planet type
        if (planetData.type === 'terrestrial') {
            material = this.planetMaterials.terrestrial.clone();
            material.color = new THREE.Color(planetData.color);
        } else if (planetData.type === 'gas_giant') {
            material = this.planetMaterials.gas_giant.clone();
            material.color = new THREE.Color(planetData.color);
        } else if (planetData.type === 'ice_giant') {
            material = this.planetMaterials.ice_giant.clone();
            material.color = new THREE.Color(planetData.color);
        }
        
        const planet = new THREE.Mesh(geometry, material);
        planet.userData = {
            type: 'planet',
            name: planetData.name,
            data: planetData,
            radius: scaledRadius,
            distance: scaledDistance,
            period: planetData.period
        };
        
        this.scene.add(planet);
        this.celestialBodies.set(planetData.name, planet);
        
        // Create orbital path
        this.createOrbit(scaledDistance);
        
        // Create rings for Saturn
        if (planetData.rings) {
            this.createRings(planet, scaledRadius);
        }
        
        // Create moons
        planetData.moons.forEach(moonData => {
            this.createMoon(moonData, planet);
        });
        
        this.createLabel(planet, planetData.name);
    }

    createMoon(moonData, parentPlanet) {
        const scaledRadius = moonData.radius * CELESTIAL_DATA.VISUAL.planet_size_multiplier * 0.1;
        const scaledDistance = moonData.distance * CELESTIAL_DATA.VISUAL.distance_scale * 0.01;
        
        const geometry = new THREE.SphereGeometry(scaledRadius, 16, 16);
        const material = this.planetMaterials.moon.clone();
        material.color = new THREE.Color(moonData.color);
        
        const moon = new THREE.Mesh(geometry, material);
        moon.userData = {
            type: 'moon',
            name: moonData.name,
            data: moonData,
            parent: parentPlanet,
            radius: scaledRadius,
            distance: scaledDistance,
            period: moonData.period
        };
        
        this.scene.add(moon);
        this.celestialBodies.set(moonData.name, moon);
        this.createLabel(moon, moonData.name);
    }

    createOrbit(radius) {
        const points = [];
        const segments = 128;
        
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            points.push(new THREE.Vector3(
                Math.cos(angle) * radius,
                0,
                Math.sin(angle) * radius
            ));
        }
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({ 
            color: 0x444444, 
            transparent: true, 
            opacity: 0.3 
        });
        
        const orbit = new THREE.Line(geometry, material);
        this.scene.add(orbit);
    }

    createRings(planet, planetRadius) {
        const ringGeometry = new THREE.RingGeometry(
            planetRadius * 1.5, 
            planetRadius * 2.5, 
            64
        );
        
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0xcccccc,
            transparent: true,
            opacity: 0.6,
            side: THREE.DoubleSide
        });
        
        const rings = new THREE.Mesh(ringGeometry, ringMaterial);
        rings.rotation.x = Math.PI / 2;
        planet.add(rings);
    }

    createAsteroidBelt() {
        const asteroidCount = 1000;
        const geometry = new THREE.SphereGeometry(1, 8, 8);
        const material = new THREE.MeshLambertMaterial({ color: 0x666666 });
        
        for (let i = 0; i < asteroidCount; i++) {
            const asteroid = new THREE.Mesh(geometry, material);
            
            // Random position in asteroid belt (2.2 - 3.2 AU)
            const distance = (2.2 + Math.random() * 1.0) * 149597870.7 * CELESTIAL_DATA.VISUAL.distance_scale;
            const angle = Math.random() * Math.PI * 2;
            const heightVariation = (Math.random() - 0.5) * distance * 0.1;
            
            asteroid.position.set(
                Math.cos(angle) * distance,
                heightVariation,
                Math.sin(angle) * distance
            );
            
            // Random size
            const scale = 0.1 + Math.random() * 0.9;
            asteroid.scale.setScalar(scale);
            
            this.scene.add(asteroid);
        }
    }

    createStarfield() {
        const starGeometry = new THREE.BufferGeometry();
        const starCount = 10000;
        const positions = new Float32Array(starCount * 3);
        
        for (let i = 0; i < starCount * 3; i += 3) {
            // Create stars in a large sphere around the solar system
            const radius = 1e8; // Very far away
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            
            positions[i] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i + 2] = radius * Math.cos(phi);
        }
        
        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const starMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 2,
            sizeAttenuation: false
        });
        
        const stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(stars);
    }

    createLabel(object, text) {
        const label = document.createElement('div');
        label.className = 'celestial-label';
        label.textContent = text;
        label.style.display = 'none';
        document.body.appendChild(label);
        
        this.labels.push({
            element: label,
            object: object,
            text: text
        });
    }

    updateOrbits(deltaTime) {
        this.time += deltaTime * this.timeScale;
        
        this.celestialBodies.forEach(body => {
            if (body.userData.type === 'planet') {
                const data = body.userData;
                const angle = (this.time / (data.period * 86400)) * 2 * Math.PI;
                
                body.position.x = Math.cos(angle) * data.distance;
                body.position.z = Math.sin(angle) * data.distance;
            } else if (body.userData.type === 'moon') {
                const data = body.userData;
                const parent = data.parent;
                const angle = (this.time / (data.period * 86400)) * 2 * Math.PI;
                
                body.position.x = parent.position.x + Math.cos(angle) * data.distance;
                body.position.z = parent.position.z + Math.sin(angle) * data.distance;
                body.position.y = parent.position.y;
            }
        });
    }

    updateLabels() {
        if (!this.labelsVisible) return;
        
        this.labels.forEach(label => {
            const vector = new THREE.Vector3();
            label.object.getWorldPosition(vector);
            vector.project(this.camera);
            
            const distance = this.camera.position.distanceTo(label.object.position);
            const maxDistance = CELESTIAL_DATA.VISUAL.label_distance * 1000000;
            
            if (distance < maxDistance && vector.z < 1) {
                const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
                const y = (vector.y * -0.5 + 0.5) * window.innerHeight;
                
                label.element.style.left = x + 'px';
                label.element.style.top = y + 'px';
                label.element.style.display = 'block';
                label.element.style.opacity = Math.max(0, 1 - distance / maxDistance);
            } else {
                label.element.style.display = 'none';
            }
        });
    }

    toggleLabels() {
        this.labelsVisible = !this.labelsVisible;
        this.labels.forEach(label => {
            if (!this.labelsVisible) {
                label.element.style.display = 'none';
            }
        });
    }

    setTimeScale(scale) {
        this.timeScale = scale;
    }

    update(deltaTime) {
        // Update shader uniforms
        this.starMaterial.uniforms.time.value = this.time;
        this.nebulaMaterial.uniforms.time.value = this.time;
        
        // Update orbital positions
        this.updateOrbits(deltaTime);
        
        // Update labels
        this.updateLabels();
    }

    getCelestialBody(name) {
        return this.celestialBodies.get(name);
    }

    dispose() {
        // Clean up labels
        this.labels.forEach(label => {
            if (label.element.parentNode) {
                label.element.parentNode.removeChild(label.element);
            }
        });
        this.labels = [];
    }
}


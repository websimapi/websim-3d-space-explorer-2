import { CelestialUtils } from './celestial-data.js';

export class SpaceUI {
    constructor(celestialRenderer, spaceControls) {
        this.celestialRenderer = celestialRenderer;
        this.spaceControls = spaceControls;
        this.selectedObject = null;
        this.quickFocusRequested = false;
        
        this.setupEventListeners();
        this.hideLoading();
    }

    setupEventListeners() {
        // System selector
        const systemSelect = document.getElementById('system-select');
        systemSelect.addEventListener('change', (e) => this.switchSystem(e.target.value));
        
        // Control buttons
        document.getElementById('reset-view').addEventListener('click', () => this.resetView());
        document.getElementById('toggle-labels').addEventListener('click', () => this.toggleLabels());
        document.getElementById('speed-control').addEventListener('click', () => this.cycleSpeed());
        document.getElementById('close-panel').addEventListener('click', () => this.hideInfoPanel());
        
        // Add double-click for quick object focus
        document.addEventListener('dblclick', (e) => this.handleDoubleClick(e));
    }

    hideLoading() {
        // Hide loading screen faster and more reliably
        setTimeout(() => {
            const loadingScreen = document.getElementById('loading-screen');
            if (loadingScreen) {
                loadingScreen.style.opacity = '0';
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                }, 300);
            }
        }, 1000);
    }

    switchSystem(systemName) {
        const currentLocation = document.getElementById('current-location');
        const currentSystem = document.getElementById('current-system');
        
        switch (systemName) {
            case 'solar':
                currentSystem.textContent = 'Solar System';
                currentLocation.textContent = 'Inner Planets Region';
                this.focusOnObject('Sun');
                break;
            case 'alpha-centauri':
                currentSystem.textContent = 'Alpha Centauri';
                currentLocation.textContent = 'Triple Star System';
                break;
            case 'local-stars':
                currentSystem.textContent = 'Local Stellar Neighborhood';
                currentLocation.textContent = '25 Light Year Radius';
                break;
            case 'milky-way':
                currentSystem.textContent = 'Milky Way Galaxy';
                currentLocation.textContent = 'Galactic Overview';
                break;
        }
    }

    resetView() {
        const sun = this.celestialRenderer.getCelestialBody('Sun');
        if (sun) {
            this.spaceControls.resetView(sun);
        }
        this.hideInfoPanel();
        this.updateLocationInfo(this.spaceControls.camera.position);
    }

    toggleLabels() {
        this.celestialRenderer.toggleLabels();
        const button = document.getElementById('toggle-labels');
        button.textContent = this.celestialRenderer.labelsVisible ? 'Hide Labels' : 'Show Labels';
    }

    cycleSpeed() {
        const speeds = [0.1, 0.5, 1, 2, 5, 10, 50, 100, 1000];
        const currentSpeed = this.celestialRenderer.timeScale;
        const currentIndex = speeds.indexOf(currentSpeed);
        const nextIndex = (currentIndex + 1) % speeds.length;
        const newSpeed = speeds[nextIndex];
        
        this.celestialRenderer.setTimeScale(newSpeed);
        
        const button = document.getElementById('speed-control');
        if (newSpeed >= 1) {
            button.textContent = `Time: ${newSpeed}x`;
        } else {
            button.textContent = `Time: ${newSpeed}x`;
        }
    }

    focusOnObject(objectName) {
        const object = this.celestialRenderer.getCelestialBody(objectName);
        if (object) {
            this.spaceControls.resetView(object);
            this.showObjectInfo(object);
        }
    }

    showObjectInfo(object) {
        this.selectedObject = object;
        const panel = document.getElementById('info-panel');
        const nameElement = document.getElementById('object-name');
        const detailsElement = document.getElementById('object-details');
        
        nameElement.textContent = object.userData.name;
        detailsElement.innerHTML = this.generateObjectDetails(object.userData);
        
        panel.classList.remove('hidden');
    }

    hideInfoPanel() {
        const panel = document.getElementById('info-panel');
        panel.classList.add('hidden');
        this.selectedObject = null;
    }

    generateObjectDetails(userData) {
        const data = userData.data;
        let html = '';
        
        if (userData.type === 'star') {
            html += this.createDetailRow('Type', data.type);
            html += this.createDetailRow('Mass', `${data.mass} M☉`);
            html += this.createDetailRow('Radius', `${data.radius} R☉`);
            html += this.createDetailRow('Temperature', `${data.temperature.toLocaleString()} K`);
            html += this.createDetailRow('Luminosity', `${data.luminosity} L☉`);
            if (data.age) {
                html += this.createDetailRow('Age', `${(data.age / 1e9).toFixed(1)} billion years`);
            }
        } else if (userData.type === 'planet') {
            html += this.createDetailRow('Type', this.capitalize(data.type.replace('_', ' ')));
            html += this.createDetailRow('Mass', CelestialUtils.formatMass(data.mass));
            html += this.createDetailRow('Radius', `${data.radius.toLocaleString()} km`);
            html += this.createDetailRow('Distance from Sun', `${data.distance} AU`);
            html += this.createDetailRow('Orbital Period', `${data.period.toLocaleString()} days`);
            html += this.createDetailRow('Surface Gravity', `${data.gravity?.toFixed(1) || 'N/A'} m/s²`);
            
            if (data.atmosphere) {
                html += this.createDetailRow('Atmosphere', data.atmosphere.composition || 'Complex mixture');
                if (data.atmosphere.pressure) {
                    html += this.createDetailRow('Atmospheric Pressure', `${data.atmosphere.pressure} bar`);
                }
            }
            
            if (data.moons && data.moons.length > 0) {
                html += this.createDetailRow('Moons', data.moons.length.toString());
            }
        } else if (userData.type === 'moon') {
            html += this.createDetailRow('Parent', userData.parent.userData.name);
            html += this.createDetailRow('Radius', `${data.radius.toLocaleString()} km`);
            html += this.createDetailRow('Orbital Distance', CelestialUtils.formatDistance(data.distance));
            html += this.createDetailRow('Orbital Period', `${data.period.toFixed(2)} days`);
        }
        
        return html;
    }

    createDetailRow(label, value) {
        return `
            <div class="detail-row">
                <span class="detail-label">${label}:</span>
                <span class="detail-value">${value}</span>
            </div>
        `;
    }

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    updateLocationInfo(cameraPosition) {
        // More accurate location updates
        const locationElement = document.getElementById('current-location');
        const distance = cameraPosition.length();
        
        // Convert to more meaningful units
        const au = distance / (149597870.7 * 0.1); // Adjusted for our scale
        
        if (au < 0.1) {
            locationElement.textContent = `Near Surface (${(au * 149597870.7).toFixed(0)} km)`;
        } else if (au < 1) {
            locationElement.textContent = `Inner System (${au.toFixed(2)} AU)`;
        } else if (au < 5) {
            locationElement.textContent = `Inner Planets (${au.toFixed(1)} AU)`;
        } else if (au < 30) {
            locationElement.textContent = `Outer Planets (${au.toFixed(1)} AU)`;
        } else if (au < 100) {
            locationElement.textContent = `Kuiper Belt (${au.toFixed(0)} AU)`;
        } else {
            const ly = au / 63241;
            locationElement.textContent = `Interstellar (${ly.toFixed(2)} LY)`;
        }
    }

    handleDoubleClick(event) {
        // Quick focus on clicked object
        const canvas = document.getElementById('space-canvas');
        const rect = canvas.getBoundingClientRect();
        if (event.target === canvas) {
            // Will be handled by the raycaster in main.js
            this.quickFocusRequested = true;
        }
    }

    handleObjectClick(intersectedObject) {
        if (intersectedObject && intersectedObject.userData) {
            this.showObjectInfo(intersectedObject);
            
            // Auto-focus if double-click was detected
            if (this.quickFocusRequested) {
                this.focusOnObject(intersectedObject.userData.name);
                this.quickFocusRequested = false;
            }
        }
    }
}
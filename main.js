import * as THREE from 'three';
import { SpaceControls } from './controls.js';
import { CelestialRenderer } from './celestial-bodies.js';
import { SpaceUI } from './ui.js';

class SpaceExplorer {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.celestialRenderer = null;
        this.ui = null;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        
        this.clock = new THREE.Clock();
        this.lastTime = 0;
        
        this.init();
    }

    init() {
        this.setupScene();
        this.setupRenderer();
        this.setupCamera();
        this.setupControls();
        this.setupCelestialRenderer();
        this.setupUI();
        this.setupEventListeners();
        this.animate();
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000002);
        
        // Enhanced ambient light for better visibility
        const ambientLight = new THREE.AmbientLight(0x202040, 0.15);
        this.scene.add(ambientLight);
        
        // Add subtle directional light for depth
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.05);
        dirLight.position.set(1, 1, 0.5);
        this.scene.add(dirLight);
    }

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: document.getElementById('space-canvas'),
            antialias: true,
            powerPreference: 'high-performance',
            alpha: false
        });
        
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
        this.renderer.gammaFactor = 2.2;
    }

    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1e15
        );
        
        // Start near Earth
        this.camera.position.set(0, 0, 200000000); // 200,000 km from center
    }

    setupControls() {
        this.controls = new SpaceControls(this.camera, this.renderer);
    }

    setupCelestialRenderer() {
        this.celestialRenderer = new CelestialRenderer(this.scene, this.camera);
        this.celestialRenderer.createSolarSystem();
    }

    setupUI() {
        this.ui = new SpaceUI(this.celestialRenderer, this.controls);
    }

    setupEventListeners() {
        // Window resize
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Mouse click for object selection
        this.renderer.domElement.addEventListener('click', (event) => this.onMouseClick(event));
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (event) => {
            switch (event.code) {
                case 'KeyR':
                    this.ui.resetView();
                    break;
                case 'KeyL':
                    this.ui.toggleLabels();
                    break;
                case 'KeyT':
                    this.ui.cycleSpeed();
                    break;
                case 'Escape':
                    this.ui.hideInfoPanel();
                    break;
            }
        });
    }

    onWindowResize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        
        this.renderer.setSize(width, height);
    }

    onMouseClick(event) {
        // Calculate mouse position in normalized device coordinates
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        // Update the picking ray with the camera and mouse position
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        // Calculate objects intersecting the picking ray
        const intersects = this.raycaster.intersectObjects(this.scene.children, true);
        
        if (intersects.length > 0) {
            const intersectedObject = intersects[0].object;
            if (intersectedObject.userData && intersectedObject.userData.type) {
                this.ui.handleObjectClick(intersectedObject);
            }
        } else {
            // Click on empty space - hide info panel
            this.ui.hideInfoPanel();
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        const deltaTime = this.clock.getDelta();
        
        // Update controls
        this.controls.update(deltaTime);
        
        // Update celestial bodies
        this.celestialRenderer.update(deltaTime);
        
        // Update UI
        this.ui.updateLocationInfo(this.camera.position);
        
        // Render the scene
        this.renderer.render(this.scene, this.camera);
    }

    dispose() {
        this.controls.dispose();
        this.celestialRenderer.dispose();
        this.renderer.dispose();
    }
}

// Start the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SpaceExplorer();
});
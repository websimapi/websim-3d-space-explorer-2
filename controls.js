import * as THREE from 'three';

export class SpaceControls {
    constructor(camera, renderer) {
        this.camera = camera;
        this.renderer = renderer;
        this.canvas = renderer.domElement;
        
        // Movement state
        this.keys = {};
        this.mouseX = 0;
        this.mouseY = 0;
        this.isPointerLocked = false;
        
        // Camera rotation limits
        this.minPolarAngle = 0; // 0 = straight up
        this.maxPolarAngle = Math.PI; // PI = straight down
        
        // Movement settings
        this.movementSpeed = 1000; // km/s
        this.mouseSensitivity = 0.002;
        this.inertia = 0.9;
        this.velocity = new THREE.Vector3();
        
        // Zoom settings
        this.minFov = 10;
        this.maxFov = 120;
        this.defaultFov = 75;
        
        // Mobile support
        this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        this.joystick = null;
        this.touchControls = { x: 0, y: 0 };
        this.lastPinchDistance = 0;
        
        this.setupEventListeners();
        this.setupMobileControls();
    }

    setupEventListeners() {
        // Keyboard events
        document.addEventListener('keydown', (e) => this.onKeyDown(e));
        document.addEventListener('keyup', (e) => this.onKeyUp(e));
        
        // Mouse events
        this.canvas.addEventListener('click', () => this.requestPointerLock());
        document.addEventListener('pointerlockchange', () => this.onPointerLockChange());
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));
        
        // Wheel event for zoom
        this.canvas.addEventListener('wheel', (e) => this.onWheel(e));
        
        // Touch events for mobile
        if (this.isMobile) {
            this.canvas.addEventListener('touchstart', (e) => this.onTouchStart(e));
            this.canvas.addEventListener('touchmove', (e) => this.onTouchMove(e));
            this.canvas.addEventListener('touchend', (e) => this.onTouchEnd(e));
        }
    }

    setupMobileControls() {
        if (!this.isMobile) return;
        
        // Load nipple.js for mobile joystick
        import('nipple').then((nipplejs) => {
            const joystickContainer = document.getElementById('movement-joystick');
            if (joystickContainer) {
                this.joystick = nipplejs.default.create({
                    zone: joystickContainer,
                    mode: 'static',
                    position: { left: '50px', bottom: '50px' },
                    color: 'rgba(0, 212, 255, 0.5)',
                    size: 100
                });

                this.joystick.on('move', (evt, data) => {
                    if (data.vector) {
                        this.touchControls.x = data.vector.x;
                        this.touchControls.y = -data.vector.y; // Invert Y for forward/backward
                    }
                });

                this.joystick.on('end', () => {
                    this.touchControls.x = 0;
                    this.touchControls.y = 0;
                });
            }
        }).catch(() => {
            console.log('Mobile controls not available');
        });
    }

    requestPointerLock() {
        if (!this.isMobile) {
            this.canvas.requestPointerLock();
        }
    }

    onPointerLockChange() {
        this.isPointerLocked = document.pointerLockElement === this.canvas;
    }

    onKeyDown(event) {
        this.keys[event.code] = true;
        
        // Prevent default for WASD keys
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft'].includes(event.code)) {
            event.preventDefault();
        }
    }

    onKeyUp(event) {
        this.keys[event.code] = false;
    }

    onMouseMove(event) {
        if (!this.isPointerLocked || this.isMobile) return;
        
        const movementX = event.movementX || 0;
        const movementY = event.movementY || 0;
        
        this.mouseX += movementX * this.mouseSensitivity;
        this.mouseY += movementY * this.mouseSensitivity;
        
        // Clamp vertical rotation
        this.mouseY = Math.max(-Math.PI/2, Math.min(Math.PI/2, this.mouseY));
    }

    onTouchStart(event) {
        if (event.touches.length === 1) {
            this.lastTouchX = event.touches[0].clientX;
            this.lastTouchY = event.touches[0].clientY;
        } else if (event.touches.length === 2) {
            // Start pinch gesture
            const dx = event.touches[0].clientX - event.touches[1].clientX;
            const dy = event.touches[0].clientY - event.touches[1].clientY;
            this.lastPinchDistance = Math.sqrt(dx * dx + dy * dy);
        }
    }

    onTouchMove(event) {
        event.preventDefault();
        
        if (event.touches.length === 1) {
            const deltaX = event.touches[0].clientX - this.lastTouchX;
            const deltaY = event.touches[0].clientY - this.lastTouchY;
            
            this.mouseX += deltaX * this.mouseSensitivity * 0.5;
            this.mouseY += deltaY * this.mouseSensitivity * 0.5;
            
            // Clamp vertical rotation
            this.mouseY = Math.max(-Math.PI/2, Math.min(Math.PI/2, this.mouseY));
            
            this.lastTouchX = event.touches[0].clientX;
            this.lastTouchY = event.touches[0].clientY;
        } else if (event.touches.length === 2) {
            // Handle pinch zoom
            const dx = event.touches[0].clientX - event.touches[1].clientX;
            const dy = event.touches[0].clientY - event.touches[1].clientY;
            const currentDistance = Math.sqrt(dx * dx + dy * dy);
            
            if (this.lastPinchDistance > 0) {
                const scale = this.lastPinchDistance / currentDistance;
                this.adjustZoom(scale > 1 ? 1 : -1, 0.1);
            }
            
            this.lastPinchDistance = currentDistance;
        }
    }

    onTouchEnd(event) {
        // Handle touch end if needed
    }

    onWheel(event) {
        event.preventDefault();
        
        // Zoom camera by adjusting FOV
        this.adjustZoom(event.deltaY, 0.05);
    }

    adjustZoom(direction, intensity) {
        const zoomFactor = direction > 0 ? 1 + intensity : 1 - intensity;
        const newFov = this.camera.fov * zoomFactor;
        
        this.camera.fov = Math.max(this.minFov, Math.min(this.maxFov, newFov));
        this.camera.updateProjectionMatrix();
        
        // Update movement speed based on zoom level
        const zoomLevel = this.defaultFov / this.camera.fov;
        this.movementSpeed = Math.max(100, 1000 * zoomLevel);
    }

    update(deltaTime) {
        // Update camera rotation
        const euler = new THREE.Euler(this.mouseY, this.mouseX, 0, 'YXZ');
        this.camera.quaternion.setFromEuler(euler);
        
        // Calculate movement direction
        const direction = new THREE.Vector3();
        const forward = new THREE.Vector3(0, 0, -1);
        const right = new THREE.Vector3(1, 0, 0);
        const up = new THREE.Vector3(0, 1, 0);
        
        forward.applyQuaternion(this.camera.quaternion);
        right.applyQuaternion(this.camera.quaternion);
        up.applyQuaternion(this.camera.quaternion);
        
        // Desktop controls (WASD)
        if (!this.isMobile) {
            if (this.keys['KeyW']) direction.add(forward);
            if (this.keys['KeyS']) direction.sub(forward);
            if (this.keys['KeyA']) direction.sub(right);
            if (this.keys['KeyD']) direction.add(right);
            if (this.keys['Space']) direction.add(up);
            if (this.keys['ShiftLeft']) direction.sub(up);
        } else {
            // Mobile controls (joystick)
            if (Math.abs(this.touchControls.x) > 0.1 || Math.abs(this.touchControls.y) > 0.1) {
                direction.add(forward.clone().multiplyScalar(this.touchControls.y));
                direction.add(right.clone().multiplyScalar(this.touchControls.x));
            }
        }
        
        // Apply movement with inertia
        if (direction.length() > 0) {
            direction.normalize();
            direction.multiplyScalar(this.movementSpeed * deltaTime);
            this.velocity.lerp(direction, 1 - this.inertia);
        } else {
            this.velocity.multiplyScalar(this.inertia);
        }
        
        // Update camera position
        this.camera.position.add(this.velocity);
    }

    resetView(target) {
        // Reset to a default view of the target
        if (target) {
            const distance = target.userData.radius ? target.userData.radius * 3 : 100000;
            this.camera.position.copy(target.position);
            this.camera.position.z += distance;
            this.camera.position.y += distance * 0.3;
            this.camera.lookAt(target.position);
            
            // Reset rotation tracking
            const euler = new THREE.Euler();
            euler.setFromQuaternion(this.camera.quaternion, 'YXZ');
            this.mouseX = euler.y;
            this.mouseY = euler.x;
            
            // Reset FOV for better viewing
            this.camera.fov = this.defaultFov;
            this.camera.updateProjectionMatrix();
        }
        
        this.velocity.set(0, 0, 0);
    }

    dispose() {
        // Clean up event listeners
        document.removeEventListener('keydown', (e) => this.onKeyDown(e));
        document.removeEventListener('keyup', (e) => this.onKeyUp(e));
        document.removeEventListener('pointerlockchange', () => this.onPointerLockChange());
        document.removeEventListener('mousemove', (e) => this.onMouseMove(e));
        
        if (this.joystick) {
            this.joystick.destroy();
        }
    }
}
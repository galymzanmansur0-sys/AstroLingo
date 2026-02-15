// 3D Space Scene with Three.js
import { createZhuldyzMesh } from './zhuldyz-character.js';

export class SpaceScene {
    constructor(canvas) {
        this.canvas = canvas;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.planets = [];
        this.stars = [];
        this.animationId = null;

        // Interactive state
        this.isDragging = false;
        this.previousMousePosition = { x: 0, y: 0 };
        this.targetRotation = { x: 0, y: 0 };
        this.cameraDistance = 30;
    }

    init() {
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0e27);
        this.scene.fog = new THREE.FogExp2(0x0a0e27, 0.02);

        // Camera setup
        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.updateCameraPosition();

        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;

        // Create solar system
        this.createStars();
        this.createSun();
        this.createPlanets();
        this.createCharacter();

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
        this.scene.add(ambientLight);

        // Input handling
        this.setupControls();

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());

        // Start animation
        this.animate();
    }

    setupControls() {
        // Mouse/Touch controls for rotation and zoom
        this.canvas.addEventListener('mousedown', (e) => {
            this.isDragging = true;
            this.previousMousePosition = { x: e.clientX, y: e.clientY };
        });

        window.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                const deltaMove = {
                    x: e.clientX - this.previousMousePosition.x,
                    y: e.clientY - this.previousMousePosition.y
                };

                this.targetRotation.y -= deltaMove.x * 0.005;
                this.targetRotation.x -= deltaMove.y * 0.005;

                // Limit vertical rotation
                this.targetRotation.x = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, this.targetRotation.x));

                this.previousMousePosition = { x: e.clientX, y: e.clientY };
                this.updateCameraPosition();
            }
        });

        window.addEventListener('mouseup', () => {
            this.isDragging = false;
        });

        // Wheel zoom
        this.canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            this.cameraDistance += e.deltaY * 0.05;
            this.cameraDistance = Math.max(10, Math.min(100, this.cameraDistance));
            this.updateCameraPosition();
        });

        // Touch support
        this.canvas.addEventListener('touchstart', (e) => {
            this.isDragging = true;
            this.previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        });

        this.canvas.addEventListener('touchmove', (e) => {
            if (this.isDragging) {
                const deltaMove = {
                    x: e.touches[0].clientX - this.previousMousePosition.x,
                    y: e.touches[0].clientY - this.previousMousePosition.y
                };

                this.targetRotation.y -= deltaMove.x * 0.01;
                this.targetRotation.x -= deltaMove.y * 0.01;

                this.previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
                this.updateCameraPosition();
            }
        });

        this.canvas.addEventListener('touchend', () => {
            this.isDragging = false;
        });
    }

    updateCameraPosition() {
        // Convert spherical coordinates to cartesian
        const y = this.cameraDistance * Math.sin(this.targetRotation.x);
        const r = this.cameraDistance * Math.cos(this.targetRotation.x);
        const x = r * Math.sin(this.targetRotation.y);
        const z = r * Math.cos(this.targetRotation.y);

        if (this.camera) {
            this.camera.position.set(x, y, z);
            this.camera.lookAt(0, 0, 0);
        }
    }

    createTexture(color, noiseScale = 1) {
        const size = 512;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // Base color
        ctx.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
        ctx.fillRect(0, 0, size, size);

        // Noise
        for (let i = 0; i < 5000 * noiseScale; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const r = Math.random() * 2;
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.1})`;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }

        // Stripes (Gas giants style)
        if (noiseScale > 1.5) {
            ctx.globalCompositeOperation = 'overlay';
            const gradient = ctx.createLinearGradient(0, 0, 0, size);
            for (let i = 0; i < 10; i++) {
                gradient.addColorStop(i / 10, `rgba(0,0,0,${Math.random() * 0.2})`);
            }
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, size, size);
        }

        const texture = new THREE.CanvasTexture(canvas);
        return texture;
    }

    createStars() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsCount = 8000;
        const positions = new Float32Array(starsCount * 3);
        const colors = new Float32Array(starsCount * 3);

        for (let i = 0; i < starsCount * 3; i += 3) {
            const r = 150 + Math.random() * 400;
            const theta = 2 * Math.PI * Math.random();
            const phi = Math.acos(2 * Math.random() - 1);

            positions[i] = r * Math.sin(phi) * Math.cos(theta);
            positions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
            positions[i + 2] = r * Math.cos(phi);

            const colorType = Math.random();
            if (colorType > 0.95) { // Super bright
                colors[i] = 1; colors[i + 1] = 1; colors[i + 2] = 1;
            } else if (colorType > 0.8) { // Blue
                colors[i] = 0.6; colors[i + 1] = 0.8; colors[i + 2] = 1;
            } else if (colorType > 0.7) { // Golden
                colors[i] = 1; colors[i + 1] = 0.9; colors[i + 2] = 0.5;
            } else {
                colors[i] = 0.8; colors[i + 1] = 0.8; colors[i + 2] = 0.9;
            }
        }

        starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        starsGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const starsMaterial = new THREE.PointsMaterial({
            size: 0.7,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true
        });

        const stars = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(stars);
        this.stars.push(stars);

        // Add Nebula effect
        this.createNebula();
    }

    createNebula() {
        const nebulaCount = 5;
        for (let i = 0; i < nebulaCount; i++) {
            const size = 150 + Math.random() * 200;
            const geo = new THREE.PlaneGeometry(size, size);

            // Nebula texture simulation with canvas
            const canvas = document.createElement('canvas');
            canvas.width = 256; canvas.height = 256;
            const ctx = canvas.getContext('2d');
            const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);

            const colors = [
                'rgba(45, 27, 78, 0.2)', // Purple
                'rgba(11, 24, 60, 0.2)', // Deep Blue
                'rgba(74, 158, 255, 0.1)' // Light Blue
            ];
            const color = colors[Math.floor(Math.random() * colors.length)];

            grad.addColorStop(0, color);
            grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 256, 256);

            const tex = new THREE.CanvasTexture(canvas);
            const mat = new THREE.MeshBasicMaterial({
                map: tex,
                transparent: true,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                side: THREE.DoubleSide
            });

            const nebula = new THREE.Mesh(geo, mat);
            const r = 200;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            nebula.position.set(
                r * Math.sin(phi) * Math.cos(theta),
                r * Math.sin(phi) * Math.sin(theta),
                r * Math.cos(phi)
            );
            nebula.lookAt(0, 0, 0);
            this.scene.add(nebula);
        }
    }

    createSun() {
        // Sun Mesh with glowing shader-like material
        const geometry = new THREE.SphereGeometry(3, 64, 64);
        const texture = this.createTexture(0xffd700, 2);
        const material = new THREE.MeshStandardMaterial({
            map: texture,
            emissive: 0xffa500,
            emissiveIntensity: 1,
            color: 0xffd700
        });
        const sun = new THREE.Mesh(geometry, material);
        this.scene.add(sun);

        // Enhanced Sun Glow
        const glowGeo = new THREE.SphereGeometry(3.5, 32, 32);
        const glowMat = new THREE.MeshBasicMaterial({
            color: 0xffae00,
            transparent: true,
            opacity: 0.3,
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide
        });
        const glow = new THREE.Mesh(glowGeo, glowMat);
        sun.add(glow);

        // Light
        const sunLight = new THREE.PointLight(0xffffff, 2.5, 150);
        sunLight.position.set(0, 0, 0);
        sunLight.castShadow = true;
        this.scene.add(sunLight);
    }

    createPlanets() {
        const planetData = [
            { name: 'Mercury', size: 0.4, distance: 6, color: 0x8c7853, speed: 0.015, type: 'rocky' },
            { name: 'Venus', size: 0.8, distance: 9, color: 0xffc649, speed: 0.012, type: 'atmosphere' },
            { name: 'Earth', size: 0.85, distance: 13, color: 0x4a9eff, speed: 0.01, type: 'water' },
            { name: 'Mars', size: 0.5, distance: 17, color: 0xef4444, speed: 0.008, type: 'rocky' },
            { name: 'Jupiter', size: 2.5, distance: 24, color: 0xd8ca9d, speed: 0.004, type: 'gas' },
            { name: 'Saturn', size: 2.1, distance: 32, color: 0xfad5a5, speed: 0.003, type: 'rings' },
            { name: 'Uranus', size: 1.5, distance: 40, color: 0x93b8be, speed: 0.002, type: 'gas' },
            { name: 'Neptune', size: 1.5, distance: 48, color: 0x4b70dd, speed: 0.001, type: 'gas' }
        ];

        planetData.forEach((data, index) => {
            const planetGroup = new THREE.Group();

            // Planet Mesh
            const geometry = new THREE.SphereGeometry(data.size, 32, 32);
            const texture = this.createTexture(data.color, data.type === 'gas' ? 2 : 1);

            const material = new THREE.MeshStandardMaterial({
                map: texture,
                roughness: 0.7,
                metalness: 0.1
            });

            const planet = new THREE.Mesh(geometry, material);
            planet.position.x = data.distance;
            planet.castShadow = true;
            planet.receiveShadow = true;

            // Interaction data
            planet.userData = { name: data.name, distance: data.distance };

            planetGroup.add(planet);

            // Atmosphere for Earth
            if (data.name === 'Earth' || data.name === 'Venus') {
                const atmosGeo = new THREE.SphereGeometry(data.size * 1.05, 32, 32);
                const atmosMat = new THREE.MeshBasicMaterial({
                    color: data.name === 'Earth' ? 0x4a9eff : 0xffc649,
                    transparent: true,
                    opacity: 0.2,
                    side: THREE.BackSide
                });
                const atmosphere = new THREE.Mesh(atmosGeo, atmosMat);
                planetGroup.add(atmosphere);
            }

            // Saturn Rings
            if (data.type === 'rings') {
                const ringGeo = new THREE.RingGeometry(data.size * 1.4, data.size * 2.2, 64);
                const ringMat = new THREE.MeshBasicMaterial({
                    color: 0xcdb891,
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.6
                });
                const ring = new THREE.Mesh(ringGeo, ringMat);
                ring.rotation.x = Math.PI / 2.5;
                ring.position.x = data.distance;
                planetGroup.add(ring);
            }

            // Orbit path
            const orbitCurve = new THREE.EllipseCurve(
                0, 0,
                data.distance, data.distance,
                0, 2 * Math.PI,
                false,
                0
            );
            const orbitPoints = orbitCurve.getPoints(128); // Smoother
            const orbitGeo = new THREE.BufferGeometry().setFromPoints(
                orbitPoints.map(p => new THREE.Vector3(p.x, 0, p.y))
            );
            const orbitMat = new THREE.LineBasicMaterial({
                color: 0x4a9eff,
                transparent: true,
                opacity: 0.15
            });
            const orbit = new THREE.Line(orbitGeo, orbitMat);
            orbit.rotation.x = Math.PI / 2;
            this.scene.add(orbit);

            this.scene.add(planetGroup);
            this.planets.push({
                group: planetGroup,
                mesh: planet,
                distance: data.distance,
                speed: data.speed,
                angle: (index * Math.PI) / 4
            });
        });
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        // Rotate planets around sun
        this.planets.forEach(planet => {
            planet.angle += planet.speed;
            planet.group.position.x = Math.cos(planet.angle) * planet.distance;
            planet.group.position.z = Math.sin(planet.angle) * planet.distance;

            // Self rotation
            planet.mesh.rotation.y += 0.005;
        });

        // Face glow to camera
        if (this.sunGlow) {
            this.sunGlow.lookAt(this.camera.position);
        }

        // Animate Zhuldyz
        if (this.zhuldyz && this.zhuldyz.userData.animate) {
            const time = Date.now() * 0.001;
            this.zhuldyz.userData.animate(time);
        }

        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    dispose() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.canvas.removeEventListener('mousedown', null);
        window.removeEventListener('mousemove', null);
        window.removeEventListener('mouseup', null);
    }
}


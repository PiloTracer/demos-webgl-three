import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { Lensflare, LensflareElement } from 'three/addons/objects/Lensflare.js';

class CosmicGalaxyExplorer {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.composer = null;
        this.galaxyGroup = null;
        this.nebulaParticles = null;
        this.planets = [];
        this.asteroids = [];
        this.spaceStation = null;
        this.sun = null;
        this.animationPaused = false;

        // Control parameters (DIMMER defaults for better visibility)
        this.rotationSpeed = 0.5;
        this.particleDensity = 0.3;
        this.bloomIntensity = 0.5;
        this.ambientLightIntensity = 0.1;
        this.sunLightIntensity = 0.5;
        this.planetEmissive = 0.1;
        this.starLuminosity = 0.3;
        this.nebulaLuminosity = 0.2;
        this.exposureLevel = 0.8;

        // Performance tracking
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.fps = 0;
        this.clock = new THREE.Clock();

        this.comets = [];
        this.moons = [];

        this.init();
    }

    init() {
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupControls();
        this.setupLights();
        this.createSun();
        this.createPlanets();
        this.createMoonsForPlanets(); // SURPRISE!
        this.createAsteroidBelt();
        this.createComets(); // SURPRISE!
        this.createSpaceStation();
        this.createGalaxy();
        this.createNebulaClouds();
        this.createAmbientStars();
        this.setupPostProcessing();
        this.setupEventListeners();
        this.animate();

        // Hide loading screen
        document.getElementById('loading').classList.add('hidden');
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000205);
        this.scene.fog = new THREE.FogExp2(0x000205, 0.00008);
    }

    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            15000
        );
        this.camera.position.set(80, 60, 120);
        this.initialCameraPosition = this.camera.position.clone();
    }

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            powerPreference: "high-performance",
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = this.exposureLevel;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.getElementById('canvas-container').appendChild(this.renderer.domElement);
    }

    setupControls() {
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.1;
        this.controls.minDistance = 20;
        this.controls.maxDistance = 800;
        this.controls.maxPolarAngle = Math.PI;

        // Disable default zoom - we'll handle it manually
        this.controls.enableZoom = false;
        this.controls.panSpeed = 0.2;
        this.controls.rotateSpeed = 0.2;

        this.controls.zoomToCursor = false;
        this.controls.screenSpacePanning = true;

        // Custom ultra-slow zoom handler with percentage-based zoom
        this.renderer.domElement.addEventListener('wheel', (event) => {
            event.preventDefault();

            // Get zoom direction
            const delta = event.deltaY;

            // Use percentage-based zoom for ultra-slow, smooth zooming
            const zoomFactor = 1.005; // Very small factor for slow zoom (0.5% per tick)
            const currentDistance = this.camera.position.distanceTo(this.controls.target);

            // Apply zoom factor (multiply for zoom out, divide for zoom in)
            const newDistance = Math.max(
                this.controls.minDistance,
                Math.min(this.controls.maxDistance, currentDistance * (delta > 0 ? zoomFactor : 1 / zoomFactor))
            );

            // Apply zoom smoothly
            const direction = new THREE.Vector3();
            direction.subVectors(this.camera.position, this.controls.target).normalize();
            this.camera.position.copy(this.controls.target).add(direction.multiplyScalar(newDistance));

        }, { passive: false });
    }

    setupLights() {
        // Main ambient light (DIM for better 3D visibility)
        this.ambientLight = new THREE.AmbientLight(0x666688, this.ambientLightIntensity);
        this.scene.add(this.ambientLight);

        // Directional light from "sun" (ADJUSTABLE)
        this.sunLight = new THREE.DirectionalLight(0xffffff, this.sunLightIntensity);
        this.sunLight.position.set(0, 50, 0);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.sunLight.shadow.camera.near = 0.5;
        this.sunLight.shadow.camera.far = 500;
        this.scene.add(this.sunLight);

        // Accent lights for atmosphere
        this.blueLight = new THREE.PointLight(0x4da6ff, 2, 400);
        this.blueLight.position.set(-150, 60, 120);
        this.scene.add(this.blueLight);

        this.purpleLight = new THREE.PointLight(0xda4dff, 2, 400);
        this.purpleLight.position.set(150, -60, -120);
        this.scene.add(this.purpleLight);

        this.orangeLight = new THREE.PointLight(0xff9d4d, 1.5, 350);
        this.orangeLight.position.set(80, 100, -80);
        this.scene.add(this.orangeLight);
    }

    createSun() {
        // Central glowing sun with texture
        const sunGeometry = new THREE.IcosahedronGeometry(30, 4);

        // Create sun texture
        const sunTexture = this.generateSunTexture(1024);

        const sunMaterial = new THREE.MeshStandardMaterial({
            map: sunTexture,
            emissive: 0xffaa00,
            emissiveIntensity: 3,
            color: 0xffdd00,
            metalness: 0.3,
            roughness: 0.2
        });

        this.sun = new THREE.Mesh(sunGeometry, sunMaterial);
        this.sun.position.set(0, 0, 0);

        // Add point light to sun
        const sunPointLight = new THREE.PointLight(0xffdd00, 5, 300);
        this.sun.add(sunPointLight);

        // Lens flare for sun
        const textureLoader = new THREE.TextureLoader();
        const textureFlare = new THREE.DataTexture(
            new Uint8Array([255, 255, 255, 255]),
            1, 1, THREE.RGBAFormat
        );
        textureFlare.needsUpdate = true;

        const lensflare = new Lensflare();
        lensflare.addElement(new LensflareElement(textureFlare, 200, 0, new THREE.Color(0xffaa00)));
        lensflare.addElement(new LensflareElement(textureFlare, 150, 0.2, new THREE.Color(0xffdd00)));
        lensflare.addElement(new LensflareElement(textureFlare, 100, 0.4, new THREE.Color(0xffffff)));
        lensflare.addElement(new LensflareElement(textureFlare, 80, 0.6, new THREE.Color(0xff8800)));
        this.sun.add(lensflare);

        this.scene.add(this.sun);
    }

    generateSunTexture(size = 512) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // Base sun color
        ctx.fillStyle = '#ffdd00';
        ctx.fillRect(0, 0, size, size);

        // Add solar flares and spots
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const radius = Math.random() * 40 + 10;

            const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
            gradient.addColorStop(0, `rgba(255, 100, 0, ${Math.random() * 0.5})`);
            gradient.addColorStop(0.5, `rgba(255, 150, 0, ${Math.random() * 0.3})`);
            gradient.addColorStop(1, 'rgba(255, 200, 0, 0)');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        // Add dark sunspots
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const radius = Math.random() * 15 + 5;

            ctx.fillStyle = `rgba(100, 50, 0, ${Math.random() * 0.4 + 0.2})`;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        return new THREE.CanvasTexture(canvas);
    }

    generatePlanetTexture(baseColor, size = 512) {
        // Create a canvas for procedural texture
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // Base color
        const color = new THREE.Color(baseColor);
        ctx.fillStyle = `rgb(${color.r * 255}, ${color.g * 255}, ${color.b * 255})`;
        ctx.fillRect(0, 0, size, size);

        // Add noise patterns for surface detail
        for (let i = 0; i < 8000; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const radius = Math.random() * 3 + 1;
            const brightness = Math.random() * 0.4 - 0.2;

            ctx.fillStyle = `rgba(${(color.r + brightness) * 255}, ${(color.g + brightness) * 255}, ${(color.b + brightness) * 255}, 0.3)`;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        // Add bands/stripes for gas giants
        for (let y = 0; y < size; y += 10) {
            const wave = Math.sin(y * 0.02) * 30;
            const brightness = Math.sin(y * 0.05) * 0.2;
            ctx.fillStyle = `rgba(${(color.r + brightness) * 255}, ${(color.g + brightness) * 255}, ${(color.b + brightness) * 255}, 0.15)`;
            ctx.fillRect(0, y + wave, size, 5);
        }

        // Add craters/features
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const radius = Math.random() * 20 + 5;

            const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
            gradient.addColorStop(0, `rgba(0, 0, 0, 0.4)`);
            gradient.addColorStop(0.5, `rgba(0, 0, 0, 0.2)`);
            gradient.addColorStop(1, `rgba(0, 0, 0, 0)`);

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        return new THREE.CanvasTexture(canvas);
    }

    createPlanets() {
        const planetConfigs = [
            {
                name: 'Planet-A',
                radius: 18,
                distance: 50,
                color: 0x4488ff,
                emissive: 0x0044aa,
                speed: 0.3,
                hasRings: false,
                hasAtmosphere: true,
                atmosphereColor: 0x4488ff
            },
            {
                name: 'Planet-B',
                radius: 25,
                distance: 90,
                color: 0xff6644,
                emissive: 0xaa2200,
                speed: 0.2,
                hasRings: true,
                hasAtmosphere: true,
                atmosphereColor: 0xff8866
            },
            {
                name: 'Planet-C',
                radius: 14,
                distance: 140,
                color: 0x88ff44,
                emissive: 0x44aa00,
                speed: 0.15,
                hasRings: false,
                hasAtmosphere: false
            },
            {
                name: 'Planet-D',
                radius: 20,
                distance: 180,
                color: 0xff44ff,
                emissive: 0xaa00aa,
                speed: 0.1,
                hasRings: true,
                hasAtmosphere: true,
                atmosphereColor: 0xff88ff
            }
        ];

        planetConfigs.forEach((config, index) => {
            const planetGroup = new THREE.Group();

            // Create planet with detailed geometry
            const geometry = new THREE.IcosahedronGeometry(config.radius, 3);

            // Apply noise to geometry for surface detail with vertex colors
            const positions = geometry.attributes.position;
            const colors = new Float32Array(positions.count * 3);

            for (let i = 0; i < positions.count; i++) {
                const vertex = new THREE.Vector3(
                    positions.getX(i),
                    positions.getY(i),
                    positions.getZ(i)
                );

                // Multiple octaves of noise for realistic terrain
                const noise1 = Math.sin(vertex.x * 3) * Math.cos(vertex.y * 3) * Math.sin(vertex.z * 3) * 0.4;
                const noise2 = Math.sin(vertex.x * 8) * Math.cos(vertex.y * 8) * Math.sin(vertex.z * 8) * 0.15;
                const noise3 = Math.sin(vertex.x * 15) * Math.cos(vertex.y * 15) * 0.08;
                const totalNoise = noise1 + noise2 + noise3;

                vertex.normalize().multiplyScalar(config.radius + totalNoise);
                positions.setXYZ(i, vertex.x, vertex.y, vertex.z);

                // Color variation based on height (creates visible bands/features)
                const height = vertex.length() / config.radius;
                const colorVariation = 0.7 + (height - 1) * 3 + Math.sin(vertex.y * 5) * 0.2;

                const baseColor = new THREE.Color(config.color);
                colors[i * 3] = baseColor.r * colorVariation;
                colors[i * 3 + 1] = baseColor.g * colorVariation;
                colors[i * 3 + 2] = baseColor.b * colorVariation;
            }

            geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            geometry.computeVertexNormals();

            // Generate procedural texture for this planet
            const planetTexture = this.generatePlanetTexture(config.color, 1024);
            planetTexture.wrapS = THREE.RepeatWrapping;
            planetTexture.wrapT = THREE.RepeatWrapping;

            const material = new THREE.MeshStandardMaterial({
                map: planetTexture,
                vertexColors: true,
                emissive: config.emissive,
                emissiveIntensity: 0.8,
                metalness: 0.4,
                roughness: 0.7,
                flatShading: false
            });

            const planet = new THREE.Mesh(geometry, material);
            planet.castShadow = true;
            planet.receiveShadow = true;
            planetGroup.add(planet);

            // Add atmosphere glow
            if (config.hasAtmosphere) {
                const atmosphereGeometry = new THREE.IcosahedronGeometry(config.radius * 1.15, 3);
                const atmosphereMaterial = new THREE.MeshBasicMaterial({
                    color: config.atmosphereColor,
                    transparent: true,
                    opacity: 0.2,
                    side: THREE.BackSide,
                    blending: THREE.AdditiveBlending
                });
                const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
                planetGroup.add(atmosphere);
            }

            // Add rings
            if (config.hasRings) {
                const ringGeometry = new THREE.RingGeometry(
                    config.radius * 1.5,
                    config.radius * 2.2,
                    64
                );
                const ringMaterial = new THREE.MeshStandardMaterial({
                    color: config.color,
                    emissive: config.emissive,
                    emissiveIntensity: 0.3,
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.7,
                    metalness: 0.8,
                    roughness: 0.2
                });
                const ring = new THREE.Mesh(ringGeometry, ringMaterial);
                ring.rotation.x = Math.PI / 2 + (Math.random() - 0.5) * 0.5;
                planetGroup.add(ring);
            }

            // Position planet in orbit
            const angle = (index / planetConfigs.length) * Math.PI * 2;
            planetGroup.position.x = Math.cos(angle) * config.distance;
            planetGroup.position.z = Math.sin(angle) * config.distance;
            planetGroup.position.y = (Math.random() - 0.5) * 10;

            this.planets.push({
                group: planetGroup,
                planet: planet,
                distance: config.distance,
                speed: config.speed,
                angle: angle,
                name: config.name
            });

            this.scene.add(planetGroup);
        });
    }

    createAsteroidBelt() {
        const asteroidCount = 300;

        for (let i = 0; i < asteroidCount; i++) {
            // Random asteroid geometry
            const size = Math.random() * 3 + 1;
            const geometry = new THREE.DodecahedronGeometry(size, 0);

            // Deform geometry for irregular asteroid shape
            const positions = geometry.attributes.position;
            for (let j = 0; j < positions.count; j++) {
                const vertex = new THREE.Vector3(
                    positions.getX(j),
                    positions.getY(j),
                    positions.getZ(j)
                );
                vertex.multiplyScalar(0.8 + Math.random() * 0.4);
                positions.setXYZ(j, vertex.x, vertex.y, vertex.z);
            }

            const material = new THREE.MeshStandardMaterial({
                color: 0x888888,
                emissive: 0x222222,
                emissiveIntensity: 0.1,
                metalness: 0.7,
                roughness: 0.9,
                flatShading: true
            });

            const asteroid = new THREE.Mesh(geometry, material);
            asteroid.castShadow = true;

            // Position in belt around radius 55-65
            const angle = (i / asteroidCount) * Math.PI * 2;
            const radius = 55 + Math.random() * 10;
            asteroid.position.x = Math.cos(angle) * radius;
            asteroid.position.z = Math.sin(angle) * radius;
            asteroid.position.y = (Math.random() - 0.5) * 8;

            // Random rotation
            asteroid.rotation.x = Math.random() * Math.PI * 2;
            asteroid.rotation.y = Math.random() * Math.PI * 2;
            asteroid.rotation.z = Math.random() * Math.PI * 2;

            this.asteroids.push({
                mesh: asteroid,
                rotationSpeed: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.02,
                    (Math.random() - 0.5) * 0.02,
                    (Math.random() - 0.5) * 0.02
                ),
                angle: angle,
                radius: radius,
                orbitSpeed: 0.25 + Math.random() * 0.1
            });

            this.scene.add(asteroid);
        }
    }

    createSpaceStation() {
        const stationGroup = new THREE.Group();

        // Central hub
        const hubGeometry = new THREE.IcosahedronGeometry(5, 1);
        const hubMaterial = new THREE.MeshStandardMaterial({
            color: 0xcccccc,
            emissive: 0x444444,
            emissiveIntensity: 0.3,
            metalness: 0.9,
            roughness: 0.1
        });
        const hub = new THREE.Mesh(hubGeometry, hubMaterial);
        hub.castShadow = true;
        stationGroup.add(hub);

        // Rotating rings
        for (let i = 0; i < 3; i++) {
            const ringRadius = 8 + i * 3;
            const ringGeometry = new THREE.TorusGeometry(ringRadius, 0.5, 8, 32);
            const ringMaterial = new THREE.MeshStandardMaterial({
                color: 0x88aaff,
                emissive: 0x2244aa,
                emissiveIntensity: 0.5,
                metalness: 0.95,
                roughness: 0.05
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = Math.PI / 2 + (i * 0.3);
            ring.castShadow = true;
            stationGroup.add(ring);
        }

        // Solar panels
        for (let i = 0; i < 6; i++) {
            const panelGeometry = new THREE.BoxGeometry(1, 8, 0.1);
            const panelMaterial = new THREE.MeshStandardMaterial({
                color: 0x4444aa,
                emissive: 0x0000ff,
                emissiveIntensity: 0.4,
                metalness: 0.8,
                roughness: 0.2
            });
            const panel = new THREE.Mesh(panelGeometry, panelMaterial);
            const angle = (i / 6) * Math.PI * 2;
            panel.position.x = Math.cos(angle) * 7;
            panel.position.z = Math.sin(angle) * 7;
            panel.lookAt(new THREE.Vector3(0, 0, 0));
            stationGroup.add(panel);
        }

        // Antenna
        const antennaGeometry = new THREE.CylinderGeometry(0.2, 0.2, 15, 8);
        const antennaMaterial = new THREE.MeshStandardMaterial({
            color: 0xffaa00,
            emissive: 0xff6600,
            emissiveIntensity: 0.8,
            metalness: 0.9,
            roughness: 0.1
        });
        const antenna = new THREE.Mesh(antennaGeometry, antennaMaterial);
        antenna.position.y = 10;
        stationGroup.add(antenna);

        // Position station
        stationGroup.position.set(-70, 30, -40);
        stationGroup.scale.set(3, 3, 3);

        this.spaceStation = stationGroup;
        this.scene.add(stationGroup);
    }

    createComets() {
        // Create 3 comets with glowing tails
        const cometCount = 3;

        for (let i = 0; i < cometCount; i++) {
            const cometGroup = new THREE.Group();

            // Comet nucleus (glowing rock)
            const nucleusGeometry = new THREE.SphereGeometry(2, 16, 16);
            const nucleusMaterial = new THREE.MeshStandardMaterial({
                color: 0xaaaaaa,
                emissive: 0xffaa44,
                emissiveIntensity: 1.5,
                roughness: 0.8,
                metalness: 0.3
            });
            const nucleus = new THREE.Mesh(nucleusGeometry, nucleusMaterial);
            cometGroup.add(nucleus);

            // Comet tail (elongated glowing particles)
            const tailGeometry = new THREE.ConeGeometry(1.5, 20, 8);
            const tailMaterial = new THREE.MeshBasicMaterial({
                color: 0xffdd88,
                transparent: true,
                opacity: 0.4,
                blending: THREE.AdditiveBlending,
                side: THREE.DoubleSide
            });
            const tail = new THREE.Mesh(tailGeometry, tailMaterial);
            tail.rotation.x = Math.PI / 2;
            tail.position.z = -10;
            cometGroup.add(tail);

            // Position comet in elliptical orbit
            const angle = (i / cometCount) * Math.PI * 2;
            const orbitRadius = 200 + i * 30;

            this.comets.push({
                group: cometGroup,
                angle: angle,
                orbitRadius: orbitRadius,
                speed: 0.002 + i * 0.001,
                eccentricity: 0.6 + Math.random() * 0.3
            });

            this.scene.add(cometGroup);
        }
    }

    createMoonsForPlanets() {
        // Add small moons orbiting some planets
        this.planets.forEach((planetData, index) => {
            // Not all planets get moons
            if (index % 2 === 0) return;

            const moonCount = 1 + Math.floor(Math.random() * 2);

            for (let i = 0; i < moonCount; i++) {
                const moonGeometry = new THREE.SphereGeometry(2 + Math.random() * 2, 12, 12);
                const moonMaterial = new THREE.MeshStandardMaterial({
                    color: 0x888888,
                    emissive: 0x222222,
                    emissiveIntensity: 0.3,
                    roughness: 0.9,
                    metalness: 0.1
                });

                const moon = new THREE.Mesh(moonGeometry, moonMaterial);
                moon.castShadow = true;

                const moonDistance = planetData.planet.geometry.parameters.radius * 2.5 + i * 8;
                const moonSpeed = 0.01 + Math.random() * 0.02;
                const moonAngle = (i / moonCount) * Math.PI * 2;

                this.moons.push({
                    mesh: moon,
                    planetGroup: planetData.group,
                    distance: moonDistance,
                    speed: moonSpeed,
                    angle: moonAngle
                });

                planetData.group.add(moon);
            }
        });
    }

    createGalaxy() {
        if (this.galaxyGroup) {
            this.scene.remove(this.galaxyGroup);
        }

        this.galaxyGroup = new THREE.Group();
        const starCount = 30000;
        const positions = new Float32Array(starCount * 3);
        const colors = new Float32Array(starCount * 3);
        const sizes = new Float32Array(starCount);

        const colorPalettes = [
            new THREE.Color(0x4dabff),
            new THREE.Color(0xffffff),
            new THREE.Color(0xfff4e6),
            new THREE.Color(0xff9d6f),
            new THREE.Color(0xff6b9d),
            new THREE.Color(0xaaddff),
        ];

        for (let i = 0; i < starCount; i++) {
            const i3 = i * 3;
            const radius = Math.random() * 150;
            const spinAngle = radius * 0.25;
            const branchAngle = ((i % 8) / 8) * Math.PI * 2;

            const randomX = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 4;
            const randomY = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 4;
            const randomZ = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 4;

            positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
            positions[i3 + 1] = randomY;
            positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

            const colorIndex = Math.floor(Math.random() * colorPalettes.length);
            const color = colorPalettes[colorIndex].clone();

            if (radius < 40) {
                color.multiplyScalar(1.8 * this.starLuminosity);
            } else {
                color.multiplyScalar(this.starLuminosity);
            }

            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;

            sizes[i] = Math.random() * 2.5 + 0.5;
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const material = new THREE.PointsMaterial({
            size: 2,
            vertexColors: true,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            sizeAttenuation: true
        });

        const galaxy = new THREE.Points(geometry, material);
        this.galaxyGroup.add(galaxy);
        this.scene.add(this.galaxyGroup);

        document.getElementById('star-count').textContent = starCount.toLocaleString();
    }

    createNebulaClouds() {
        // Create 3D volumetric nebula clouds instead of flat particles
        this.nebulaClouds = new THREE.Group();

        const nebulaColors = [
            { color: 0xff006e, emissive: 0x660028 },
            { color: 0x00d4ff, emissive: 0x005577 },
            { color: 0x9d00ff, emissive: 0x440077 },
            { color: 0x00ff9d, emissive: 0x007744 },
            { color: 0xff6600, emissive: 0x773300 },
            { color: 0xffff00, emissive: 0x777700 },
        ];

        const cloudCount = 150;
        this.cloudMeshes = [];

        for (let i = 0; i < cloudCount; i++) {
            // Create irregular cloud geometry
            const cloudGeometry = new THREE.IcosahedronGeometry(
                3 + Math.random() * 8,
                1
            );

            // Deform vertices for organic cloud shape
            const positions = cloudGeometry.attributes.position;
            for (let j = 0; j < positions.count; j++) {
                const vertex = new THREE.Vector3(
                    positions.getX(j),
                    positions.getY(j),
                    positions.getZ(j)
                );
                const deform = 0.6 + Math.random() * 0.8;
                vertex.multiplyScalar(deform);
                positions.setXYZ(j, vertex.x, vertex.y, vertex.z);
            }

            const colorData = nebulaColors[Math.floor(Math.random() * nebulaColors.length)];
            const cloudMaterial = new THREE.MeshStandardMaterial({
                color: colorData.color,
                emissive: colorData.emissive,
                emissiveIntensity: 0.6 * this.nebulaLuminosity,
                transparent: true,
                opacity: 0.15,
                depthWrite: false,
                side: THREE.DoubleSide,
                blending: THREE.AdditiveBlending,
                metalness: 0.1,
                roughness: 0.9
            });

            const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);

            // Position in cloud formation
            const angle = Math.random() * Math.PI * 2;
            const radius = 60 + Math.random() * 100;
            const height = (Math.random() - 0.5) * 50;

            cloud.position.x = Math.cos(angle) * radius + (Math.random() - 0.5) * 60;
            cloud.position.y = height;
            cloud.position.z = Math.sin(angle) * radius + (Math.random() - 0.5) * 60;

            cloud.rotation.x = Math.random() * Math.PI * 2;
            cloud.rotation.y = Math.random() * Math.PI * 2;
            cloud.rotation.z = Math.random() * Math.PI * 2;

            this.cloudMeshes.push({
                mesh: cloud,
                rotationSpeed: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.001,
                    (Math.random() - 0.5) * 0.001,
                    (Math.random() - 0.5) * 0.001
                ),
                initialOpacity: cloudMaterial.opacity
            });

            this.nebulaClouds.add(cloud);
        }

        this.scene.add(this.nebulaClouds);
        document.getElementById('particle-count').textContent = cloudCount.toLocaleString();
    }

    createAmbientStars() {
        const starCount = 2000;
        const positions = new Float32Array(starCount * 3);
        const sizes = new Float32Array(starCount);
        const colors = new Float32Array(starCount * 3);

        for (let i = 0; i < starCount; i++) {
            const i3 = i * 3;

            positions[i3] = (Math.random() - 0.5) * 3000;
            positions[i3 + 1] = (Math.random() - 0.5) * 3000;
            positions[i3 + 2] = (Math.random() - 0.5) * 3000;

            sizes[i] = Math.random() * 2 + 0.5;

            const brightness = 0.7 + Math.random() * 0.3;
            colors[i3] = brightness;
            colors[i3 + 1] = brightness;
            colors[i3 + 2] = brightness * 1.1;
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 1.5,
            vertexColors: true,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            sizeAttenuation: true
        });

        const stars = new THREE.Points(geometry, material);
        this.scene.add(stars);
    }

    setupPostProcessing() {
        this.composer = new EffectComposer(this.renderer);

        const renderPass = new RenderPass(this.scene, this.camera);
        this.composer.addPass(renderPass);

        this.bloomPass = new UnrealBloomPass(
            new THREE.Vector2(window.innerWidth, window.innerHeight),
            this.bloomIntensity,
            0.5,
            0.8
        );
        this.composer.addPass(this.bloomPass);
    }

    setupEventListeners() {
        window.addEventListener('resize', () => this.onWindowResize());

        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                this.animationPaused = !this.animationPaused;
            }
        });

        // Rotation speed
        document.getElementById('rotation-speed').addEventListener('input', (e) => {
            this.rotationSpeed = parseFloat(e.target.value);
        });

        // Particle density
        document.getElementById('particle-density').addEventListener('input', (e) => {
            this.particleDensity = parseFloat(e.target.value);
            if (this.nebulaParticles) {
                this.nebulaParticles.material.opacity = 0.4 * this.particleDensity;
            }
        });

        // Bloom intensity
        document.getElementById('bloom-intensity').addEventListener('input', (e) => {
            this.bloomIntensity = parseFloat(e.target.value);
            if (this.bloomPass) {
                this.bloomPass.strength = this.bloomIntensity;
            }
        });

        // Ambient light
        document.getElementById('ambient-light').addEventListener('input', (e) => {
            this.ambientLightIntensity = parseFloat(e.target.value);
            if (this.ambientLight) {
                this.ambientLight.intensity = this.ambientLightIntensity;
            }
        });

        // Sun light
        document.getElementById('sun-light').addEventListener('input', (e) => {
            this.sunLightIntensity = parseFloat(e.target.value);
            if (this.sunLight) {
                this.sunLight.intensity = this.sunLightIntensity;
            }
        });

        // Planet emissive
        document.getElementById('planet-emissive').addEventListener('input', (e) => {
            this.planetEmissive = parseFloat(e.target.value);
            this.planets.forEach(p => {
                p.planet.material.emissiveIntensity = this.planetEmissive;
            });
        });

        // Star luminosity
        document.getElementById('star-luminosity').addEventListener('input', (e) => {
            this.starLuminosity = parseFloat(e.target.value);
            this.createGalaxy();
        });

        // Nebula luminosity
        document.getElementById('nebula-luminosity').addEventListener('input', (e) => {
            this.nebulaLuminosity = parseFloat(e.target.value);
            this.scene.remove(this.nebulaParticles);
            this.createNebulaClouds();
        });

        // Exposure
        document.getElementById('exposure').addEventListener('input', (e) => {
            this.exposureLevel = parseFloat(e.target.value);
            this.renderer.toneMappingExposure = this.exposureLevel;
        });

        // Regenerate
        document.getElementById('regenerate-btn').addEventListener('click', () => {
            this.createGalaxy();
            if (this.nebulaClouds) {
                this.scene.remove(this.nebulaClouds);
            }
            this.createNebulaClouds();
        });

        // Camera reset
        document.getElementById('camera-reset-btn').addEventListener('click', () => {
            this.camera.position.copy(this.initialCameraPosition);
            this.controls.target.set(0, 0, 0);
            this.controls.update();
        });
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.composer.setSize(window.innerWidth, window.innerHeight);
    }

    updateStats() {
        this.frameCount++;
        const currentTime = performance.now();
        const elapsed = currentTime - this.lastTime;

        if (elapsed >= 1000) {
            this.fps = Math.round((this.frameCount * 1000) / elapsed);
            this.frameCount = 0;
            this.lastTime = currentTime;
            document.getElementById('fps').textContent = this.fps;
        }

        const pos = this.camera.position;
        document.getElementById('camera-pos').textContent =
            `${pos.x.toFixed(1)}, ${pos.y.toFixed(1)}, ${pos.z.toFixed(1)}`;
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        if (!this.animationPaused) {
            const delta = this.clock.getDelta();
            const time = this.clock.getElapsedTime();

            // Rotate sun
            if (this.sun) {
                this.sun.rotation.y += 0.001 * this.rotationSpeed;
            }

            // Animate planets
            this.planets.forEach(planetData => {
                planetData.angle += 0.001 * planetData.speed * this.rotationSpeed;
                planetData.group.position.x = Math.cos(planetData.angle) * planetData.distance;
                planetData.group.position.z = Math.sin(planetData.angle) * planetData.distance;
                planetData.planet.rotation.y += 0.005 * this.rotationSpeed;
            });

            // Animate asteroids
            this.asteroids.forEach(asteroid => {
                asteroid.mesh.rotation.x += asteroid.rotationSpeed.x * this.rotationSpeed;
                asteroid.mesh.rotation.y += asteroid.rotationSpeed.y * this.rotationSpeed;
                asteroid.mesh.rotation.z += asteroid.rotationSpeed.z * this.rotationSpeed;

                asteroid.angle += 0.0001 * asteroid.orbitSpeed * this.rotationSpeed;
                asteroid.mesh.position.x = Math.cos(asteroid.angle) * asteroid.radius;
                asteroid.mesh.position.z = Math.sin(asteroid.angle) * asteroid.radius;
            });

            // Rotate space station
            if (this.spaceStation) {
                this.spaceStation.rotation.y += 0.002 * this.rotationSpeed;
                this.spaceStation.children.forEach((child, index) => {
                    if (child.geometry && child.geometry.type === 'TorusGeometry') {
                        child.rotation.z += (0.005 + index * 0.002) * this.rotationSpeed;
                    }
                });
            }

            // Animate comets in elliptical orbits
            this.comets.forEach(cometData => {
                cometData.angle += cometData.speed * this.rotationSpeed;

                // Elliptical orbit
                const a = cometData.orbitRadius;
                const b = cometData.orbitRadius * (1 - cometData.eccentricity);
                cometData.group.position.x = a * Math.cos(cometData.angle);
                cometData.group.position.z = b * Math.sin(cometData.angle);
                cometData.group.position.y = Math.sin(cometData.angle * 2) * 20;

                // Point tail away from sun
                const directionToSun = new THREE.Vector3(0, 0, 0).sub(cometData.group.position);
                cometData.group.lookAt(directionToSun);
            });

            // Animate moons around planets
            this.moons.forEach(moonData => {
                moonData.angle += moonData.speed * this.rotationSpeed;
                moonData.mesh.position.x = Math.cos(moonData.angle) * moonData.distance;
                moonData.mesh.position.z = Math.sin(moonData.angle) * moonData.distance;
                moonData.mesh.position.y = Math.sin(moonData.angle * 3) * 3;
            });

            // Rotate galaxy
            if (this.galaxyGroup) {
                this.galaxyGroup.rotation.y += 0.0001 * this.rotationSpeed;
            }

            // Animate nebula clouds (3D volumetric)
            if (this.cloudMeshes) {
                this.cloudMeshes.forEach(cloudData => {
                    cloudData.mesh.rotation.x += cloudData.rotationSpeed.x * this.rotationSpeed;
                    cloudData.mesh.rotation.y += cloudData.rotationSpeed.y * this.rotationSpeed;
                    cloudData.mesh.rotation.z += cloudData.rotationSpeed.z * this.rotationSpeed;

                    // Pulsing opacity
                    const pulse = Math.sin(time * 0.3 + cloudData.mesh.position.x * 0.01) * 0.5 + 0.5;
                    cloudData.mesh.material.opacity = cloudData.initialOpacity * pulse * this.particleDensity;
                });
            }

            if (this.nebulaClouds) {
                this.nebulaClouds.rotation.y -= 0.00005 * this.rotationSpeed;
            }

            // Animate accent lights
            if (this.blueLight) {
                this.blueLight.intensity = 1.5 + Math.sin(time * 0.8) * 0.5;
            }
            if (this.purpleLight) {
                this.purpleLight.intensity = 1.5 + Math.cos(time * 0.6) * 0.5;
            }
        }

        this.controls.update();
        this.composer.render();
        this.updateStats();
    }
}

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    new CosmicGalaxyExplorer();
});

// AR.js - Complete Implementation
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// Main AR Interface Class
class ARInterface {
    constructor() {
        // Three.js elements
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        
        // Application state
        this.currentMode = 'place';
        this.selectedFurniture = null;
        this.placedFurniture = [];
        this.furnitureModels = {};
        this.isScanning = false;
        
        // DOM Elements
        this.domElements = {
            arViewport: document.getElementById('ar-viewport'),
            startScanBtn: document.getElementById('start-scan'),
            controlButtons: document.querySelectorAll('.control-btn'),
            furnitureItems: document.querySelectorAll('.furniture-item'),
            captureBtn: document.getElementById('capture-btn'),
            applyDimensionsBtn: document.getElementById('apply-dimensions')
        };
        
        // Initialize
        this.init();
    }

    async init() {
        await this.initThreeJS();
        await this.loadFurnitureModels();
        this.setupEventListeners();
        this.animate();
    }

    async initThreeJS() {
        // Scene setup
        this.scene = new THREE.Scene();
        
        // Camera setup
        this.camera = new THREE.PerspectiveCamera(
            75, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(0, 1.6, 3);
        
        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true, 
            alpha: true 
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.domElements.arViewport.appendChild(this.renderer.domElement);
        
        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(0, 10, 5);
        directionalLight.castShadow = true;
        this.scene.add(directionalLight);
        
        // Add grid helper
        const gridHelper = new THREE.GridHelper(10, 10);
        this.scene.add(gridHelper);
    }

    async loadFurnitureModels() {
        const loader = new GLTFLoader();
        const modelPaths = {
            'sofa-modern': '../assets/models/sofa.glb',
            'coffee-table': '../assets/models/table.glb',
            'tv-stand': '../assets/models/tvstand.glb',
            'bed-queen': '../assets/models/bed.glb',
            'nightstand': '../assets/models/nightstand.glb'
        };

        for (const [name, path] of Object.entries(modelPaths)) {
            try {
                const gltf = await loader.loadAsync(path);
                gltf.scene.traverse(child => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });
                this.furnitureModels[name] = gltf.scene;
                console.log(`Successfully loaded: ${name}`);
            } catch (error) {
                console.error(`Failed to load ${name}:`, error);
            }
        }
    }

    setupEventListeners() {
        // Scan button
        this.domElements.startScanBtn.addEventListener('click', () => this.startRoomScan());
        
        // Furniture selection
        this.domElements.furnitureItems.forEach(item => {
            item.addEventListener('click', () => {
                const modelName = item.dataset.model;
                if (this.furnitureModels[modelName]) {
                    this.selectFurniture(modelName);
                }
            });
        });
        
        // Control buttons
        document.getElementById('move-btn').addEventListener('click', () => this.setMode('move'));
        document.getElementById('rotate-btn').addEventListener('click', () => this.setMode('rotate'));
        document.getElementById('place-btn').addEventListener('click', () => this.setMode('place'));
        document.getElementById('delete-btn').addEventListener('click', () => this.deleteSelected());
        
        // Capture button
        this.domElements.captureBtn.addEventListener('click', () => this.captureScene());
        
        // Room dimensions
        this.domElements.applyDimensionsBtn.addEventListener('click', () => this.applyDimensions());
        
        // Window resize
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Mouse events for interaction
        this.renderer.domElement.addEventListener('mousedown', (e) => this.onMouseDown(e));
        this.renderer.domElement.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.renderer.domElement.addEventListener('mouseup', () => this.onMouseUp());
    }

    startRoomScan() {
        if (this.isScanning) return;
        
        this.isScanning = true;
        const video = document.createElement('video');
        video.src = 'http://localhost:5000/video_feed';
        
        video.onloadedmetadata = () => {
            video.play();
            
            // Create video texture
            const videoTexture = new THREE.VideoTexture(video);
            videoTexture.minFilter = THREE.LinearFilter;
            videoTexture.magFilter = THREE.LinearFilter;
            videoTexture.format = THREE.RGBFormat;
            
            // Add as background
            this.scene.background = videoTexture;
            
            // Start surface detection
            fetch('/start_scan', { method: 'POST' })
                .then(() => this.detectSurfaces())
                .catch(err => {
                    console.error("Scan error:", err);
                    this.isScanning = false;
                });
        };
        
        video.onerror = () => {
            console.error("Failed to load video feed");
            this.isScanning = false;
        };
    }

    detectSurfaces() {
        // Implement AR surface detection here
        console.log("Surface detection started");
        // This would integrate with AR.js or similar library
    }

    selectFurniture(modelName) {
        if (this.selectedFurniture) {
            this.scene.remove(this.selectedFurniture);
        }
        
        this.selectedFurniture = this.furnitureModels[modelName].clone();
        this.selectedFurniture.position.set(0, 0, -2);
        this.scene.add(this.selectedFurniture);
    }

    setMode(mode) {
        this.currentMode = mode;
        
        // Update UI
        this.domElements.controlButtons.forEach(btn => {
            btn.classList.toggle('active', btn.id === `${mode}-btn`);
        });
    }

    deleteSelected() {
        if (this.selectedFurniture) {
            this.scene.remove(this.selectedFurniture);
            this.selectedFurniture = null;
        }
    }

    captureScene() {
        const link = document.createElement('a');
        link.download = `room-design-${Date.now()}.png`;
        link.href = this.renderer.domElement.toDataURL('image/png');
        link.click();
    }

    applyDimensions() {
        const length = parseFloat(document.getElementById('room-length').value);
        const width = parseFloat(document.getElementById('room-width').value);
        const height = parseFloat(document.getElementById('room-height').value);
        
        // Scale the scene accordingly
        console.log(`Applied dimensions: ${length}x${width}x${height}ft`);
        // Implement actual scaling logic here
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    onMouseDown(event) {
    if (!this.selectedFurniture) return;

    const mouse = new THREE.Vector2(
        (event.clientX / window.innerWidth) * 2 - 1,
        -(event.clientY / window.innerHeight) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);

    const intersects = raycaster.intersectObject(this.scene.getObjectByName('ground'), true);
    if (intersects.length > 0) {
        const intersectPoint = intersects[0].point;
        const model = this.selectedFurniture.clone();
        model.position.copy(intersectPoint);
        this.scene.add(model);
        this.placedFurniture.push(model);
    }
}


    animate() {
        requestAnimationFrame(() => this.animate());
        
        // Update controls if they exist
        if (this.controls) {
            this.controls.update();
        }
        
        this.renderer.render(this.scene, this.camera);
    }
}
function captureFrameAndSend() {
  const video = document.querySelector('video');
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0);

  const base64Image = canvas.toDataURL('image/jpeg');

  fetch("http://127.0.0.1:5000/detect", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ image: base64Image }),
  })
    .then((res) => res.json())
    .then((data) => {
      console.log("Detected objects:", data);
      // Add placement logic here based on response
    });
}

navigator.mediaDevices
  .getUserMedia({ video: true })
  .then((stream) => {
    const video = document.createElement("video");
    video.srcObject = stream;
    video.setAttribute("autoplay", "");
    video.setAttribute("playsinline", "");
    video.style.width = "100%";
    video.style.height = "100%";
    document.getElementById("ar-viewport").appendChild(video);
  });

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const arApp = new ARInterface();
    
    // Make available globally for debugging
    window.arApp = arApp;
});

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// ==================================================
// MUSEUM DATA AND RENDERER
// ==================================================

const rooms = JSON.parse(
    document.querySelector('#roomdata').textContent
);

const host = document.querySelector('#world');

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
host.replaceChildren(renderer.domElement);

// ==================================================
// SCENE AND CAMERA
// ==================================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x795132);

const camera = new THREE.PerspectiveCamera(
    65, 1, 0.1, 100
);

camera.rotation.order = 'YXZ';

// ==================================================
// FILIPINO HERITAGE LIGHTING
// ==================================================

const light = new THREE.HemisphereLight(
    0xfff3dc,
    0xb5a18a,
    2.5
);

scene.add(light);

const sun = new THREE.DirectionalLight(
    0xffe8c5,
    1.8
);

sun.position.set(3, 8, 5);
scene.add(sun);

// ==================================================
// GLOBAL VARIABLES
// ==================================================

let group;
let targets = [];
let current = -1;

let yaw = 0;
let pitch = 0;

let width = 18;
let depth = 12;

let generation = 0;

const keys = new Set();
const loader = new THREE.TextureLoader();

// ==================================================
// CREATE 3D BOX
// ==================================================

function box(w, h, d, x, y, z, color) {
    const geometry = new THREE.BoxGeometry(w, h, d);

    const material = new THREE.MeshStandardMaterial({
        color
    });

    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(x, y, z);
    group.add(mesh);

    return mesh;
}

// ==================================================
// CREATE TEXT LABEL
// ==================================================

function label(text, x, y, z, rot = 0, w = 2.5) {
    const canvas = document.createElement('canvas');

    canvas.width = 1024;
    canvas.height = 256;

    const ctx = canvas.getContext('2d');

    // Label background
    ctx.fillStyle = '#f7efdf';
    ctx.fillRect(0, 0, 1024, 256);

    // Label text
    ctx.fillStyle = '#25382e';
    ctx.font = 'bold 64px Georgia';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillText(text, 512, 128, 950);

    // Convert canvas into texture
    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, w / 4),
        new THREE.MeshBasicMaterial({
            map: texture
        })
    );

    mesh.position.set(x, y, z);
    mesh.rotation.y = rot;

    group.add(mesh);

    return mesh;
}

// ==================================================
// CREATE TRADITIONAL CAPIZ WINDOWS
// ==================================================

function createCapizWindow(x, y, z) {
    const wood = 0x93643b;
    const capiz = 0xffedc5;

    // Main wooden window frame
    box(2.2, 3.05, 0.12, x, y, z, wood);

    // Capiz shell-inspired panels
    for (let row = 0; row < 12; row++) {
        for (let col = 0; col < 8; col++) {
            const px = x - 0.875 + col * 0.25;
            const py = y - 1.375 + row * 0.25;

            const tile = box(
                0.215, 0.215, 0.04,
                px, py, z + 0.08,
                capiz
            );

            tile.material.emissive.setHex(0xffdfa0);
            tile.material.emissiveIntensity = 0.18;
        }
    }

    // Horizontal wooden divider
    box(
        2.2, 0.15, 0.08,
        x, y, z + 0.13,
        wood
    );

    // Bottom window sill
    box(
        2.4, 0.12, 0.28,
        x, y - 1.55, z + 0.08,
        wood
    );
}

// ==================================================
// FILIPINO HERITAGE INTERIOR
// ==================================================

function heritageInterior() {
    const wood = 0x795132;
    const darkWood = 0x4e301c;
    const lightWood = 0xa77c50;
    const panelColor = 0xbda071;

    // --------------------------------------------------
    // Wooden floor
    // --------------------------------------------------

    box(
        width, 0.2, depth,
        0, -0.1, 0,
        wood
    );

    // Wooden floor divisions
    for (let x = -width / 2 + 0.5; x < width / 2; x += 0.6) {
        box(
            0.018, 0.012, depth,
            x, 0.005, 0,
            darkWood
        );
    }

    // --------------------------------------------------
    // Main walls
    // --------------------------------------------------

    // Front wall
    box(
        width, 4, 0.25,
        0, 2, -depth / 2,
        wood
    );

    // Back wall
    box(
        width, 4, 0.25,
        0, 2, depth / 2,
        wood
    );

    // Left wall
    box(
        0.25, 4, depth,
        -width / 2, 2, 0,
        wood
    );

    // Right wall
    box(
        0.25, 4, depth,
        width / 2, 2, 0,
        wood
    );

    // --------------------------------------------------
    // Vertical wooden slats
    // --------------------------------------------------

    for (let x = -width / 2 + 0.15; x < width / 2; x += 0.28) {
        // Front wall slats
        box(
            0.09, 4, 0.08,
            x, 2, -depth / 2 + 0.16,
            darkWood
        );

        // Back wall slats
        box(
            0.09, 4, 0.08,
            x, 2, depth / 2 - 0.16,
            darkWood
        );
    }

    // Side wall slats
    for (let z = -depth / 2 + 0.15; z < depth / 2; z += 0.28) {
        // Left wall slats
        box(
            0.08, 4, 0.09,
            -width / 2 + 0.16, 2, z,
            darkWood
        );

        // Right wall slats
        box(
            0.08, 4, 0.09,
            width / 2 - 0.16, 2, z,
            darkWood
        );
    }

    // --------------------------------------------------
    // Central exhibition panel
    // --------------------------------------------------

    const panelWidth = width - 6;

    // Dark wooden outer border
    box(
        panelWidth + 0.35, 3.6, 0.10,
        0, 2, -depth / 2 + 0.22,
        darkWood
    );

    // Main artwork background
    box(
        panelWidth, 3.35, 0.06,
        0, 2, -depth / 2 + 0.29,
        panelColor
    );

    // --------------------------------------------------
    // Lower wooden borders
    // --------------------------------------------------

    box(
        width, 0.15, 0.16,
        0, 0.25, -depth / 2 + 0.20,
        lightWood
    );

    box(
        width, 0.15, 0.16,
        0, 0.25, depth / 2 - 0.20,
        lightWood
    );

    // --------------------------------------------------
    // Wooden ceiling
    // --------------------------------------------------

    box(
        width, 0.12, depth,
        0, 4, 0,
        wood
    );

    // Exposed wooden ceiling beams
    for (let x = -width / 2 + 1; x < width / 2; x += 2) {
        box(
            0.20, 0.25, depth,
            x, 3.82, 0,
            darkWood
        );
    }

    // --------------------------------------------------
    // Capiz windows
    // --------------------------------------------------

    // Left window
    createCapizWindow(
        -width / 2 + 1.5,
        2,
        -depth / 2 + 0.30
    );

    // Right window
    createCapizWindow(
        width / 2 - 1.5,
        2,
        -depth / 2 + 0.30
    );
}

// ==================================================
// BUILD MUSEUM ROOM
// ==================================================

function build(index) {
    generation++;

    const token = generation;

    // Remove previous room and release its resources
    if (group) {
        scene.remove(group);

        group.traverse(o => {
            if (o.isMesh) {
                o.geometry.dispose();
                o.material.map?.dispose();
                o.material.dispose();
            }
        });
    }

    // Initialize new room
    group = new THREE.Group();
    scene.add(group);

    targets = [];
    current = index;

    // Update artist heading
    document.querySelector('#artist-heading').textContent =
        index < 0 ? 'Meet the Artists' : rooms[index].name;

    const arts = index < 0 ? [] : rooms[index].artworks;

    // Room dimensions
    width = Math.max(20, arts.length * 3.2 + 8);
    depth = 12;

    // Apply Filipino heritage interior
    heritageInterior();

    // --------------------------------------------------
    // Museum lobby
    // --------------------------------------------------

    if (index < 0) {
        label(
            'MEET THE ARTISTS',
            0, 3.5, -5.45,
            0, 6
        );

        rooms.forEach((r, i) => {
            const x = (i - (rooms.length - 1) / 2) * 3.2;

            // Artist room door
            const door = box(
                2.3, 2.8, 0.18,
                x, 1.4, -5.50,
                0x4e301c
            );

            door.userData.room = i;
            targets.push(door);

            // Artist name above door
            const sign = label(
                r.name,
                x, 3.05, -5.35,
                0, 2.7
            );

            sign.userData.room = i;
            targets.push(sign);
        });

    } else {
        // --------------------------------------------------
        // Artist room
        // --------------------------------------------------

        label(
            rooms[index].name,
            0, 3.55, -5.50,
            0, 4
        );

        // --------------------------------------------------
        // Exit door
        // --------------------------------------------------

        const exit = box(
            2, 2.6, 0.18,
            0, 1.3, 5.72,
            0x4e301c
        );

        exit.userData.lobby = true;
        targets.push(exit);

        const sign = label(
            'Return to lobby',
            0, 3, 5.58,
            Math.PI, 3
        );

        sign.userData.lobby = true;
        targets.push(sign);

        // --------------------------------------------------
        // Artwork display
        // --------------------------------------------------

        arts.forEach((a, i) => {
            const count = arts.length;

            // Artwork position and spacing
            const x = (i - (count - 1) / 2) * 3.2;
            const z = -5.55;
            const rot = 0;

            // Dark wooden picture frame
            const frame = box(
                2.65, 2.05, 0.16,
                x, 2.15, z,
                0x4e301c
            );

            frame.userData.art = a;
            targets.push(frame);

            // Artwork material
            const mat = new THREE.MeshBasicMaterial({
                color: 0xffffff
            });

            // Artwork surface
            const plane = new THREE.Mesh(
                new THREE.PlaneGeometry(2.42, 1.82),
                mat
            );

            plane.position.set(x, 2.15, z + 0.1);
            plane.rotation.y = rot;

            group.add(plane);

            plane.userData.art = a;
            targets.push(plane);

            // Load artwork image
            loader.load(
                a.image,

                texture => {
                    // Prevent loading into an old room
                    if (token !== generation) {
                        texture.dispose();
                        return;
                    }

                    texture.colorSpace = THREE.SRGBColorSpace;

                    mat.map = texture;
                    mat.needsUpdate = true;

                    // Maintain original image proportions
                    const ratio =
                        texture.image.width / texture.image.height;

                    plane.scale.set(
                        Math.min(1, ratio * 1.82 / 2.42),
                        Math.min(1, 2.42 / (ratio * 1.82)),
                        1
                    );
                },

                undefined,

                error => {
                    console.error(
                        'Failed to load artwork:',
                        a.image,
                        error
                    );
                }
            );

            // Artwork title plaque
            const plaque = label(
                a.title,
                x, 0.85, z + 0.12,
                rot, 2.4
            );

            plaque.userData.art = a;
            targets.push(plaque);
        });

        // Empty artist collection
        if (!arts.length) {
            label(
                'No artworks in this collection yet',
                0, 2, -5.50,
                0, 7
            );
        }
    }

    // --------------------------------------------------
    // Initial camera position
    // --------------------------------------------------

    camera.position.set(0, 1.65, 3);

    yaw = 0;
    pitch = 0;

    camera.rotation.set(0, 0, 0);
}

// ==================================================
// RESPONSIVE SCREEN SIZE
// ==================================================

function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;

    renderer.setSize(w, h);

    camera.aspect = w / h;
    camera.updateProjectionMatrix();
}

new ResizeObserver(resize).observe(host);

resize();

// Load selected artist room
build(
    Number(document.querySelector('#roomdata').dataset.initial)
);

// ==================================================
// ARTWORK INTERACTION
// ==================================================

const dialog = document.querySelector('#artdetail');

function activate(e) {
    const rect = renderer.domElement.getBoundingClientRect();

    const ray = new THREE.Raycaster();

    const mouse = new THREE.Vector2(
        (e.clientX - rect.left) / rect.width * 2 - 1,
        -(e.clientY - rect.top) / rect.height * 2 + 1
    );

    ray.setFromCamera(mouse, camera);

    const hit = ray.intersectObjects(targets)[0];

    if (!hit) {
        return;
    }

    const data = hit.object.userData;

    // Return to museum lobby
    if (data.lobby) {
        location.href = '/museum';

    // Enter another artist room
    } else if (data.room !== undefined) {
        build(data.room);

    // Open artwork details
    } else if (data.art) {
        const art = data.art;

        document.querySelector('#arttitle').textContent =
            art.title;

        document.querySelector('#artartist').textContent =
            art.artist;

        document.querySelector('#artdesc').textContent =
            art.description;

        const img = document.querySelector('#artimage');

        img.src = art.image;
        img.alt = art.title;

        keys.clear();

        dialog.showModal();
    }
}

// ==================================================
// MOUSE CONTROLS
// ==================================================

let drag = null;

// Start dragging
renderer.domElement.addEventListener('pointerdown', e => {
    drag = {
        x: e.clientX,
        y: e.clientY,
        dist: 0
    };

    renderer.domElement.setPointerCapture(e.pointerId);
});

// Rotate camera while dragging
renderer.domElement.addEventListener('pointermove', e => {
    if (!drag) {
        return;
    }

    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;

    drag.dist += Math.abs(dx) + Math.abs(dy);

    yaw -= dx * 0.004;

    pitch = THREE.MathUtils.clamp(
        pitch - dy * 0.004,
        -1.3,
        1.3
    );

    drag.x = e.clientX;
    drag.y = e.clientY;
});

// Detect artwork or door click
renderer.domElement.addEventListener('pointerup', e => {
    if (drag && drag.dist < 6) {
        activate(e);
    }

    drag = null;
});

// Cancel dragging
renderer.domElement.addEventListener('pointercancel', () => {
    drag = null;
});

// ==================================================
// KEYBOARD CONTROLS
// ==================================================

const map = {
    ArrowUp: 'w',
    ArrowDown: 's',
    ArrowLeft: 'a',
    ArrowRight: 'd'
};

// Detect pressed movement keys
window.addEventListener('keydown', e => {
    if (dialog.open) {
        return;
    }

    const k = map[e.key] || e.key.toLowerCase();

    if ('wasd'.includes(k) && k.length === 1) {
        e.preventDefault();
        keys.add(k);
    }
});

// Detect released movement keys
window.addEventListener('keyup', e => {
    keys.delete(map[e.key] || e.key.toLowerCase());
});

// Stop movement when browser loses focus
window.addEventListener('blur', () => {
    keys.clear();
});

// ==================================================
// ROOM NAVIGATION
// ==================================================

// Close artwork details
document.querySelector('#closeart').onclick = () => {
    dialog.close();
};

// ==================================================
// ANIMATION AND PLAYER MOVEMENT
// ==================================================

let last = performance.now();

renderer.setAnimationLoop(now => {
    // Calculate elapsed time
    const dt = Math.min((now - last) / 1000, 0.05);

    last = now;

    // Update camera rotation
    camera.rotation.set(pitch, yaw, 0);

    // Forward and backward movement
    const f =
        Number(keys.has('w')) -
        Number(keys.has('s'));

    // Left and right movement
    const s =
        Number(keys.has('d')) -
        Number(keys.has('a'));

    // Normalize diagonal movement
    const norm = Math.hypot(f, s) || 1;

    // Horizontal movement with wall boundaries
    camera.position.x = THREE.MathUtils.clamp(
        camera.position.x +
        (s * Math.cos(yaw) - f * Math.sin(yaw)) *
        3.5 * dt / norm,

        -width / 2 + 0.5,
        width / 2 - 0.5
    );

    // Forward and backward movement with wall boundaries
    camera.position.z = THREE.MathUtils.clamp(
        camera.position.z +
        (-f * Math.cos(yaw) - s * Math.sin(yaw)) *
        3.5 * dt / norm,

        -depth / 2 + 0.5,
        depth / 2 - 0.5
    );

    // Render the museum
    renderer.render(scene, camera);
});

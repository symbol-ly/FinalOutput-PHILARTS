
import * as THREE from
    'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import {
    supabase,
    currentUser,
    sessionReady,
    ownsRoom,
    checkArtistSession
} from './session.js';

// ==================================================
// MUSEUM DATA
// ==================================================

const roomData = document.querySelector('#roomdata');

const rooms = JSON.parse(roomData.textContent);

const host = document.querySelector('#world');


// ==================================================
// ARTWORK LIMITS
// ==================================================

const FRONT_LIMIT = 4;
const LEFT_LIMIT = 2;
const RIGHT_LIMIT = 2;

const MAX_ARTWORKS =
    FRONT_LIMIT + LEFT_LIMIT + RIGHT_LIMIT;


// ==================================================
// ARTIST PERMISSIONS
// ==================================================

// Everyone is a visitor by default.
// Artist authentication will be connected later.

function canManageRoom(index = current) {

    if (index < 0 || !rooms[index]) {

        return false;

    }

    return ownsRoom(rooms[index].id);

}


// ==================================================
// INITIALIZE ARTWORK FRAME NUMBERS
// ==================================================

rooms.forEach(room => {

    room.artworks.forEach((art, index) => {

        if (art.frameNumber == null) {

            art.frameNumber = index + 1;

        }

    });

});


// ==================================================
// THREE.JS RENDERER
// ==================================================

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setPixelRatio(
    Math.min(devicePixelRatio, 2)
);

host.replaceChildren(renderer.domElement);


// ==================================================
// SCENE AND CAMERA
// ==================================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x795132);

const camera = new THREE.PerspectiveCamera(
    65,
    1,
    0.1,
    100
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

let width = 20;
let depth = 14;

let generation = 0;

let leavingRoom = false;

const keys = new Set();

const loader = new THREE.TextureLoader();


// ==================================================
// HTML ELEMENTS
// ==================================================

const openUploadButton =
    document.querySelector('#open-upload');

const uploadPanel =
    document.querySelector('#upload-panel');

const dialog =
    document.querySelector('#artdetail');


// Hide upload controls by default
if (openUploadButton) {

    openUploadButton.hidden = true;

    openUploadButton.disabled = true;

}


// ==================================================
// CREATE 3D BOX
// ==================================================

function box(w, h, d, x, y, z, color) {

    const geometry = new THREE.BoxGeometry(
        w, h, d
    );

    const material = new THREE.MeshStandardMaterial({
        color
    });

    const mesh = new THREE.Mesh(
        geometry,
        material
    );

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

    // Background

    ctx.fillStyle = '#f7efdf';

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // Text

    ctx.fillStyle = '#25382e';

    ctx.font = 'bold 64px Georgia';

    ctx.textAlign = 'center';

    ctx.textBaseline = 'middle';

    ctx.fillText(
        text,
        512,
        128,
        950
    );

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    const mesh = new THREE.Mesh(

        new THREE.PlaneGeometry(
            w,
            w / 4
        ),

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

function createCapizWindow(x, y, z, rotation = 0) {

    const wood = 0x93643b;

    const capiz = 0xffedc5;

    const windowGroup = new THREE.Group();

    group.add(windowGroup);


    function windowBox(w, h, d, px, py, pz, color) {

        const mesh = box(
            w, h, d,
            px, py, pz,
            color
        );

        windowGroup.add(mesh);

        return mesh;

    }


    // Main wooden window frame

    windowBox(
        2.2, 3.05, 0.12,
        0, 0, 0,
        wood
    );


    // Traditional capiz panels

    for (let row = 0; row < 12; row++) {

        for (let col = 0; col < 8; col++) {

            const px = -0.875 + col * 0.25;

            const py = -1.375 + row * 0.25;

            const tile = windowBox(
                0.215, 0.215, 0.04,
                px, py, 0.08,
                capiz
            );

            tile.material.emissive.setHex(
                0xffdfa0
            );

            tile.material.emissiveIntensity = 0.18;

        }

    }


    // Horizontal wooden divider

    windowBox(
        2.2, 0.15, 0.08,
        0, 0, 0.13,
        wood
    );


    // Bottom window sill

    windowBox(
        2.4, 0.12, 0.28,
        0, -1.55, 0.08,
        wood
    );


    windowGroup.position.set(x, y, z);

    windowGroup.rotation.y = rotation;

    return windowGroup;

}


// ==================================================
// FILIPINO HERITAGE INTERIOR
// ==================================================

function heritageInterior() {

    const wood = 0x795132;

    const darkWood = 0x4e301c;

    const lightWood = 0xa77c50;

    const panelColor = 0xbda071;


    // ==================================================
    // WOODEN FLOOR
    // ==================================================

    box(
        width, 0.2, depth,
        0, -0.1, 0,
        wood
    );

    for (
        let x = -width / 2 + 0.5;
        x < width / 2;
        x += 0.6
    ) {

        box(
            0.018, 0.012, depth,
            x, 0.005, 0,
            darkWood
        );

    }


    // ==================================================
    // MAIN WALLS
    // ==================================================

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


    // ==================================================
    // VERTICAL WOODEN SLATS
    // ==================================================

    for (
        let x = -width / 2 + 0.15;
        x < width / 2;
        x += 0.28
    ) {

        box(
            0.09, 4, 0.08,
            x, 2, -depth / 2 + 0.16,
            darkWood
        );

        box(
            0.09, 4, 0.08,
            x, 2, depth / 2 - 0.16,
            darkWood
        );

    }


    for (
        let z = -depth / 2 + 0.15;
        z < depth / 2;
        z += 0.28
    ) {

        box(
            0.08, 4, 0.09,
            -width / 2 + 0.16, 2, z,
            darkWood
        );

        box(
            0.08, 4, 0.09,
            width / 2 - 0.16, 2, z,
            darkWood
        );

    }


    // ==================================================
    // FRONT WALL EXHIBITION PANEL
    // ==================================================

    const panelWidth = width - 6;

    box(
        panelWidth + 0.35, 3.6, 0.10,
        0, 2, -depth / 2 + 0.22,
        darkWood
    );

    box(
        panelWidth, 3.35, 0.06,
        0, 2, -depth / 2 + 0.29,
        panelColor
    );


    // ==================================================
    // LOWER WOODEN BORDERS
    // ==================================================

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


    // ==================================================
    // WOODEN CEILING
    // ==================================================

    box(
        width, 0.12, depth,
        0, 4, 0,
        wood
    );

    for (
        let x = -width / 2 + 1;
        x < width / 2;
        x += 2
    ) {

        box(
            0.20, 0.25, depth,
            x, 3.82, 0,
            darkWood
        );

    }


    // ==================================================
    // FRONT WALL CAPIZ WINDOWS
    // ==================================================

    createCapizWindow(
        -width / 2 + 1.5,
        2,
        -depth / 2 + 0.30
    );

    createCapizWindow(
        width / 2 - 1.5,
        2,
        -depth / 2 + 0.30
    );


    // ==================================================
    // SIDE WALL EXHIBITION PANELS
    // ==================================================

    const sidePanelWidth = depth - 6;


    // LEFT WALL

    box(
        0.10, 3.6, sidePanelWidth + 0.35,
        -width / 2 + 0.22, 2, 0,
        darkWood
    );

    box(
        0.06, 3.35, sidePanelWidth,
        -width / 2 + 0.29, 2, 0,
        panelColor
    );

    box(
        0.18, 0.15, depth,
        -width / 2 + 0.22, 0.25, 0,
        lightWood
    );


    // RIGHT WALL

    box(
        0.10, 3.6, sidePanelWidth + 0.35,
        width / 2 - 0.22, 2, 0,
        darkWood
    );

    box(
        0.06, 3.35, sidePanelWidth,
        width / 2 - 0.29, 2, 0,
        panelColor
    );

    box(
        0.18, 0.15, depth,
        width / 2 - 0.22, 0.25, 0,
        lightWood
    );


    // ==================================================
    // LEFT WALL CAPIZ WINDOWS
    // ==================================================

    createCapizWindow(
        -width / 2 + 0.30,
        2,
        -depth / 2 + 1.5,
        Math.PI / 2
    );

    createCapizWindow(
        -width / 2 + 0.30,
        2,
        depth / 2 - 1.5,
        Math.PI / 2
    );


    // ==================================================
    // RIGHT WALL CAPIZ WINDOWS
    // ==================================================

    createCapizWindow(
        width / 2 - 0.30,
        2,
        -depth / 2 + 1.5,
        -Math.PI / 2
    );

    createCapizWindow(
        width / 2 - 0.30,
        2,
        depth / 2 - 1.5,
        -Math.PI / 2
    );

}


// ==================================================
// ARTWORK FRAME POSITIONS
// ==================================================

function getFramePosition(frameNumber) {

    const spacing = 3.2;

    const offset = 0.45;


    // FRONT WALL: FRAMES 1–4

    if (
        frameNumber >= 1 &&
        frameNumber <= FRONT_LIMIT
    ) {

        return {

            x: (
                frameNumber -
                (FRONT_LIMIT + 1) / 2
            ) * spacing,

            y: 2.15,

            z: -depth / 2 + offset,

            rot: 0

        };

    }


    // LEFT WALL: FRAMES 5–6

    if (
        frameNumber > FRONT_LIMIT &&
        frameNumber <= FRONT_LIMIT + LEFT_LIMIT
    ) {

        const i =
            frameNumber - FRONT_LIMIT - 1;

        return {

            x: -width / 2 + offset,

            y: 2.15,

            z: (
                i - (LEFT_LIMIT - 1) / 2
            ) * spacing,

            rot: Math.PI / 2

        };

    }


    // RIGHT WALL: FRAMES 7–8

    if (
        frameNumber > FRONT_LIMIT + LEFT_LIMIT &&
        frameNumber <= MAX_ARTWORKS
    ) {

        const i =
            frameNumber -
            FRONT_LIMIT -
            LEFT_LIMIT -
            1;

        return {

            x: width / 2 - offset,

            y: 2.15,

            z: (
                i - (RIGHT_LIMIT - 1) / 2
            ) * spacing,

            rot: -Math.PI / 2

        };

    }

    return null;

}


// ==================================================
// RETURN TO MAIN LOBBY
// ==================================================

function returnToLobby() {

    if (leavingRoom) {

        return;

    }

    leavingRoom = true;

    keys.clear();

    window.location.assign('/museum');

}


// ==================================================
// BUILD MUSEUM ROOM
// ==================================================

function build(index) {

    generation++;

    const token = generation;


    // REMOVE PREVIOUS ROOM

    if (group) {

        scene.remove(group);

        group.traverse(object => {

            if (object.isMesh) {

                object.geometry.dispose();

                object.material.map?.dispose();

                object.material.dispose();

            }

        });

    }


    group = new THREE.Group();

    scene.add(group);

    targets = [];

    current = index;

    leavingRoom = false;


    // ==================================================
    // ARTIST AND VISITOR PERMISSIONS
    // ==================================================

    if (openUploadButton) {

        const allowed = canManageRoom(index);

        openUploadButton.hidden = !allowed;

        openUploadButton.disabled = !allowed;

    }

    if (uploadPanel?.open) {
        uploadPanel.close();

    }


    // ==================================================
    // ARTIST HEADING
    // ==================================================

    document.querySelector('#artist-heading')
        .textContent =

        index < 0
            ? 'Meet the Artists'
            : rooms[index].name;


    // ==================================================
    // ROOM DIMENSIONS
    // ==================================================

    width = index < 0
        ? Math.max(20, rooms.length * 3.2 + 6)
        : 20;

    depth = 14;


    heritageInterior();


    // ==================================================
    // ARTIST LOBBY
    // ==================================================

    if (index < 0) {

        label(
            'MEET THE ARTISTS',
            0,
            3.5,
            -depth / 2 + 0.55,
            0,
            6
        );


        rooms.forEach((room, i) => {

            const x =
                (i - (rooms.length - 1) / 2)
                * 3.2;


            const door = box(

                2.3, 2.8, 0.18,

                x, 1.4, -depth / 2 + 0.45,

                0x4e301c

            );

            door.userData.room = i;

            targets.push(door);


            const sign = label(

                room.name,

                x,

                3.05,

                -depth / 2 + 0.60,

                0,

                2.7

            );

            sign.userData.room = i;

            targets.push(sign);

        });

    } else {


        // ==================================================
        // ARTIST ROOM
        // ==================================================

        const arts = rooms[index].artworks;


        // ==================================================
        // RETURN TO LOBBY DOOR
        // ==================================================

        const exit = box(

            2, 2.6, 0.18,

            0, 1.3, depth / 2 - 0.28,

            0x4e301c

        );

        exit.userData.lobby = true;

        targets.push(exit);


        const sign = label(

            'Return to lobby',

            0,

            3,

            depth / 2 - 0.42,

            Math.PI,

            3

        );

        sign.userData.lobby = true;

        targets.push(sign);


        // ==================================================
        // DISPLAY ALL 8 NUMBERED FRAMES
        // ==================================================

        for (
            let frameNumber = 1;
            frameNumber <= MAX_ARTWORKS;
            frameNumber++
        ) {

            const position =
                getFramePosition(frameNumber);

            if (!position) {

                continue;

            }

            const { x, y, z, rot } = position;


            const art = arts.find(

                a => Number(a.frameNumber)
                    === frameNumber

            );


            const nx = Math.sin(rot);

            const nz = Math.cos(rot);


            // ==================================================
            // WOODEN ARTWORK FRAME
            // ==================================================

            const frame = box(

                2.65, 2.05, 0.16,

                x, y, z,

                0x4e301c

            );

            frame.rotation.y = rot;


            // ==================================================
            // FRAME NUMBER
            // ==================================================

            label(

                `Frame ${frameNumber}`,

                x + nx * 0.12,

                3.35,

                z + nz * 0.12,

                rot,

                1.1

            );


            // ==================================================
            // OCCUPIED FRAME
            // ==================================================

            if (art) {

                frame.userData.art = art;

                targets.push(frame);


                // ARTWORK IMAGE SURFACE

                const material =
                    new THREE.MeshBasicMaterial({

                        color: 0xffffff

                    });


                const plane = new THREE.Mesh(

                    new THREE.PlaneGeometry(
                        2.42,
                        1.82
                    ),

                    material

                );


                plane.position.set(

                    x + nx * 0.1,

                    y,

                    z + nz * 0.1

                );

                plane.rotation.y = rot;

                group.add(plane);

                plane.userData.art = art;

                targets.push(plane);


                // ==================================================
                // LOAD ARTWORK FROM SUPABASE IMAGE URL
                // ==================================================

                loader.load(

                    art.image,

                    texture => {

                        if (token !== generation) {

                            texture.dispose();

                            return;

                        }

                        texture.colorSpace =
                            THREE.SRGBColorSpace;

                        material.map = texture;

                        material.needsUpdate = true;


                        // PRESERVE IMAGE PROPORTIONS

                        const ratio =

                            texture.image.width /
                            texture.image.height;


                        plane.scale.set(

                            Math.min(
                                1,
                                ratio * 1.82 / 2.42
                            ),

                            Math.min(
                                1,
                                2.42 / (ratio * 1.82)
                            ),

                            1

                        );

                    },

                    undefined,

                    error => {

                        console.error(

                            'Failed to load artwork:',

                            art.image,

                            error

                        );

                    }

                );


                // ==================================================
                // ARTWORK TITLE PLAQUE
                // ==================================================

                const plaque = label(

                    art.title,

                    x + nx * 0.12,

                    0.85,

                    z + nz * 0.12,

                    rot,

                    2.4

                );

                plaque.userData.art = art;

                targets.push(plaque);


            } else {


                // ==================================================
                // EMPTY FRAME — VISITOR VIEW
                // ==================================================

                const background = box(

                    2.42, 1.82, 0.02,

                    x + nx * 0.1,

                    y,

                    z + nz * 0.1,

                    0xe9dfcb

                );

                background.rotation.y = rot;


                // ==================================================
                // VISITOR PLACEHOLDER
                // ==================================================

                label(

                    'Coming Soon',

                    x + nx * 0.14,

                    y,

                    z + nz * 0.14,

                    rot,

                    2.1

                );


                // EMPTY FRAME STATUS

                label(

                    'Not yet exhibited',

                    x + nx * 0.12,

                    0.85,

                    z + nz * 0.12,

                    rot,

                    2.4

                );


                // Empty frames are not clickable.
                // Visitors cannot upload artworks.

            }

        }

    }


    // ==================================================
    // INITIAL CAMERA POSITION
    // ==================================================

    camera.position.set(

        0,

        1.65,

        3

    );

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

    if (!w || !h) {

        return;

    }

    renderer.setSize(w, h);

    camera.aspect = w / h;

    camera.updateProjectionMatrix();

}


new ResizeObserver(resize).observe(host);

resize();


// ==================================================
// LOAD SELECTED ARTIST ROOM
// ==================================================

await sessionReady;

build(
    Number(roomData.dataset.initial)
);

function openUploadModal() {

    if (!canManageRoom()) {

        return;

    }

    keys.clear();

    if (uploadPanel && !uploadPanel.open) {

        uploadPanel.showModal();

    }
}

openUploadButton?.addEventListener(
    'click',
    openUploadModal
);

// ==================================================
// CLOSE UPLOAD MODAL
// ==================================================

function closeUploadModal() {

    if (uploadPanel?.open) {
        uploadPanel.close();
    }

    keys.clear();
}
document.querySelector('#close-upload')
    ?.addEventListener('click', closeUploadModal);

document.querySelector('#cancel-upload')
    ?.addEventListener('click', closeUploadModal);


// ==================================================
// PERMANENT ARTWORK UPLOAD SYSTEM
// ==================================================

const artworkFiles =
    document.querySelector('#artwork-files');

const artworkPreview =
    document.querySelector('#artwork-preview');

const displayArtworksButton =
    document.querySelector('#display-artworks');

const uploadMessage =
    document.querySelector('#upload-message');

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp'
};

let pendingArtworks = [];

let uploading = false;


// ==================================================
// UPLOAD STATUS MESSAGE
// ==================================================

function showUploadMessage(message, isError = false) {

    uploadMessage.textContent = message;

    uploadMessage.style.color = isError
        ? '#b33a3a'
        : '#28734d';

}


// ==================================================
// GET AVAILABLE FRAME NUMBERS
// ==================================================

function getAvailableFrames() {

    if (current < 0 || !rooms[current]) {

        return [];

    }

    const occupiedFrames = new Set(

        rooms[current].artworks.map(
            art => Number(art.frameNumber)
        )

    );

    return Array.from(

        { length: MAX_ARTWORKS },

        (_, index) => index + 1

    ).filter(

        frame => !occupiedFrames.has(frame)

    );

}


// ==================================================
// RESET ARTWORK PREVIEWS
// ==================================================

function clearArtworkPreviews() {

    pendingArtworks.forEach(art => {

        URL.revokeObjectURL(art.previewURL);

    });

    pendingArtworks = [];

    artworkPreview.replaceChildren();

    displayArtworksButton.disabled = true;

}


// ==================================================
// CREATE ARTWORK PREVIEW
// ==================================================

function createArtworkPreview(file, frameNumber) {

    const previewURL = URL.createObjectURL(file);

    const card = document.createElement('div');

    card.className = 'artwork-upload-card';


    // IMAGE PREVIEW

    const image = document.createElement('img');

    image.src = previewURL;

    image.alt = 'Selected artwork';

    image.className = 'artwork-upload-image';


    // ARTWORK INFORMATION

    const fields = document.createElement('div');

    fields.className = 'artwork-upload-fields';


    // ARTWORK TITLE

    const titleLabel = document.createElement('label');

    titleLabel.textContent = 'Artwork Title';

    const titleInput = document.createElement('input');

    titleInput.type = 'text';

    titleInput.placeholder = 'Enter artwork title';

    titleInput.maxLength = 150;

    titleInput.required = true;

    titleInput.value = file.name.replace(
        /\.[^/.]+$/,
        ''
    );

    titleLabel.appendChild(titleInput);
    // AUTHOR / ORIGINAL ARTIST

    const authorLabel = document.createElement('label');

    authorLabel.textContent = 'Author / Original Artist';

    const authorInput = document.createElement('input');

    authorInput.type = 'text';

    authorInput.placeholder = 'Enter the original artist’s name';

    authorLabel.appendChild(authorInput);


    // ARTWORK DESCRIPTION

    const descriptionLabel =
        document.createElement('label');

    descriptionLabel.textContent =
        'Artwork Description';

    const descriptionInput =
        document.createElement('textarea');

    descriptionInput.placeholder =
        'Tell the story behind your artwork...';

    descriptionInput.rows = 4;

    descriptionLabel.appendChild(descriptionInput);

    // CITATION / REFERENCE

    const referenceLabel = document.createElement('label');

    referenceLabel.textContent = 'Citation / Reference';

    const referenceInput = document.createElement('textarea');

    referenceInput.placeholder =
        'Enter the source, website URL, or image credits...';

    referenceInput.rows = 4;

    referenceLabel.appendChild(referenceInput);


    // FRAME SELECTION

    const frameLabel = document.createElement('label');

    frameLabel.textContent = 'Select Frame';

    const frameSelect = document.createElement('select');

    getAvailableFrames().forEach(frame => {

        const option = document.createElement('option');

        option.value = frame;

        let wall;

        if (frame <= FRONT_LIMIT) {

            wall = 'Front Wall';

        } else if (
            frame <= FRONT_LIMIT + LEFT_LIMIT
        ) {

            wall = 'Left Wall';

        } else {

            wall = 'Right Wall';

        }

        option.textContent =
            `Frame ${frame} — ${wall}`;

        frameSelect.appendChild(option);

    });

    frameSelect.value = String(frameNumber);

    frameLabel.appendChild(frameSelect);


    // ADD INFORMATION FIELDS

    fields.append(
        titleLabel,
        authorLabel,
        descriptionLabel,
        referenceLabel,
        frameLabel
    );

    card.append(image, fields);

    artworkPreview.appendChild(card);


    // STORE SELECTED ARTWORK
    pendingArtworks.push({
        file,
        previewURL,
        titleInput,
        authorInput,
        descriptionInput,
        referenceInput,
        frameSelect
    });

}


// ==================================================
// HANDLE FILE SELECTION
// ==================================================

artworkFiles.addEventListener('change', () => {

    if (uploading) return;

    clearArtworkPreviews();

    showUploadMessage('');

    if (!canManageRoom()) {

        showUploadMessage(
            'You cannot manage this room.',
            true
        );

        return;

    }

    const files = Array.from(artworkFiles.files);

    const availableFrames = getAvailableFrames();

    if (files.length === 0) return;


    // CHECK AVAILABLE FRAMES

    if (availableFrames.length === 0) {

        showUploadMessage(
            'All eight artwork frames are occupied.',
            true
        );

        artworkFiles.value = '';

        return;

    }

    if (files.length > availableFrames.length) {

        showUploadMessage(
            `Only ${availableFrames.length} frames are available.`,
            true
        );

        artworkFiles.value = '';

        return;

    }


    // VALIDATE IMAGE FILES

    for (const file of files) {

        if (!ALLOWED_TYPES[file.type]) {

            showUploadMessage(
                `${file.name}: Unsupported image format.`,
                true
            );

            artworkFiles.value = '';

            return;

        }

        if (
            file.size === 0 ||
            file.size > MAX_FILE_SIZE
        ) {

            showUploadMessage(
                `${file.name}: Image must be between 1 byte and 5 MB.`,
                true
            );

            artworkFiles.value = '';

            return;

        }

    }


    // GENERATE IMAGE PREVIEWS

    files.forEach((file, index) => {

        createArtworkPreview(
            file,
            availableFrames[index]
        );

    });

    displayArtworksButton.disabled = false;

    showUploadMessage(
        `${files.length} artwork(s) ready to upload.`
    );

});


// ==================================================
// UPLOAD ARTWORKS TO SUPABASE
// ==================================================

displayArtworksButton.addEventListener(
    'click',
    async () => {

        if (uploading || !canManageRoom()) return;

        if (pendingArtworks.length === 0) {

            showUploadMessage(
                'Please select an artwork first.',
                true
            );

            return;

        }

        const room = rooms[current];

        const availableFrames = getAvailableFrames();

        const selectedFrames = new Set();

        const artworksToUpload = [];


        // VALIDATE ARTWORK INFORMATION

        for (const item of pendingArtworks) {

            const title = item.titleInput.value.trim();

            const author = item.authorInput.value.trim();
            const reference = item.referenceInput.value.trim();

            const description =
                item.descriptionInput.value.trim();

            const frameNumber =
                Number(item.frameSelect.value);

            if (!title) {

                showUploadMessage(
                    'Please provide a title for every artwork.',
                    true
                );

                return;

            }

            if (!availableFrames.includes(frameNumber)) {

                showUploadMessage(
                    `Frame ${frameNumber} is unavailable.`,
                    true
                );

                return;

            }

            if (selectedFrames.has(frameNumber)) {

                showUploadMessage(
                    'Each artwork must use a different frame.',
                    true
                );

                return;

            }

            selectedFrames.add(frameNumber);

            artworksToUpload.push({
                file: item.file,
                title,
                author,
                description,
                reference,
                frameNumber
            });

        }


        // DISABLE CONTROLS DURING UPLOAD

        uploading = true;

        displayArtworksButton.disabled = true;

        artworkFiles.disabled = true;

        displayArtworksButton.textContent =
            'Uploading Artworks...';

        document.querySelector('#close-upload')
            .disabled = true;

        document.querySelector('#cancel-upload')
            .disabled = true;

        let uploadedCount = 0;
        let refreshFailed = false;


        try {

            // RECHECK AUTHENTICATION AND OWNERSHIP

            await checkArtistSession();

            if (!currentUser || !ownsRoom(room.id)) {

                throw new Error(
                    'Your session has expired or you do not own this room.'
                );

            }

            const userId = currentUser.id;


            // UPLOAD EACH ARTWORK

            for (const art of artworksToUpload) {

                if (!ownsRoom(room.id)) {

                    throw new Error(
                        'Room ownership could not be verified.'
                    );

                }

                showUploadMessage(

                    `Uploading ${uploadedCount + 1} ` +
                    `of ${artworksToUpload.length}...`

                );


                // CREATE UNIQUE STORAGE PATH

                const extension =
                    ALLOWED_TYPES[art.file.type];

                const filePath =
                    `${rooms[current].id}/` +
                    `${crypto.randomUUID()}.${extension}`;

                console.log("Upload path:", filePath);
                console.log("Room ID:", rooms[current].id);

                // UPLOAD IMAGE TO STORAGE

                const { error: storageError } =

                    await supabase.storage

                        .from('artworks')

                        .upload(filePath, art.file, {

                            contentType: art.file.type,

                            cacheControl: '3600',

                            upsert: false

                        });

                if (storageError) {

                    throw storageError;

                }


                // GET PUBLIC IMAGE URL

                const { data: publicData } =

                    supabase.storage

                        .from('artworks')

                        .getPublicUrl(filePath);

                const imageURL = publicData.publicUrl;


                // SAVE ARTWORK INFORMATION

                const { error: databaseError } =

                    await supabase

                        .from('artworks')

                        .insert({
                            artist_id: Number(room.id),
                            frame_number: art.frameNumber,
                            title: art.title,
                            author_name: art.author,
                            description: art.description,
                            reference: art.reference,
                            image_url: imageURL
                        });


                // REMOVE UNUSED IMAGE IF INSERT FAILS

                if (databaseError) {

                    const { error: cleanupError } =

                        await supabase.storage

                            .from('artworks')

                            .remove([filePath]);

                    if (cleanupError) {

                        console.error(
                            'Storage cleanup failed:',
                            cleanupError
                        );

                    }

                    throw databaseError;

                }

                uploadedCount++;

            }


            // SUCCESSFUL UPLOAD

            showUploadMessage(
                `${uploadedCount} artwork(s) successfully uploaded!`
            );

            clearArtworkPreviews();

            artworkFiles.value = '';

            window.location.reload();


        } catch (error) {

            console.error('Artwork upload failed:', error);

            showUploadMessage(

                `${uploadedCount} artwork(s) saved. ` +
                `Upload stopped: ${error.message}`,

                true

            );

            // Require a fresh selection after an error.

            clearArtworkPreviews();

            artworkFiles.value = '';

            // Refresh occupied frames from the database.

            const { data: saved, error: refreshError } =

                await supabase

                    .from('artworks')

                    .select(
                        'id, artist_id, frame_number, title, description, image_url, author_name, reference'
                    )

                    .eq('artist_id', Number(room.id));

            if (!refreshError && saved) {

                room.artworks = saved.map(art => ({

                    id: art.id,

                    title: art.title,

                    description: art.description,

                    image: art.image_url,

                    frameNumber: art.frame_number,

                    artist: room.name,
                    author: art.author_name || "",
                    reference: art.reference || "",

                }));

            } else {

                refreshFailed = true;

                showUploadMessage(
                    'Please refresh the page before trying again.',
                    true
                );

                artworkFiles.disabled = true;

            }


        } finally {

            uploading = false;

            artworkFiles.disabled = refreshFailed;

            displayArtworksButton.disabled = true;

            displayArtworksButton.textContent =
                'Display Artworks';

            document.querySelector('#close-upload')
                .disabled = false;

            document.querySelector('#cancel-upload')
                .disabled = false;

        }

    }
);


// ==================================================
// PREVENT CLOSING DURING UPLOAD
// ==================================================

uploadPanel.addEventListener('cancel', event => {

    if (uploading) {

        event.preventDefault();

    }

});


// ==================================================
// RESET UPLOAD MODAL WHEN CLOSED
// ==================================================

uploadPanel.addEventListener('close', () => {

    if (uploading) return;

    clearArtworkPreviews();

    artworkFiles.value = '';

    showUploadMessage('');

    if (current >= 0) {

        build(current);

    }

});


// ==================================================
// RAYCASTER AND CLICK DETECTION
// ==================================================

const raycaster = new THREE.Raycaster();

function getClickedObject(e) {

    const rect =
        renderer.domElement.getBoundingClientRect();


    const mouse = new THREE.Vector2(

        (e.clientX - rect.left)
        / rect.width * 2 - 1,

        -(e.clientY - rect.top)
        / rect.height * 2 + 1

    );


    camera.updateMatrixWorld();

    group.updateMatrixWorld(true);

    raycaster.setFromCamera(mouse, camera);


    return raycaster.intersectObjects(targets)[0];

}



// ==================================================
// ARTWORK EDITING SYSTEM
// ==================================================

let selectedArtwork = null;
let selectedArtworkRoom = null;
let savingArtwork = false;
let editPreviewURL = null;

const editArtworkButton =
    document.querySelector('#edit-artwork');

const editArtworkForm =
    document.querySelector('#edit-artwork-form');

const editTitleInput =
    document.querySelector('#edit-art-title');

const editAuthorInput =
    document.querySelector('#edit-art-author');

const editDescriptionInput =
    document.querySelector('#edit-art-description');

const editReferenceInput =
    document.querySelector('#edit-art-reference');

const editImageInput =
    document.querySelector('#edit-art-image');

const editImagePreview =
    document.querySelector('#edit-image-preview');

const saveArtworkButton =
    document.querySelector('#save-artwork');

const cancelEditButton =
    document.querySelector('#cancel-edit-artwork');

const editArtworkMessage =
    document.querySelector('#edit-artwork-message');


// ==================================================
// CHECK EDITING PERMISSION
// ==================================================

function canEditArtwork() {

    return Boolean(
        selectedArtwork?.id != null &&
        selectedArtworkRoom &&
        ownsRoom(selectedArtworkRoom.id)
    );

}


// ==================================================
// EDIT STATUS MESSAGE
// ==================================================

function showEditMessage(message, isError = false) {

    editArtworkMessage.textContent = message;

    editArtworkMessage.style.color = isError
        ? '#b33a3a'
        : '#28734d';

}


// ==================================================
// CLEAR TEMPORARY IMAGE PREVIEW
// ==================================================

function clearEditImagePreview() {

    if (editPreviewURL) {

        URL.revokeObjectURL(editPreviewURL);

        editPreviewURL = null;

    }

    editImageInput.value = '';

    if (selectedArtwork?.image) {

        editImagePreview.src = selectedArtwork.image;

    } else {

        editImagePreview.removeAttribute('src');

    }

}


// ==================================================
// RESET EDIT FORM
// ==================================================

function resetArtworkEditor() {

    clearEditImagePreview();

    editArtworkForm.hidden = true;

    editArtworkButton.hidden = !canEditArtwork();

    showEditMessage('');

}


// ==================================================
// OPEN ARTWORK EDIT FORM
// ==================================================

editArtworkButton.addEventListener('click', () => {

    if (!canEditArtwork() || savingArtwork) return;

    editTitleInput.value =
        selectedArtwork.title || '';

    editAuthorInput.value =
        selectedArtwork.author || '';

    editDescriptionInput.value =
        selectedArtwork.description || '';

    editReferenceInput.value =
        selectedArtwork.reference || '';

    clearEditImagePreview();

    editArtworkButton.hidden = true;

    editArtworkForm.hidden = false;

    showEditMessage('');

    editTitleInput.focus();

});


// ==================================================
// VALIDATE REPLACEMENT IMAGE
// ==================================================

function validateReplacementImage(file) {

    if (!ALLOWED_TYPES[file.type]) {

        throw new Error(
            'Only JPG, PNG, and WEBP images are allowed.'
        );

    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {

        throw new Error(
            'The image must be between 1 byte and 5 MB.'
        );

    }

}


// ==================================================
// PREVIEW REPLACEMENT IMAGE
// ==================================================

editImageInput.addEventListener('change', () => {

    if (savingArtwork || !canEditArtwork()) return;

    const file = editImageInput.files[0];

    if (editPreviewURL) {

        URL.revokeObjectURL(editPreviewURL);

        editPreviewURL = null;

    }

    editImagePreview.src = selectedArtwork.image;

    showEditMessage('');

    if (!file) return;

    try {

        validateReplacementImage(file);

        editPreviewURL = URL.createObjectURL(file);

        editImagePreview.src = editPreviewURL;

        showEditMessage(
            'New image selected. Click Save Changes to apply.'
        );

    } catch (error) {

        editImageInput.value = '';

        showEditMessage(error.message, true);

    }

});


// ==================================================
// CANCEL EDITING
// ==================================================

cancelEditButton.addEventListener('click', () => {

    if (savingArtwork) return;

    resetArtworkEditor();

});


// ==================================================
// SAVE ARTWORK CHANGES TO SUPABASE
// ==================================================

editArtworkForm.addEventListener('submit', async event => {

    event.preventDefault();

    if (savingArtwork || !canEditArtwork()) return;


    // GET UPDATED ARTWORK INFORMATION

    const title = editTitleInput.value.trim();

    const author = editAuthorInput.value.trim();

    const description =
        editDescriptionInput.value.trim();

    const reference =
        editReferenceInput.value.trim();

    const replacementFile =
        editImageInput.files[0];


    // VALIDATE REQUIRED INFORMATION

    if (!title || !description) {

        showEditMessage(
            'Please provide a title and description.',
            true
        );

        return;

    }

    if (replacementFile) {

        try {

            validateReplacementImage(replacementFile);

        } catch (error) {

            showEditMessage(error.message, true);

            return;

        }

    }


    // STORE CURRENT ARTWORK INFORMATION

    const artworkId = selectedArtwork.id;

    const roomId = selectedArtworkRoom.id;

    let newImageURL = selectedArtwork.image;

    let newFilePath = null;

    let databaseUpdateStarted = false;

    let databaseUpdated = false;


    // DISABLE CONTROLS DURING SAVE

    savingArtwork = true;

    const controls = [
        saveArtworkButton,
        cancelEditButton,
        editTitleInput,
        editAuthorInput,
        editDescriptionInput,
        editReferenceInput,
        editImageInput,
        document.querySelector('#closeart')
    ];

    controls.forEach(control => {

        control.disabled = true;

    });

    saveArtworkButton.textContent =
        'Saving Changes...';

    showEditMessage('');


    try {

        // ==========================================
        // VERIFY AUTHENTICATION AND ROOM OWNERSHIP
        // ==========================================

        await checkArtistSession();

        if (!currentUser || !ownsRoom(roomId)) {

            throw new Error(
                'You do not have permission to edit this artwork.'
            );

        }


        // ==========================================
        // UPLOAD REPLACEMENT IMAGE IF SELECTED
        // ==========================================

        if (replacementFile) {

            showEditMessage(
                'Uploading replacement image...'
            );

            const extension =
                ALLOWED_TYPES[replacementFile.type];

            const filePath =
                `${roomId}/${crypto.randomUUID()}.${extension}`;


            // UPLOAD TO SUPABASE STORAGE

            const { error: storageError } =
                await supabase.storage

                    .from('artworks')

                    .upload(filePath, replacementFile, {

                        contentType: replacementFile.type,

                        cacheControl: '3600',

                        upsert: false

                    });

            if (storageError) {

                throw storageError;

            }

            newFilePath = filePath;


            // GET NEW PUBLIC IMAGE URL

            const { data: publicData } =
                supabase.storage

                    .from('artworks')

                    .getPublicUrl(filePath);

            newImageURL = publicData.publicUrl;

        }


        // ==========================================
        // UPDATE EXISTING ARTWORK IN DATABASE
        // ==========================================

        showEditMessage(
            'Saving artwork information...'
        );

        const updates = {

            title: title,

            author_name: author,

            description: description,

            reference: reference

        };

        // Only change the image URL when replacing it.

        if (replacementFile) {

            updates.image_url = newImageURL;

        }

        databaseUpdateStarted = true;

        const { data, error: databaseError } =
            await supabase

                .from('artworks')

                .update(updates)

                .eq('id', artworkId)

                .eq('artist_id', Number(roomId))

                .select(
                    'id, title, author_name, description, reference, image_url'
                )

                .single();

        if (databaseError) {

            throw databaseError;

        }

        databaseUpdated = true;


        // ==========================================
        // UPDATE LOCAL ARTWORK INFORMATION
        // ==========================================

        selectedArtwork.title = data.title;

        selectedArtwork.author =
            data.author_name || '';

        selectedArtwork.description =
            data.description;

        selectedArtwork.reference =
            data.reference || '';

        selectedArtwork.image = data.image_url;


        // ==========================================
        // SUCCESSFULLY SAVED
        // ==========================================

        showEditMessage(
            'Artwork successfully updated!'
        );

        window.location.reload();


    } catch (error) {

        console.error(
            'Artwork editing failed:',
            error
        );


        // REMOVE NEW IMAGE IF IT WAS UPLOADED
        // BUT THE DATABASE UPDATE NEVER STARTED

        if (
            newFilePath &&
            !databaseUpdated &&
            !databaseUpdateStarted
        ) {

            const { error: cleanupError } =
                await supabase.storage

                    .from('artworks')

                    .remove([newFilePath]);

            if (cleanupError) {

                console.error(
                    'Storage cleanup failed:',
                    cleanupError
                );

            }

        }

        showEditMessage(

            error.message ||
            'Unable to save artwork changes.',

            true

        );


    } finally {

        savingArtwork = false;

        controls.forEach(control => {

            control.disabled = false;

        });

        saveArtworkButton.textContent =
            'Save Changes';

    }

});


// ==================================================
// PREVENT CLOSING WHILE SAVING
// ==================================================

dialog.addEventListener('cancel', event => {

    if (savingArtwork) {

        event.preventDefault();

    }

});


// ==================================================
// RESET EDITOR WHEN ARTWORK DETAILS CLOSE
// ==================================================

dialog.addEventListener('close', () => {

    if (!savingArtwork) {

        resetArtworkEditor();

    }

});


// ==================================================
// ARTWORK INTERACTION
// ==================================================

function activate(e) {

    const hit = getClickedObject(e);

    if (!hit) {

        return;

    }

    const data = hit.object.userData;


    // ==================================================
    // RETURN TO MUSEUM LOBBY
    // ==================================================

    if (data.lobby) {

        returnToLobby();

        return;

    }


    // ==================================================
    // ENTER ARTIST ROOM
    // ==================================================

    if (data.room !== undefined) {

        const room = rooms[data.room];

        window.location.assign(

            '/museum?room=' +
            encodeURIComponent(room.id)

        );

        return;

    }


    // ==================================================
    // OPEN ARTWORK DETAILS
    // ==================================================

    if (data.art) {

        const art = data.art;

        // DISPLAY ORIGINAL ARTIST

        const authorElement =
            document.querySelector('#artauthor');

        authorElement.textContent =
            art.author ? `By ${art.author}` : '';

        authorElement.hidden = !art.author;


        // DISPLAY CITATION / REFERENCE

        const referenceSection =
            document.querySelector('#artreference-section');

        document.querySelector('#artreference')
            .textContent = art.reference || '';

        referenceSection.hidden = !art.reference;
        selectedArtwork = art;

        selectedArtworkRoom = rooms[current];

        resetArtworkEditor();


        document.querySelector('#arttitle')
            .textContent = art.title;


        document.querySelector('#artartist')
            .textContent =

            art.artist ||
            rooms[current]?.name ||
            '';


        document.querySelector('#artdesc')
            .textContent = art.description || '';


        const img =
            document.querySelector('#artimage');

        img.src = art.image;

        img.alt = art.title;


        keys.clear();


        if (!dialog.open) {

            dialog.showModal();

        }

    }

}


// ==================================================
// MOUSE CONTROLS
// ==================================================

let drag = null;

renderer.domElement.style.cursor = 'grab';


// START DRAGGING

renderer.domElement.addEventListener(

    'pointerdown',

    e => {

        if (dialog.open || uploadPanel?.open) {

            return;

        }

        drag = {

            x: e.clientX,

            y: e.clientY,

            dist: 0

        };

        renderer.domElement.setPointerCapture(
            e.pointerId
        );

    }

);


// ==================================================
// ROTATE CAMERA
// ==================================================

renderer.domElement.addEventListener(

    'pointermove',

    e => {

        if (!drag) {

            const hit = getClickedObject(e);

            renderer.domElement.style.cursor =

                hit ? 'pointer' : 'grab';

            return;

        }


        renderer.domElement.style.cursor =
            'grabbing';


        const dx = e.clientX - drag.x;

        const dy = e.clientY - drag.y;


        drag.dist +=

            Math.abs(dx) +
            Math.abs(dy);


        yaw -= dx * 0.004;


        pitch = THREE.MathUtils.clamp(

            pitch - dy * 0.004,

            -1.3,

            1.3

        );


        drag.x = e.clientX;

        drag.y = e.clientY;

    }

);


// ==================================================
// DETECT OBJECT CLICK
// ==================================================

renderer.domElement.addEventListener(

    'pointerup',

    e => {

        if (drag && drag.dist < 6) {

            activate(e);

        }

        drag = null;

        renderer.domElement.style.cursor = 'grab';

    }

);


// CANCEL DRAGGING

renderer.domElement.addEventListener(

    'pointercancel',

    () => {

        drag = null;

        renderer.domElement.style.cursor = 'grab';

    }

);


// ==================================================
// KEYBOARD CONTROLS
// ==================================================

const map = {

    ArrowUp: 'w',

    ArrowDown: 's',

    ArrowLeft: 'a',

    ArrowRight: 'd'

};


// DETECT PRESSED MOVEMENT KEYS

window.addEventListener('keydown', e => {

    if (dialog.open || uploadPanel?.open) {

        keys.clear();

        return;

    }


    if (

        e.target instanceof HTMLInputElement ||

        e.target instanceof HTMLTextAreaElement ||

        e.target instanceof HTMLSelectElement ||

        e.target.isContentEditable

    ) {

        keys.clear();

        return;

    }


    const k =

        map[e.key] ||
        e.key.toLowerCase();


    if ('wasd'.includes(k) && k.length === 1) {

        e.preventDefault();

        keys.add(k);

    }

});


// DETECT RELEASED MOVEMENT KEYS

window.addEventListener('keyup', e => {

    keys.delete(

        map[e.key] ||
        e.key.toLowerCase()

    );

});


// STOP MOVEMENT WHEN BROWSER LOSES FOCUS

window.addEventListener('blur', () => {

    keys.clear();

});


// ==================================================
// CLOSE ARTWORK DETAILS
// ==================================================

document.querySelector('#closeart')
    .addEventListener('click', () => {

        dialog.close();

        keys.clear();

    });


// ==================================================
// ANIMATION AND PLAYER MOVEMENT
// ==================================================

let last = performance.now();


renderer.setAnimationLoop(now => {

    const dt = Math.min(

        (now - last) / 1000,

        0.05

    );

    last = now;


    // UPDATE CAMERA ROTATION

    camera.rotation.set(

        pitch,

        yaw,

        0

    );


    // PREVENT MOVEMENT WHILE MODAL IS OPEN

    if (dialog.open || uploadPanel?.open) {

        keys.clear();

    }


    // FORWARD AND BACKWARD MOVEMENT

    const f =

        Number(keys.has('w')) -

        Number(keys.has('s'));


    // LEFT AND RIGHT MOVEMENT

    const s =

        Number(keys.has('d')) -

        Number(keys.has('a'));


    // NORMALIZE DIAGONAL MOVEMENT

    const norm = Math.hypot(f, s) || 1;


    // HORIZONTAL MOVEMENT

    camera.position.x = THREE.MathUtils.clamp(

        camera.position.x +

        (
            s * Math.cos(yaw) -
            f * Math.sin(yaw)
        ) * 3.5 * dt / norm,

        -width / 2 + 0.5,

        width / 2 - 0.5

    );


    // FORWARD AND BACKWARD MOVEMENT

    const previousZ = camera.position.z;

    camera.position.z = THREE.MathUtils.clamp(

        camera.position.z +

        (
            -f * Math.cos(yaw) -
            s * Math.sin(yaw)
        ) * 3.5 * dt / norm,

        -depth / 2 + 0.5,

        depth / 2 - 0.5

    );


    // ==================================================
    // AUTOMATIC EXIT DOOR DETECTION
    // ==================================================

    if (current >= 0 && !leavingRoom) {

        const nearExitDoor =

            Math.abs(camera.position.x) < 0.85 &&

            camera.position.z >= depth / 2 - 0.9;


        const movingTowardExit =

            camera.position.z > previousZ;


        if (nearExitDoor && movingTowardExit) {

            returnToLobby();

            return;

        }

    }


    // ==================================================
    // RENDER THE MUSEUM
    // ==================================================

    renderer.render(scene, camera);

});

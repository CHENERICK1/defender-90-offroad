import * as THREE from 'three';

// Helpers
function createMaterial(color: number, type: 'paint' | 'plastic' | 'metal' | 'glass' | 'rubber' | 'light' = 'paint') {
    switch (type) {
        case 'paint':
            return new THREE.MeshStandardMaterial({ color, roughness: 0.28, metalness: 0.18 });
        case 'plastic':
            return new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.1 });
        case 'metal':
            return new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.8 });
        case 'glass':
            return new THREE.MeshPhysicalMaterial({
                color, roughness: 0.1, metalness: 0.1, transmission: 0.8, thickness: 0.05, transparent: true
            });
        case 'rubber':
            return new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0.0 });
        case 'light':
            return new THREE.MeshBasicMaterial({ color });
    }
}

function createBox(w: number, h: number, d: number, mat: THREE.Material) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

function createCylinder(r: number, h: number, radialSeg: number, mat: THREE.Material) {
    const geo = new THREE.CylinderGeometry(r, r, h, radialSeg);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

export function createDefender() {
    const carGroup = new THREE.Group();
    carGroup.name = "Defender";

    const paintMat = createMaterial(0x4F6A42, 'paint'); // Moss Green
    const roofMat = createMaterial(0x111111, 'paint');
    const plasticMat = createMaterial(0x1a1a1a, 'plastic');
    const metalMat = createMaterial(0xcccccc, 'metal');
    const glassMat = createMaterial(0x222222, 'glass');
    const rubberMat = createMaterial(0x111111, 'rubber');
    const whiteDecalMat = createMaterial(0xffffff, 'paint');
    const orangeMat = createMaterial(0xff5500, 'plastic');

    const explodableParts: THREE.Group[] = [];

    function makePart(name: string, dir: THREE.Vector3, info: string) {
        const group = new THREE.Group();
        group.name = name;
        group.userData = { explodeDir: dir, info };
        carGroup.add(group);
        explodableParts.push(group);
        return group;
    }

    // --- Main Shell (Body) ---
    const bodyGroup = makePart("Main Body", new THREE.Vector3(0, 0.5, 0), "The classic short-wheelbase body shell, forged from aluminum.");
    
    // Lower body
    const lowerBody = createBox(1.9, 0.8, 4.2, paintMat);
    lowerBody.position.set(0, 0.9, 0);
    bodyGroup.add(lowerBody);

    // Front Grille & Fascia
    const frontFascia = createBox(1.8, 0.7, 0.1, plasticMat);
    frontFascia.position.set(0, 0.9, 2.15);
    bodyGroup.add(frontFascia);

    // Grille mesh lines
    for (let i = 0; i < 5; i++) {
        const grilleLine = createBox(1.6, 0.05, 0.12, createMaterial(0x111111, 'plastic'));
        grilleLine.position.set(0, 0.7 + i * 0.1, 2.15);
        bodyGroup.add(grilleLine);
    }

    // RAPID Decal (simplified as small boxes)
    const rapidMat = createMaterial(0xaaaaaa, 'metal');
    const rapidGeo = new THREE.BoxGeometry(0.1, 0.08, 0.02);
    for (let i = 0; i < 5; i++) {
        const letter = new THREE.Mesh(rapidGeo, rapidMat);
        letter.position.set(-0.3 + i * 0.15, 1.35, 2.11);
        bodyGroup.add(letter);
    }

    // Hood Clamshell
    const hood = createBox(1.85, 0.1, 1.2, paintMat);
    hood.position.set(0, 1.35, 1.5);
    bodyGroup.add(hood);

    // Hood central bump
    const hoodBump = createBox(1.0, 0.15, 1.0, paintMat);
    hoodBump.position.set(0, 1.38, 1.5);
    bodyGroup.add(hoodBump);

    // Hood anti-slip pads
    const padGeo = new THREE.BoxGeometry(0.3, 0.02, 0.4);
    const padL = new THREE.Mesh(padGeo, plasticMat);
    padL.position.set(0.7, 1.41, 1.5);
    const padR = new THREE.Mesh(padGeo, plasticMat);
    padR.position.set(-0.7, 1.41, 1.5);
    bodyGroup.add(padL, padR);

    // Bumpers
    const frontBumper = createBox(1.95, 0.25, 0.2, plasticMat);
    frontBumper.position.set(0, 0.4, 2.2);
    bodyGroup.add(frontBumper);

    const silverGuard = createBox(1.0, 0.2, 0.22, metalMat);
    silverGuard.position.set(0, 0.3, 2.2);
    bodyGroup.add(silverGuard);

    const rearBumper = createBox(1.95, 0.25, 0.2, plasticMat);
    rearBumper.position.set(0, 0.4, -2.2);
    bodyGroup.add(rearBumper);

    // Tow hooks
    const hookGeo = new THREE.TorusGeometry(0.05, 0.02, 8, 16);
    const hookMat = createMaterial(0xcc0000, 'paint');
    const hookL = new THREE.Mesh(hookGeo, hookMat);
    hookL.position.set(0.4, 0.2, 2.3);
    const hookR = new THREE.Mesh(hookGeo, hookMat);
    hookR.position.set(-0.4, 0.2, 2.3);
    bodyGroup.add(hookL, hookR);

    // Cabin (Pillars & Roof)
    const roof = createBox(1.85, 0.1, 2.8, roofMat);
    roof.position.set(0, 2.05, -0.4);
    bodyGroup.add(roof);

    // Pillars (A, B, C, D)
    const pillarGeo = new THREE.BoxGeometry(0.1, 0.7, 0.15);
    const positions = [
        [0.9, 1.7, 0.8], [-0.9, 1.7, 0.8],   // A
        [0.9, 1.7, 0.0], [-0.9, 1.7, 0.0],   // B
        [0.9, 1.7, -0.8], [-0.9, 1.7, -0.8], // C
        [0.9, 1.7, -1.75], [-0.9, 1.7, -1.75]// D
    ];
    positions.forEach(pos => {
        const pillar = new THREE.Mesh(pillarGeo, roofMat);
        pillar.position.set(pos[0], pos[1], pos[2]);
        if(pos[2] === 0.8) pillar.rotation.x = Math.PI * 0.05; // slight A pillar slant
        bodyGroup.add(pillar);
    });

    // Glass
    const windshield = createBox(1.8, 0.65, 0.05, glassMat);
    windshield.position.set(0, 1.7, 0.85);
    windshield.rotation.x = -Math.PI * 0.05;
    bodyGroup.add(windshield);

    const rearGlass = createBox(1.8, 0.65, 0.05, glassMat);
    rearGlass.position.set(0, 1.7, -1.75);
    bodyGroup.add(rearGlass);
    
    // Rear heating wires (texture mapping usually, we simulate with lines)
    for(let i=0; i<8; i++) {
        const wire = createBox(1.7, 0.01, 0.06, createMaterial(0xdddddd, 'plastic'));
        wire.position.set(0, 1.45 + i*0.08, -1.76);
        bodyGroup.add(wire);
    }

    const sideGlassL = createBox(0.05, 0.65, 1.6, glassMat);
    sideGlassL.position.set(0.9, 1.7, -0.9);
    bodyGroup.add(sideGlassL);
    
    const sideGlassR = createBox(0.05, 0.65, 1.6, glassMat);
    sideGlassR.position.set(-0.9, 1.7, -0.9);
    bodyGroup.add(sideGlassR);

    // Fenders (Wide arches)
    const fenderGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.2, 32, 1, false, 0, Math.PI);
    const fenderPos = [
        [1.0, 0.7, 1.3], [-1.0, 0.7, 1.3],
        [1.0, 0.7, -1.3], [-1.0, 0.7, -1.3]
    ];
    fenderPos.forEach((pos, idx) => {
        const fender = new THREE.Mesh(fenderGeo, plasticMat);
        fender.rotation.z = Math.PI / 2;
        if(idx % 2 === 1) fender.rotation.x = Math.PI; // right side
        fender.position.set(pos[0], pos[1], pos[2]);
        bodyGroup.add(fender);
    });

    // Side Skirts
    const skirtL = createBox(0.1, 0.2, 1.6, plasticMat);
    skirtL.position.set(0.95, 0.4, 0);
    bodyGroup.add(skirtL);
    const skirtR = createBox(0.1, 0.2, 1.6, plasticMat);
    skirtR.position.set(-0.95, 0.4, 0);
    bodyGroup.add(skirtR);

    // AGILITY Decal
    const decalL = createBox(0.02, 0.1, 1.0, whiteDecalMat);
    decalL.position.set(0.96, 0.6, 0);
    bodyGroup.add(decalL);
    const decalR = createBox(0.02, 0.1, 1.0, whiteDecalMat);
    decalR.position.set(-0.96, 0.6, 0);
    bodyGroup.add(decalR);

    // Lights
    const drlMat = createMaterial(0xffffff, 'light');
    const tailMat = createMaterial(0xff0000, 'light');
    
    // Front headlights (Round in square)
    const hlBoxL = createBox(0.3, 0.3, 0.12, plasticMat);
    hlBoxL.position.set(0.7, 1.0, 2.15);
    const hlBoxR = createBox(0.3, 0.3, 0.12, plasticMat);
    hlBoxR.position.set(-0.7, 1.0, 2.15);
    bodyGroup.add(hlBoxL, hlBoxR);

    const drlL = createCylinder(0.12, 0.13, 32, drlMat);
    drlL.rotation.x = Math.PI/2;
    drlL.position.set(0.7, 1.0, 2.15);
    const drlR = createCylinder(0.12, 0.13, 32, drlMat);
    drlR.rotation.x = Math.PI/2;
    drlR.position.set(-0.7, 1.0, 2.15);
    bodyGroup.add(drlL, drlR);

    // Tail lights (Capsules)
    for(let i=0; i<2; i++) {
        const tlL = createBox(0.1, 0.2, 0.1, tailMat);
        tlL.position.set(0.8, 0.9 - i*0.25, -2.15);
        const tlR = createBox(0.1, 0.2, 0.1, tailMat);
        tlR.position.set(-0.8, 0.9 - i*0.25, -2.15);
        bodyGroup.add(tlL, tlR);
    }

    // Mirrors
    const mirrorL = createBox(0.2, 0.15, 0.1, roofMat);
    mirrorL.position.set(1.1, 1.4, 0.8);
    const mirrorR = createBox(0.2, 0.15, 0.1, roofMat);
    mirrorR.position.set(-1.1, 1.4, 0.8);
    bodyGroup.add(mirrorL, mirrorR);


    // --- Doors ---
    const doorL = makePart("Left Door", new THREE.Vector3(1.5, 0, 0), "Front left door with integrated window and rugged hinges.");
    const dMeshL = createBox(0.1, 0.8, 1.0, paintMat);
    dMeshL.position.set(0.95, 0.9, 0.3);
    const dGlassL = createBox(0.1, 0.65, 0.9, glassMat);
    dGlassL.position.set(0.95, 1.7, 0.3);
    doorL.add(dMeshL, dGlassL);

    const doorR = makePart("Right Door", new THREE.Vector3(-1.5, 0, 0), "Front right door.");
    const dMeshR = createBox(0.1, 0.8, 1.0, paintMat);
    dMeshR.position.set(-0.95, 0.9, 0.3);
    const dGlassR = createBox(0.1, 0.65, 0.9, glassMat);
    dGlassR.position.set(-0.95, 1.7, 0.3);
    doorR.add(dMeshR, dGlassR);

    // --- Adventure Roof Rack ---
    const rackGroup = makePart("Adventure Roof Rack", new THREE.Vector3(0, 2, 0), "Heavy-duty tubular roof rack system.");
    const rackBase = createBox(1.9, 0.05, 2.8, plasticMat);
    rackBase.position.set(0, 2.15, -0.4);
    rackGroup.add(rackBase);

    // Rack rails
    const railL = createCylinder(0.03, 2.8, 8, plasticMat);
    railL.rotation.x = Math.PI/2;
    railL.position.set(0.9, 2.25, -0.4);
    const railR = createCylinder(0.03, 2.8, 8, plasticMat);
    railR.rotation.x = Math.PI/2;
    railR.position.set(-0.9, 2.25, -0.4);
    rackGroup.add(railL, railR);
    
    // Crossbars
    for(let i=0; i<6; i++) {
        const cross = createCylinder(0.02, 1.8, 8, metalMat);
        cross.rotation.z = Math.PI/2;
        cross.position.set(0, 2.25, 0.8 - i*0.5);
        rackGroup.add(cross);
    }

    // --- Traction Boards ---
    const boardsGroup = makePart("Traction Boards", new THREE.Vector3(0, 2.5, 0), "3 Bright Orange recovery traction boards.");
    for(let i=0; i<3; i++) {
        const board = createBox(0.3, 0.05, 1.2, orangeMat);
        board.position.set(-0.4 + i*0.4, 2.3, 0);
        // Add texture/holes simulation
        for(let j=0; j<8; j++) {
            const hole = createBox(0.1, 0.06, 0.05, createMaterial(0x222222, 'plastic'));
            hole.position.set(-0.4 + i*0.4, 2.3, 0.4 - j*0.11);
            boardsGroup.add(hole);
        }
        boardsGroup.add(board);
    }

    // --- Roof Box ---
    const roofBoxGroup = makePart("Equipment Box", new THREE.Vector3(0, 2.2, -1.5), "Weather-proof offroad equipment and tool box.");
    const rBox = createBox(1.5, 0.3, 0.8, plasticMat);
    rBox.position.set(0, 2.35, -1.2);
    roofBoxGroup.add(rBox);

    // --- Side Ladder ---
    const ladderGroup = makePart("Side Ladder", new THREE.Vector3(1.5, 0.5, 0), "Foldable side access ladder attached to C-pillar.");
    const ladderRailL = createBox(0.03, 1.2, 0.03, metalMat);
    ladderRailL.position.set(0.96, 1.5, -1.0);
    const ladderRailR = createBox(0.03, 1.2, 0.03, metalMat);
    ladderRailR.position.set(0.96, 1.5, -0.7);
    ladderGroup.add(ladderRailL, ladderRailR);
    for(let i=0; i<5; i++) {
        const step = createBox(0.02, 0.02, 0.3, plasticMat);
        step.position.set(0.96, 1.0 + i*0.2, -0.85);
        ladderGroup.add(step);
    }

    // --- Wheels & Suspension ---
    const wheelsGroup = makePart("Wheels & Suspension", new THREE.Vector3(0, -1, 0), "All-terrain tires, sports alloys, red calipers, and robust suspension.");
    
    const wheelPositions = [
        [1.05, 0.4, 1.3], [-1.05, 0.4, 1.3],
        [1.05, 0.4, -1.3], [-1.05, 0.4, -1.3]
    ];
    
    wheelPositions.forEach(pos => {
        const wGroup = new THREE.Group();
        wGroup.position.set(pos[0], pos[1], pos[2]);
        
        // Tire
        const tire = createCylinder(0.38, 0.25, 32, rubberMat);
        tire.rotation.z = Math.PI/2;
        wGroup.add(tire);
        
        // Tire Treads
        for(let i=0; i<16; i++) {
            const tread = createBox(0.26, 0.05, 0.1, rubberMat);
            tread.position.set(0, 0.37 * Math.sin(i * Math.PI/8), 0.37 * Math.cos(i * Math.PI/8));
            tread.rotation.x = -i * Math.PI/8;
            wGroup.add(tread);
        }

        // Rim
        const rim = createCylinder(0.22, 0.26, 16, plasticMat); // Black alloy
        rim.rotation.z = Math.PI/2;
        wGroup.add(rim);

        // Spokes
        for(let i=0; i<5; i++) {
            const spoke = createBox(0.27, 0.4, 0.05, plasticMat);
            spoke.rotation.x = i * Math.PI * 2 / 5;
            wGroup.add(spoke);
        }

        // Center Cap
        const centerCap = createCylinder(0.05, 0.28, 16, metalMat);
        centerCap.rotation.z = Math.PI/2;
        wGroup.add(centerCap);

        // Brake Disc
        const disc = createCylinder(0.15, 0.2, 32, metalMat);
        disc.rotation.z = Math.PI/2;
        wGroup.add(disc);

        // Caliper
        const caliper = createBox(0.22, 0.1, 0.1, createMaterial(0xcc0000, 'paint'));
        caliper.position.set(Math.sign(pos[0])*0.1, 0, 0.1);
        wGroup.add(caliper);
        
        wheelsGroup.add(wGroup);
    });

    // Suspension and Chassis underbody
    const chassis = createBox(1.2, 0.1, 3.8, plasticMat);
    chassis.position.set(0, 0.35, 0);
    wheelsGroup.add(chassis);

    // Differentials
    const diffF = createBox(0.4, 0.3, 0.4, metalMat);
    diffF.position.set(0, 0.3, 1.3);
    wheelsGroup.add(diffF);
    
    const diffR = createBox(0.4, 0.3, 0.4, metalMat);
    diffR.position.set(0, 0.3, -1.3);
    wheelsGroup.add(diffR);

    // Save original positions
    carGroup.traverse((child) => {
        if (explodableParts.includes(child as THREE.Group)) {
            child.userData.originalPos = child.position.clone();
        }
    });

    return { carGroup, explodableParts };
}

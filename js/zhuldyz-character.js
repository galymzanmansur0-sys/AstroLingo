// 3D Zhuldyz Character Mesh Generator
export function createZhuldyzMesh() {
    const group = new THREE.Group();

    // Materials
    const whiteMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.3,
        metalness: 0.2
    });
    const goldMat = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        roughness: 0.2,
        metalness: 0.8
    });
    const glassMat = new THREE.MeshStandardMaterial({
        color: 0x88ccff,
        roughness: 0.1,
        metalness: 0.9,
        transparent: true,
        opacity: 0.6
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x333333 });

    // Head (Helmet)
    const headGeo = new THREE.SphereGeometry(1, 32, 32);
    const head = new THREE.Mesh(headGeo, whiteMat);
    group.add(head);

    // Visor
    const visorGeo = new THREE.SphereGeometry(0.8, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.35);
    const visor = new THREE.Mesh(visorGeo, glassMat);
    visor.rotation.x = -Math.PI / 2;
    visor.position.z = 0.35;
    visor.position.y = 0.1;
    head.add(visor);

    // Antenna
    const antStemGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.5);
    const antStem = new THREE.Mesh(antStemGeo, whiteMat);
    antStem.position.y = 1;
    head.add(antStem);

    const antBulbGeo = new THREE.SphereGeometry(0.15);
    const antBulb = new THREE.Mesh(antBulbGeo, goldMat);
    antBulb.position.y = 1.25;
    head.add(antBulb);

    // Body
    const bodyGeo = new THREE.CylinderGeometry(0.8, 0.6, 1.2, 16);
    const body = new THREE.Mesh(bodyGeo, whiteMat);
    body.position.y = -1.2;
    group.add(body);

    // Backpack
    const packGeo = new THREE.BoxGeometry(1, 1.4, 0.5);
    const pack = new THREE.Mesh(packGeo, whiteMat);
    pack.position.set(0, -1.2, -0.6);
    group.add(pack);

    // Arms
    const armGeo = new THREE.CapsuleGeometry(0.2, 0.6, 4, 8);

    // Left Arm
    const leftArm = new THREE.Mesh(armGeo, whiteMat);
    leftArm.position.set(0.9, -0.8, 0);
    leftArm.rotation.z = -Math.PI / 3;
    group.add(leftArm);
    group.userData.leftArm = leftArm; // Reference for animation

    // Right Arm (Waving)
    const rightArm = new THREE.Mesh(armGeo, whiteMat);
    rightArm.position.set(-0.9, -0.8, 0);
    rightArm.rotation.z = Math.PI / 3;
    group.add(rightArm);
    group.userData.rightArm = rightArm; // Reference for animation

    // Legs
    const legGeo = new THREE.CapsuleGeometry(0.25, 0.8, 4, 8);

    const leftLeg = new THREE.Mesh(legGeo, whiteMat);
    leftLeg.position.set(0.4, -2.2, 0);
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, whiteMat);
    rightLeg.position.set(-0.4, -2.2, 0);
    group.add(rightLeg);

    // Initial position adjust
    group.position.y = 0;

    // Animation method
    group.userData.animate = (time) => {
        // Floating effect
        group.position.y = Math.sin(time * 2) * 0.2;
        group.rotation.y = Math.sin(time * 0.5) * 0.1;

        // Waving
        const waveAngle = Math.sin(time * 5) * 0.5 + 2.5; // Oscillate around raised position
        group.userData.rightArm.rotation.z = waveAngle;

        // Antenna wobble
        antBulb.position.x = Math.sin(time * 10) * 0.05;
    };

    return group;
}

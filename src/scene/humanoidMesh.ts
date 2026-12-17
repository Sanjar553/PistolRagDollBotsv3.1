import * as THREE from 'three';
import { VerletRagdoll } from '../physics/verletRagdoll';
import { CS2Team } from '../types';

export interface HumanoidPartMesh {
  mesh: THREE.Object3D;
  startNode: number;
  endNode?: number;
  offsetY?: number;
  type: 'bone' | 'joint' | 'head';
}

export class HumanoidMesh {
  public rootGroup: THREE.Group;
  public ragdoll: VerletRagdoll;
  public hitboxMeshes: THREE.Mesh[] = [];
  public team: CS2Team;

  private partMeshes: HumanoidPartMesh[] = [];
  private materials: {
    skin: THREE.MeshStandardMaterial;
    uniform: THREE.MeshStandardMaterial;
    vest: THREE.MeshStandardMaterial;
    gearDark: THREE.MeshStandardMaterial;
    helmet: THREE.MeshStandardMaterial;
    visor: THREE.MeshPhysicalMaterial;
    boots: THREE.MeshStandardMaterial;
    gloves: THREE.MeshStandardMaterial;
    hitbox: THREE.MeshBasicMaterial;
    fractureMaterial: THREE.MeshStandardMaterial;
  };

  private flashTimers: Map<THREE.Mesh, number> = new Map();

  // Scratch objects for zero-GC orientation
  private static _up = new THREE.Vector3(0, 1, 0);
  private static _dir = new THREE.Vector3();
  private static _quat = new THREE.Quaternion();
  private static _mid = new THREE.Vector3();
  private static _xAxis = new THREE.Vector3();
  private static _yAxis = new THREE.Vector3();
  private static _zAxis = new THREE.Vector3();
  private static _mat4 = new THREE.Matrix4();

  constructor(ragdoll: VerletRagdoll, team: CS2Team = 'T') {
    this.ragdoll = ragdoll;
    this.team = team;
    this.rootGroup = new THREE.Group();
    this.rootGroup.name = `cs2_human_${ragdoll.id}_${team}`;

    this.materials = this.createHumanMaterials();
    this.buildHumanBody();
    this.buildHitboxes();
  }

  private createHumanMaterials() {
    // Authentic human skin tone (warm natural flesh)
    const skin = new THREE.MeshStandardMaterial({
      color: 0xd9a07a,
      roughness: 0.65,
      metalness: 0.05,
    });

    // Terrorist Phoenix / CT SAS Uniform fabric
    const isCT = this.team === 'CT';
    const uniform = new THREE.MeshStandardMaterial({
      color: isCT ? 0x222a35 : 0x7a6345, // CT Navy / T Desert Tan
      roughness: 0.85,
      metalness: 0.08,
    });

    // Kevlar Tactical Combat Vest
    const vest = new THREE.MeshStandardMaterial({
      color: isCT ? 0x181e26 : 0x3d352a, // Dark Kevlar / Olive Rig
      roughness: 0.55,
      metalness: 0.25,
    });

    // Tactical pouches, straps, belts
    const gearDark = new THREE.MeshStandardMaterial({
      color: 0x15171a,
      roughness: 0.7,
      metalness: 0.15,
    });

    // Helmet / Balaclava Headgear
    const helmet = new THREE.MeshStandardMaterial({
      color: isCT ? 0x2b3442 : 0x28231d, // CT PASGT Helmet / T Balaclava
      roughness: isCT ? 0.45 : 0.9,
      metalness: isCT ? 0.35 : 0.05,
    });

    // Tactical Goggles / Visor
    const visor = new THREE.MeshPhysicalMaterial({
      color: isCT ? 0x111c24 : 0x855014, // CT smoke visor / T amber tactical lenses
      roughness: 0.1,
      metalness: 0.8,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });

    // Combat Boots
    const boots = new THREE.MeshStandardMaterial({
      color: 0x141619,
      roughness: 0.75,
      metalness: 0.2,
    });

    // Combat Gloves
    const gloves = new THREE.MeshStandardMaterial({
      color: 0x23272d,
      roughness: 0.8,
      metalness: 0.1,
    });

    // Hitbox wireframe debug
    const hitbox = new THREE.MeshBasicMaterial({
      color: 0x00ff88,
      wireframe: true,
      visible: false,
    });

    // Fractured bone / severe bleeding material
    const fractureMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b0000, // deep bloody bone red
      roughness: 0.2,
      metalness: 0.15,
      emissive: 0x3d0000,
      emissiveIntensity: 0.4,
    });

    return {
      skin,
      uniform,
      vest,
      gearDark,
      helmet,
      visor,
      boots,
      gloves,
      hitbox,
      fractureMaterial,
    };
  }

  private buildHumanBody() {
    // 1. Detailed Human Head (Face, Balaclava / Tactical Helmet, Goggles, Ears/Chin)
    const headGroup = new THREE.Group();

    // Human Head base
    const headBaseGeo = new THREE.SphereGeometry(0.13, 16, 14);
    const headMesh = new THREE.Mesh(headBaseGeo, this.materials.helmet);
    headMesh.castShadow = true;
    headGroup.add(headMesh);

    // Human Face cutout (Skin showing around eyes/nose or under balaclava)
    const faceGeo = new THREE.BoxGeometry(0.11, 0.09, 0.08);
    const faceMesh = new THREE.Mesh(faceGeo, this.materials.skin);
    faceMesh.position.set(0, 0.01, 0.07);
    headGroup.add(faceMesh);

    // Tactical ballistic goggles / eye protection
    const gogglesGeo = new THREE.BoxGeometry(0.14, 0.045, 0.05);
    const gogglesMesh = new THREE.Mesh(gogglesGeo, this.materials.visor);
    gogglesMesh.position.set(0, 0.02, 0.11);
    headGroup.add(gogglesMesh);

    // Goggles elastic strap
    const strapGeo = new THREE.CylinderGeometry(0.135, 0.135, 0.03, 16, 1, true);
    const strapMesh = new THREE.Mesh(strapGeo, this.materials.gearDark);
    strapMesh.position.set(0, 0.02, 0);
    headGroup.add(strapMesh);

    if (this.team === 'CT') {
      // CT Tactical Helmet Rim & NVG mount
      const rimGeo = new THREE.TorusGeometry(0.135, 0.018, 8, 24);
      const rimMesh = new THREE.Mesh(rimGeo, this.materials.helmet);
      rimMesh.rotation.x = Math.PI / 2;
      rimMesh.position.set(0, 0.03, 0);
      headGroup.add(rimMesh);

      const nvgGeo = new THREE.BoxGeometry(0.04, 0.05, 0.03);
      const nvgMesh = new THREE.Mesh(nvgGeo, this.materials.gearDark);
      nvgMesh.position.set(0, 0.09, 0.12);
      headGroup.add(nvgMesh);
    }

    this.rootGroup.add(headGroup);
    this.partMeshes.push({
      mesh: headGroup,
      startNode: VerletRagdoll.HEAD,
      type: 'head',
    });

    // 2. Neck
    const neckMesh = this.createSegmentMesh(0.065, 0.065, this.materials.skin);
    this.rootGroup.add(neckMesh);
    this.partMeshes.push({
      mesh: neckMesh,
      startNode: VerletRagdoll.NECK,
      endNode: VerletRagdoll.HEAD,
      type: 'bone',
    });

    // 3. Torso (Human Chest with Tactical Body Armor & Pouches) - unit height [0..1] from STOMACH to NECK
    const chestGroup = new THREE.Group();

    // Human inner shirt/uniform
    const chestBodyGeo = new THREE.BoxGeometry(0.34, 0.92, 0.22);
    chestBodyGeo.translate(0, 0.46, 0);
    const chestBodyMesh = new THREE.Mesh(chestBodyGeo, this.materials.uniform);
    chestBodyMesh.castShadow = true;
    chestGroup.add(chestBodyMesh);

    // Kevlar plate carrier vest
    const vestPlateGeo = new THREE.BoxGeometry(0.36, 0.78, 0.24);
    vestPlateGeo.translate(0, 0.50, 0);
    const vestPlateMesh = new THREE.Mesh(vestPlateGeo, this.materials.vest);
    vestPlateMesh.castShadow = true;
    chestGroup.add(vestPlateMesh);

    // Tactical magazine pouches (3 rifle mags across chest)
    const magPouchGeo = new THREE.BoxGeometry(0.07, 0.28, 0.06);
    for (const offset of [-0.09, 0, 0.09]) {
      const pouch = new THREE.Mesh(magPouchGeo, this.materials.gearDark);
      pouch.position.set(offset, 0.36, 0.13);
      chestGroup.add(pouch);
    }

    // Radio / Communication unit on left chest shoulder
    const radioGeo = new THREE.BoxGeometry(0.05, 0.22, 0.04);
    const radioMesh = new THREE.Mesh(radioGeo, this.materials.gearDark);
    radioMesh.position.set(-0.13, 0.72, 0.12);
    chestGroup.add(radioMesh);

    this.rootGroup.add(chestGroup);
    this.partMeshes.push({
      mesh: chestGroup,
      startNode: VerletRagdoll.STOMACH,
      endNode: VerletRagdoll.NECK,
      type: 'bone',
    });

    // 4. Lower Abdomen / Spine
    const spineMesh = this.createSegmentMesh(0.14, 0.12, this.materials.uniform);
    this.rootGroup.add(spineMesh);
    this.partMeshes.push({
      mesh: spineMesh,
      startNode: VerletRagdoll.PELVIS,
      endNode: VerletRagdoll.STOMACH,
      type: 'bone',
    });

    // 5. Pelvis & Tactical Duty Belt with holster
    const pelvisGroup = new THREE.Group();
    const pelvisBodyMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.18, 0.22),
      this.materials.uniform
    );
    pelvisGroup.add(pelvisBodyMesh);

    // Duty belt
    const beltMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.06, 0.24),
      this.materials.gearDark
    );
    beltMesh.position.set(0, 0.04, 0);
    pelvisGroup.add(beltMesh);

    // Side pistol holster on right hip
    const holsterMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.14, 0.06),
      this.materials.gearDark
    );
    holsterMesh.position.set(0.18, -0.02, 0.02);
    pelvisGroup.add(holsterMesh);

    this.rootGroup.add(pelvisGroup);
    this.partMeshes.push({
      mesh: pelvisGroup,
      startNode: VerletRagdoll.PELVIS,
      type: 'joint',
    });

    // 6. Shoulders / Collarbones
    const leftCollar = this.createSegmentMesh(0.06, 0.06, this.materials.uniform);
    this.rootGroup.add(leftCollar);
    this.partMeshes.push({
      mesh: leftCollar,
      startNode: VerletRagdoll.CHEST,
      endNode: VerletRagdoll.L_SHOULDER,
      type: 'bone',
    });

    const rightCollar = this.createSegmentMesh(0.06, 0.06, this.materials.uniform);
    this.rootGroup.add(rightCollar);
    this.partMeshes.push({
      mesh: rightCollar,
      startNode: VerletRagdoll.CHEST,
      endNode: VerletRagdoll.R_SHOULDER,
      type: 'bone',
    });

    // 7. Arms: Upper Arms (Sleeves)
    const leftUpperArm = this.createSegmentMesh(0.065, 0.06, this.materials.uniform);
    this.rootGroup.add(leftUpperArm);
    this.partMeshes.push({
      mesh: leftUpperArm,
      startNode: VerletRagdoll.L_SHOULDER,
      endNode: VerletRagdoll.L_ELBOW,
      type: 'bone',
    });

    const rightUpperArm = this.createSegmentMesh(0.065, 0.06, this.materials.uniform);
    this.rootGroup.add(rightUpperArm);
    this.partMeshes.push({
      mesh: rightUpperArm,
      startNode: VerletRagdoll.R_SHOULDER,
      endNode: VerletRagdoll.R_ELBOW,
      type: 'bone',
    });

    // Elbow pads
    for (const node of [VerletRagdoll.L_ELBOW, VerletRagdoll.R_ELBOW]) {
      const elbowMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 8, 8),
        this.materials.gearDark
      );
      this.rootGroup.add(elbowMesh);
      this.partMeshes.push({
        mesh: elbowMesh,
        startNode: node,
        type: 'joint',
      });
    }

    // 8. Forearms (Forearm uniform & skin)
    const leftForearm = this.createSegmentMesh(0.055, 0.05, this.materials.uniform);
    this.rootGroup.add(leftForearm);
    this.partMeshes.push({
      mesh: leftForearm,
      startNode: VerletRagdoll.L_ELBOW,
      endNode: VerletRagdoll.L_HAND,
      type: 'bone',
    });

    const rightForearm = this.createSegmentMesh(0.055, 0.05, this.materials.uniform);
    this.rootGroup.add(rightForearm);
    this.partMeshes.push({
      mesh: rightForearm,
      startNode: VerletRagdoll.R_ELBOW,
      endNode: VerletRagdoll.R_HAND,
      type: 'bone',
    });

    // 9. Combat Gloved Hands
    for (const node of [VerletRagdoll.L_HAND, VerletRagdoll.R_HAND]) {
      const handMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.1, 0.05),
        this.materials.gloves
      );
      this.rootGroup.add(handMesh);
      this.partMeshes.push({
        mesh: handMesh,
        startNode: node,
        type: 'joint',
      });
    }

    // 10. Legs: Thighs (Cargo Pants)
    const leftThigh = this.createSegmentMesh(0.095, 0.085, this.materials.uniform);
    this.rootGroup.add(leftThigh);
    this.partMeshes.push({
      mesh: leftThigh,
      startNode: VerletRagdoll.L_HIP,
      endNode: VerletRagdoll.L_KNEE,
      type: 'bone',
    });

    const rightThigh = this.createSegmentMesh(0.095, 0.085, this.materials.uniform);
    this.rootGroup.add(rightThigh);
    this.partMeshes.push({
      mesh: rightThigh,
      startNode: VerletRagdoll.R_HIP,
      endNode: VerletRagdoll.R_KNEE,
      type: 'bone',
    });

    // Knee tactical caps (reacts visually if broken)
    const leftKneeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      this.materials.gearDark
    );
    this.rootGroup.add(leftKneeMesh);
    this.partMeshes.push({
      mesh: leftKneeMesh,
      startNode: VerletRagdoll.L_KNEE,
      type: 'joint',
    });

    const rightKneeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      this.materials.gearDark
    );
    this.rootGroup.add(rightKneeMesh);
    this.partMeshes.push({
      mesh: rightKneeMesh,
      startNode: VerletRagdoll.R_KNEE,
      type: 'joint',
    });

    // 11. Shins (Pants tucked into boots)
    const leftShin = this.createSegmentMesh(0.08, 0.07, this.materials.uniform);
    this.rootGroup.add(leftShin);
    this.partMeshes.push({
      mesh: leftShin,
      startNode: VerletRagdoll.L_KNEE,
      endNode: VerletRagdoll.L_FOOT,
      type: 'bone',
    });

    const rightShin = this.createSegmentMesh(0.08, 0.07, this.materials.uniform);
    this.rootGroup.add(rightShin);
    this.partMeshes.push({
      mesh: rightShin,
      startNode: VerletRagdoll.R_KNEE,
      endNode: VerletRagdoll.R_FOOT,
      type: 'bone',
    });

    // 12. Combat Boots (Feet)
    for (const node of [VerletRagdoll.L_FOOT, VerletRagdoll.R_FOOT]) {
      const bootGroup = new THREE.Group();
      const soleMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.08, 0.22),
        this.materials.boots
      );
      soleMesh.position.set(0, -0.02, 0.04);
      bootGroup.add(soleMesh);

      this.rootGroup.add(bootGroup);
      this.partMeshes.push({
        mesh: bootGroup,
        startNode: node,
        type: 'joint',
      });
    }
  }

  private createSegmentMesh(radiusTop: number, radiusBottom: number, mat: THREE.Material) {
    const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, 1.0, 10);
    geo.translate(0, 0.5, 0); // pivot at base
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  private buildHitboxes() {
    // Precise CS2 hitboxes for headshot, chest, pelvis, and limbs
    const createBox = (
      nodeIndex: number,
      size: THREE.Vector3,
      zone: string,
      secNodeIndex?: number
    ) => {
      const geo = new THREE.BoxGeometry(size.x, size.y, size.z);
      const mesh = new THREE.Mesh(geo, this.materials.hitbox);
      mesh.userData = {
        ragdollId: this.ragdoll.id,
        nodeIndex,
        secNodeIndex,
        zone,
        isHeadshot: zone === 'head',
      };
      this.rootGroup.add(mesh);
      this.hitboxMeshes.push(mesh);
    };

    // Head hitbox (crucial for 1-tap AK/AWP/Deagle headshots)
    createBox(VerletRagdoll.HEAD, new THREE.Vector3(0.24, 0.24, 0.24), 'head');

    // Neck
    createBox(
      VerletRagdoll.NECK,
      new THREE.Vector3(0.18, 1, 0.18),
      'neck',
      VerletRagdoll.HEAD
    );

    // Chest / Torso
    createBox(
      VerletRagdoll.CHEST,
      new THREE.Vector3(0.42, 1, 0.28),
      'chest',
      VerletRagdoll.NECK
    );

    // Spine / Abdomen
    createBox(
      VerletRagdoll.PELVIS,
      new THREE.Vector3(0.38, 1, 0.26),
      'spine',
      VerletRagdoll.CHEST
    );

    // Pelvis
    createBox(VerletRagdoll.PELVIS, new THREE.Vector3(0.36, 0.22, 0.24), 'pelvis');

    // Arms
    createBox(
      VerletRagdoll.L_SHOULDER,
      new THREE.Vector3(0.16, 1, 0.16),
      'left_arm',
      VerletRagdoll.L_ELBOW
    );
    createBox(
      VerletRagdoll.R_SHOULDER,
      new THREE.Vector3(0.16, 1, 0.16),
      'right_arm',
      VerletRagdoll.R_ELBOW
    );
    createBox(
      VerletRagdoll.L_ELBOW,
      new THREE.Vector3(0.14, 1, 0.14),
      'left_arm',
      VerletRagdoll.L_HAND
    );
    createBox(
      VerletRagdoll.R_ELBOW,
      new THREE.Vector3(0.14, 1, 0.14),
      'right_arm',
      VerletRagdoll.R_HAND
    );

    // Legs
    createBox(
      VerletRagdoll.L_HIP,
      new THREE.Vector3(0.2, 1, 0.2),
      'left_leg',
      VerletRagdoll.L_KNEE
    );
    createBox(
      VerletRagdoll.R_HIP,
      new THREE.Vector3(0.2, 1, 0.2),
      'right_leg',
      VerletRagdoll.R_KNEE
    );
    createBox(
      VerletRagdoll.L_KNEE,
      new THREE.Vector3(0.18, 1, 0.18),
      'left_leg',
      VerletRagdoll.L_FOOT
    );
    createBox(
      VerletRagdoll.R_KNEE,
      new THREE.Vector3(0.18, 1, 0.18),
      'right_leg',
      VerletRagdoll.R_FOOT
    );
  }

  public update(delta: number) {
    const nodes = this.ragdoll.nodes;
    const s = this.ragdoll.scale;

    // Compute soldier torso right-vector from shoulders for proper facing orientation
    const lShoulder = nodes[VerletRagdoll.L_SHOULDER].pos;
    const rShoulder = nodes[VerletRagdoll.R_SHOULDER].pos;
    const lHip = nodes[VerletRagdoll.L_HIP].pos;
    const rHip = nodes[VerletRagdoll.R_HIP].pos;

    const orientWithRightAxis = (
      mesh: THREE.Object3D,
      upVec: THREE.Vector3,
      rightHintVec: THREE.Vector3
    ) => {
      HumanoidMesh._yAxis.copy(upVec).normalize();
      HumanoidMesh._xAxis.copy(rightHintVec).normalize();
      HumanoidMesh._zAxis.crossVectors(HumanoidMesh._xAxis, HumanoidMesh._yAxis);
      if (HumanoidMesh._zAxis.lengthSq() > 0.0001) {
        HumanoidMesh._zAxis.normalize();
        HumanoidMesh._xAxis.crossVectors(HumanoidMesh._yAxis, HumanoidMesh._zAxis).normalize();
        HumanoidMesh._mat4.makeBasis(HumanoidMesh._xAxis, HumanoidMesh._yAxis, HumanoidMesh._zAxis);
        mesh.quaternion.setFromRotationMatrix(HumanoidMesh._mat4);
      } else {
        HumanoidMesh._quat.setFromUnitVectors(HumanoidMesh._up, HumanoidMesh._yAxis);
        mesh.quaternion.copy(HumanoidMesh._quat);
      }
    };

    // Update body parts matching Verlet positions
    for (const part of this.partMeshes) {
      if (part.type === 'head') {
        const headNode = nodes[part.startNode];
        const neckNode = nodes[VerletRagdoll.NECK];
        part.mesh.position.copy(headNode.pos);
        part.mesh.scale.set(s, s, s);

        HumanoidMesh._dir.subVectors(headNode.pos, neckNode.pos);
        const rightHint = HumanoidMesh._mid.subVectors(rShoulder, lShoulder);
        if (HumanoidMesh._dir.lengthSq() > 0.0001) {
          orientWithRightAxis(part.mesh, HumanoidMesh._dir, rightHint);
        }
      } else if (part.type === 'joint') {
        part.mesh.position.copy(nodes[part.startNode].pos);

        if (part.startNode === VerletRagdoll.PELVIS) {
          HumanoidMesh._dir.subVectors(nodes[VerletRagdoll.STOMACH].pos, nodes[VerletRagdoll.PELVIS].pos);
          const hipRight = HumanoidMesh._mid.subVectors(rHip, lHip);
          if (HumanoidMesh._dir.lengthSq() > 0.0001) {
            orientWithRightAxis(part.mesh, HumanoidMesh._dir, hipRight);
          }
        }

        // Check if knee is fractured
        const isBrokenKnee =
          (part.startNode === VerletRagdoll.L_KNEE && this.ragdoll.leftLegBroken) ||
          (part.startNode === VerletRagdoll.R_KNEE && this.ragdoll.rightLegBroken);

        if (isBrokenKnee) {
          (part.mesh as THREE.Mesh).material = this.materials.fractureMaterial;
          part.mesh.scale.set(1.5 * s, 1.5 * s, 1.5 * s);
        } else {
          part.mesh.scale.set(s, s, s);
        }
      } else if (part.type === 'bone' && part.endNode !== undefined) {
        const start = nodes[part.startNode].pos;
        const end = nodes[part.endNode].pos;

        part.mesh.position.copy(start);

        HumanoidMesh._dir.subVectors(end, start);
        const dist = HumanoidMesh._dir.length();
        if (dist > 0.0001) {
          if (part.startNode === VerletRagdoll.STOMACH && part.endNode === VerletRagdoll.NECK) {
            const rightHint = HumanoidMesh._mid.subVectors(rShoulder, lShoulder);
            orientWithRightAxis(part.mesh, HumanoidMesh._dir, rightHint);
          } else {
            HumanoidMesh._dir.normalize();
            HumanoidMesh._quat.setFromUnitVectors(HumanoidMesh._up, HumanoidMesh._dir);
            part.mesh.quaternion.copy(HumanoidMesh._quat);
          }
          part.mesh.scale.set(s, dist, s);
        }
      }
    }

    // Update hitboxes
    for (const hMesh of this.hitboxMeshes) {
      const data = hMesh.userData;
      if (data.secNodeIndex !== undefined) {
        const start = nodes[data.nodeIndex].pos;
        const end = nodes[data.secNodeIndex].pos;

        HumanoidMesh._mid.addVectors(start, end).multiplyScalar(0.5);
        hMesh.position.copy(HumanoidMesh._mid);

        HumanoidMesh._dir.subVectors(end, start);
        const dist = HumanoidMesh._dir.length();
        if (dist > 0.001) {
          HumanoidMesh._dir.normalize();
          HumanoidMesh._quat.setFromUnitVectors(HumanoidMesh._up, HumanoidMesh._dir);
          hMesh.quaternion.copy(HumanoidMesh._quat);
          hMesh.scale.set(s, dist, s);
        }
      } else {
        hMesh.position.copy(nodes[data.nodeIndex].pos);
        hMesh.scale.set(s, s, s);
      }
    }

    // Flash timers
    for (const [mesh, timeLeft] of this.flashTimers.entries()) {
      const nextTime = timeLeft - delta;
      if (nextTime <= 0) {
        this.flashTimers.delete(mesh);
      } else {
        this.flashTimers.set(mesh, nextTime);
      }
    }
  }

  public setWireframeHitboxes(visible: boolean) {
    this.materials.hitbox.visible = visible;
  }

  public dispose() {
    Object.values(this.materials).forEach((m) => m.dispose());
  }
}

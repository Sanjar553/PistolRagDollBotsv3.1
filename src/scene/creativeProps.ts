import * as THREE from 'three';
import { VerletRagdoll, ObstacleBox } from '../physics/verletRagdoll';
import { ParticleSystem } from './particles';
import { soundEngine } from '../audio/soundEngine';

export interface BaseProp {
  id: string;
  type: 'barrel' | 'crate' | 'bounce_pad' | 'target';
  mesh: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  rotVel: THREE.Vector3;
  isGrounded: boolean;
  isDragged: boolean;
  health: number;
  isDestroyed: boolean;
  hitboxes: THREE.Mesh[];
  bounceCooldown?: number;
}

export class CreativePropManager {
  public group: THREE.Group;
  public props: BaseProp[] = [];

  constructor() {
    this.group = new THREE.Group();
  }

  // Create an Explosive Barrel
  public spawnBarrel(pos: THREE.Vector3): BaseProp {
    const group = new THREE.Group();
    group.position.copy(pos);

    // Red industrial barrel body
    const bodyGeo = new THREE.CylinderGeometry(0.42, 0.42, 1.15, 24);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xc92a2a,
      roughness: 0.35,
      metalness: 0.6,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true;
    body.receiveShadow = true;
    body.position.y = 0.58;
    group.add(body);

    // Dark steel reinforcement rings
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x1f242d,
      roughness: 0.5,
      metalness: 0.8,
    });
    for (const yOffset of [0.3, 0.85]) {
      const ringGeo = new THREE.TorusGeometry(0.43, 0.025, 8, 24);
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = yOffset;
      group.add(ring);
    }

    // Yellow Danger / Hazard stripe sticker
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 0, 256, 128);

    // Black diagonal hazard stripes
    ctx.fillStyle = '#0f172a';
    for (let i = -128; i < 384; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 40, 128);
      ctx.lineTo(i + 64, 128);
      ctx.lineTo(i + 24, 0);
      ctx.fill();
    }

    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚠ EXPLOSIVE ⚠', 128, 64);

    const stripeTex = new THREE.CanvasTexture(canvas);
    stripeTex.colorSpace = THREE.SRGBColorSpace;
    const decalGeo = new THREE.CylinderGeometry(0.425, 0.425, 0.45, 24, 1, true);
    const decalMat = new THREE.MeshStandardMaterial({
      map: stripeTex,
      roughness: 0.4,
    });
    const decal = new THREE.Mesh(decalGeo, decalMat);
    decal.position.y = 0.58;
    group.add(decal);

    // Hitbox for raycasting & physics interactions
    const hitboxGeo = new THREE.CylinderGeometry(0.46, 0.46, 1.2, 12);
    const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitbox = new THREE.Mesh(hitboxGeo, hitboxMat);
    hitbox.position.y = 0.58;
    group.add(hitbox);

    const id = `barrel_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    hitbox.userData = { isProp: true, propId: id, propType: 'barrel' };

    const prop: BaseProp = {
      id,
      type: 'barrel',
      mesh: group,
      pos: pos.clone(),
      vel: new THREE.Vector3(0, 0, 0),
      rot: new THREE.Euler(0, Math.random() * Math.PI * 2, 0),
      rotVel: new THREE.Vector3(0, 0, 0),
      isGrounded: true,
      isDragged: false,
      health: 30, // 1 bullet explodes
      isDestroyed: false,
      hitboxes: [hitbox],
    };

    this.group.add(group);
    this.props.push(prop);
    soundEngine.playPropSpawn();
    return prop;
  }

  // Create a Physics Crate
  public spawnCrate(pos: THREE.Vector3, size: number = 1.1): BaseProp {
    const group = new THREE.Group();
    group.position.copy(pos);

    // Procedural crate texture with planks and cross bracing
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#85512b';
    ctx.fillRect(0, 0, 256, 256);

    // Wooden planks
    ctx.fillStyle = '#6e4020';
    for (let y = 0; y < 256; y += 42) {
      ctx.fillRect(0, y, 256, 3);
    }

    // Border and metal corners
    ctx.strokeStyle = '#3e2c1d';
    ctx.lineWidth = 14;
    ctx.strokeRect(0, 0, 256, 256);

    // Diagonal brace
    ctx.beginPath();
    ctx.moveTo(14, 14);
    ctx.lineTo(242, 242);
    ctx.stroke();

    const crateTex = new THREE.CanvasTexture(canvas);
    crateTex.colorSpace = THREE.SRGBColorSpace;

    const crateGeo = new THREE.BoxGeometry(size, size, size);
    const crateMat = new THREE.MeshStandardMaterial({
      map: crateTex,
      roughness: 0.8,
      metalness: 0.1,
    });
    const crateMesh = new THREE.Mesh(crateGeo, crateMat);
    crateMesh.castShadow = true;
    crateMesh.receiveShadow = true;
    crateMesh.position.y = size / 2;
    group.add(crateMesh);

    const id = `crate_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    crateMesh.userData = { isProp: true, propId: id, propType: 'crate' };

    const prop: BaseProp = {
      id,
      type: 'crate',
      mesh: group,
      pos: pos.clone(),
      vel: new THREE.Vector3(0, 0, 0),
      rot: new THREE.Euler(0, (Math.random() - 0.5) * 0.4, 0),
      rotVel: new THREE.Vector3(0, 0, 0),
      isGrounded: true,
      isDragged: false,
      health: 200,
      isDestroyed: false,
      hitboxes: [crateMesh],
    };

    this.group.add(group);
    this.props.push(prop);
    soundEngine.playPropSpawn();
    return prop;
  }

  // Create a High-Tech Bounce Pad (Trampoline)
  public spawnBouncePad(pos: THREE.Vector3): BaseProp {
    const group = new THREE.Group();
    group.position.copy(pos);

    // Base octagon plate
    const baseGeo = new THREE.CylinderGeometry(1.4, 1.5, 0.14, 16);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.6,
      metalness: 0.7,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = 0.07;
    baseMesh.receiveShadow = true;
    group.add(baseMesh);

    // Glowing Neon Yellow/Cyan launch ring
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(128, 128, 100, 0, Math.PI * 2);
    ctx.stroke();

    // Chevrons pointing up
    ctx.fillStyle = '#f59e0b';
    for (let c = 0; c < 3; c++) {
      const y = 80 + c * 35;
      ctx.beginPath();
      ctx.moveTo(128, y - 18);
      ctx.lineTo(168, y + 14);
      ctx.lineTo(152, y + 20);
      ctx.lineTo(128, y - 2);
      ctx.lineTo(104, y + 20);
      ctx.lineTo(88, y + 14);
      ctx.fill();
    }

    const padTex = new THREE.CanvasTexture(canvas);
    padTex.colorSpace = THREE.SRGBColorSpace;
    const topPadGeo = new THREE.CylinderGeometry(1.25, 1.25, 0.04, 16);
    const topPadMat = new THREE.MeshStandardMaterial({
      map: padTex,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });
    const topPad = new THREE.Mesh(topPadGeo, topPadMat);
    topPad.position.y = 0.15;
    group.add(topPad);

    const id = `bounce_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    baseMesh.userData = { isProp: true, propId: id, propType: 'bounce_pad' };
    topPad.userData = { isProp: true, propId: id, propType: 'bounce_pad' };

    const prop: BaseProp = {
      id,
      type: 'bounce_pad',
      mesh: group,
      pos: pos.clone(),
      vel: new THREE.Vector3(0, 0, 0),
      rot: new THREE.Euler(0, 0, 0),
      rotVel: new THREE.Vector3(0, 0, 0),
      isGrounded: true,
      isDragged: false,
      health: 99999,
      isDestroyed: false,
      hitboxes: [baseMesh, topPad],
      bounceCooldown: 0,
    };

    this.group.add(group);
    this.props.push(prop);
    soundEngine.playPropSpawn();
    return prop;
  }

  // Create a Standing Shooting Target
  public spawnTarget(pos: THREE.Vector3): BaseProp {
    const group = new THREE.Group();
    group.position.copy(pos);

    // Stand base
    const standMat = new THREE.MeshStandardMaterial({ color: 0x222630, metalness: 0.8 });
    const postGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.7, 8);
    const post = new THREE.Mesh(postGeo, standMat);
    post.position.y = 0.85;
    group.add(post);

    const baseGeo = new THREE.CylinderGeometry(0.35, 0.45, 0.1, 12);
    const base = new THREE.Mesh(baseGeo, standMat);
    base.position.y = 0.05;
    group.add(base);

    // Bullseye board
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 256);

    const colors = ['#dc2626', '#ffffff', '#dc2626', '#ffffff', '#dc2626'];
    const radii = [120, 95, 70, 45, 20];
    for (let i = 0; i < radii.length; i++) {
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.arc(128, 128, radii[i], 0, Math.PI * 2);
      ctx.fill();
    }

    const targetTex = new THREE.CanvasTexture(canvas);
    targetTex.colorSpace = THREE.SRGBColorSpace;
    const targetGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.05, 24);
    const targetMat = new THREE.MeshStandardMaterial({
      map: targetTex,
      roughness: 0.5,
    });
    const targetBoard = new THREE.Mesh(targetGeo, targetMat);
    targetBoard.rotation.x = Math.PI / 2;
    targetBoard.position.y = 1.45;
    targetBoard.castShadow = true;
    group.add(targetBoard);

    const id = `target_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    targetBoard.userData = { isProp: true, propId: id, propType: 'target' };

    const prop: BaseProp = {
      id,
      type: 'target',
      mesh: group,
      pos: pos.clone(),
      vel: new THREE.Vector3(0, 0, 0),
      rot: new THREE.Euler(0, 0, 0),
      rotVel: new THREE.Vector3(0, 0, 0),
      isGrounded: true,
      isDragged: false,
      health: 80,
      isDestroyed: false,
      hitboxes: [targetBoard],
    };

    this.group.add(group);
    this.props.push(prop);
    soundEngine.playPropSpawn();
    return prop;
  }

  // Explode a barrel with radial blast shockwave
  public explodeBarrel(
    barrel: BaseProp,
    ragdolls: VerletRagdoll[],
    particles: ParticleSystem,
    sound: typeof soundEngine
  ) {
    if (barrel.isDestroyed) return;
    barrel.isDestroyed = true;

    const blastPos = barrel.pos.clone().add(new THREE.Vector3(0, 0.6, 0));

    // Audio & particles
    sound.playExplosion();
    particles.emitExplosion(blastPos);

    // Blast Shockwave radius on ragdolls
    const blastRadius = 9.5;
    const maxBlastForce = 38.0;

    for (const ragdoll of ragdolls) {
      const chestPos = ragdoll.nodes[VerletRagdoll.CHEST].pos;
      const dist = blastPos.distanceTo(chestPos);

      if (dist < blastRadius) {
        // Switch to ragdoll state
        ragdoll.state = 'ragdoll';

        // Close explosion shatters bones
        if (dist < 3.8) {
          ragdoll.breakLeg('left');
          ragdoll.breakLeg('right');
        }

        const forceFactor = Math.max(0.2, (1 - dist / blastRadius) ** 1.3);
        const impulseMag = maxBlastForce * forceFactor;

        // Radial blast direction with strong vertical launch
        const blastDir = chestPos.clone().sub(blastPos);
        blastDir.y = Math.max(0.6, blastDir.y) + 0.55;
        blastDir.normalize();

        for (const node of ragdoll.nodes) {
          const delta = blastDir.clone().multiplyScalar(impulseMag * 0.038);
          node.prevPos.sub(delta);
        }
      }
    }

    // Chain reaction to other nearby barrels & push crates
    for (const other of this.props) {
      if (other.id === barrel.id || other.isDestroyed) continue;
      const d = blastPos.distanceTo(other.pos);
      if (d < blastRadius) {
        if (other.type === 'barrel') {
          // Chain explosion delayed by tiny tick
          setTimeout(() => {
            this.explodeBarrel(other, ragdolls, particles, sound);
          }, 80 + Math.random() * 80);
        } else {
          // Fling crate or target
          const pushDir = other.pos.clone().sub(blastPos);
          pushDir.y = Math.max(0.5, pushDir.y) + 0.4;
          pushDir.normalize();
          other.vel.addScaledVector(pushDir, (1 - d / blastRadius) * 22);
          other.rotVel.set(
            (Math.random() - 0.5) * 8,
            (Math.random() - 0.5) * 8,
            (Math.random() - 0.5) * 8
          );
        }
      }
    }

    // Remove barrel mesh and spawn charred fragments
    this.group.remove(barrel.mesh);
    const index = this.props.indexOf(barrel);
    if (index >= 0) this.props.splice(index, 1);
  }

  // Update physics for all props
  public update(
    dt: number,
    ragdolls: VerletRagdoll[],
    playerPos: THREE.Vector3,
    particles: ParticleSystem,
    sound: typeof soundEngine,
    gravity: number = -9.8
  ) {
    for (let i = this.props.length - 1; i >= 0; i--) {
      const prop = this.props[i];
      if (prop.isDestroyed) {
        this.group.remove(prop.mesh);
        this.props.splice(i, 1);
        continue;
      }

      // Decrement bounce cooldown
      if (prop.bounceCooldown && prop.bounceCooldown > 0) {
        prop.bounceCooldown -= dt;
      }

      // Check Trampoline (Bounce Pad) interaction
      if (prop.type === 'bounce_pad') {
        const padRadius = 1.35;
        const padPos = prop.pos;

        // Check if player stepped on trampoline
        const playerDist = new THREE.Vector2(playerPos.x - padPos.x, playerPos.z - padPos.z).length();
        if (playerDist < padRadius && playerPos.y < 2.2 && (!prop.bounceCooldown || prop.bounceCooldown <= 0)) {
          prop.bounceCooldown = 0.4;
          sound.playBouncePad();
          // Launch player upward!
          playerPos.y += 0.4;
          // Trigger visual flash
          prop.mesh.position.y = -0.05;
          setTimeout(() => {
            prop.mesh.position.y = 0;
          }, 120);
        }

        // Check if any ragdoll node touched the bounce pad
        for (const ragdoll of ragdolls) {
          for (const node of ragdoll.nodes) {
            const nodeDist = new THREE.Vector2(node.pos.x - padPos.x, node.pos.z - padPos.z).length();
            if (nodeDist < padRadius && node.pos.y < 0.8 && (!prop.bounceCooldown || prop.bounceCooldown <= 0)) {
              prop.bounceCooldown = 0.35;
              sound.playBouncePad();
              ragdoll.state = 'ragdoll';

              // Launch ALL ragdoll nodes upward with massive spring
              for (const n of ragdoll.nodes) {
                const bounceDelta = new THREE.Vector3(
                  (Math.random() - 0.5) * 0.1,
                  0.75 + Math.random() * 0.25, // huge upward fling
                  (Math.random() - 0.5) * 0.1
                );
                n.prevPos.sub(bounceDelta);
              }
              break;
            }
          }
        }
      }

      // If dragged, skip physics integration (position updated directly)
      if (prop.isDragged) continue;

      // Simple physics integration for movable props (barrels & crates)
      if (prop.type === 'barrel' || prop.type === 'crate') {
        // Gravity
        prop.vel.y += gravity * dt;
        prop.vel.x *= 0.98;
        prop.vel.z *= 0.98;

        prop.pos.addScaledVector(prop.vel, dt);

        // Ground collision
        if (prop.pos.y <= 0) {
          prop.pos.y = 0;
          if (Math.abs(prop.vel.y) > 2.0) {
            sound.playBodyThud(Math.min(1.0, Math.abs(prop.vel.y) / 10));
          }
          prop.vel.y = -prop.vel.y * 0.25; // bounce
          prop.vel.x *= 0.85; // ground friction
          prop.vel.z *= 0.85;
          prop.rotVel.multiplyScalar(0.85);
        }

        // Rotation
        prop.rot.x += prop.rotVel.x * dt;
        prop.rot.y += prop.rotVel.y * dt;
        prop.rot.z += prop.rotVel.z * dt;
      }

      // Sync 3D mesh transform
      prop.mesh.position.copy(prop.pos);
      prop.mesh.rotation.copy(prop.rot);
    }
  }

  // Get all hitboxes for raycasting
  public getAllHitboxes(): THREE.Mesh[] {
    const list: THREE.Mesh[] = [];
    for (const prop of this.props) {
      if (!prop.isDestroyed) {
        list.push(...prop.hitboxes);
      }
    }
    return list;
  }

  // Convert props to ObstacleBox for ragdoll collision
  public getObstacleBoxes(): ObstacleBox[] {
    const obs: ObstacleBox[] = [];
    for (const prop of this.props) {
      if (prop.isDestroyed) continue;
      if (prop.type === 'crate') {
        obs.push({
          min: new THREE.Vector3(prop.pos.x - 0.55, 0, prop.pos.z - 0.55),
          max: new THREE.Vector3(prop.pos.x + 0.55, 1.1, prop.pos.z + 0.55),
        });
      } else if (prop.type === 'barrel') {
        obs.push({
          min: new THREE.Vector3(prop.pos.x - 0.42, 0, prop.pos.z - 0.42),
          max: new THREE.Vector3(prop.pos.x + 0.42, 1.15, prop.pos.z + 0.42),
        });
      }
    }
    return obs;
  }

  // Clear all props
  public clearAll() {
    for (const prop of this.props) {
      this.group.remove(prop.mesh);
    }
    this.props = [];
  }
}

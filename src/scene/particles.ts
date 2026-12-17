import * as THREE from 'three';

interface Particle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  color: THREE.Color;
  size: number;
  life: number;
  maxLife: number;
  isBlood?: boolean;
}

interface Casing {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  life: number;
}

interface Tracer {
  line: THREE.Line;
  life: number;
}

interface BloodPool {
  mesh: THREE.Mesh;
  currentScale: number;
  targetScale: number;
  growSpeed: number;
  life: number;
  maxLife: number;
}

export class ParticleSystem {
  public group: THREE.Group;

  private particles: Particle[] = [];
  private pointCloud: THREE.Points;
  private geo: THREE.BufferGeometry;
  private posAttr: THREE.BufferAttribute;
  private colAttr: THREE.BufferAttribute;
  private sizeAttr: THREE.BufferAttribute;

  private casings: Casing[] = [];
  private casingMat: THREE.MeshStandardMaterial;
  private casingGeo: THREE.CylinderGeometry;

  private tracers: Tracer[] = [];

  // Blood Pool Meshes on Floor
  private bloodPools: BloodPool[] = [];
  private bloodPoolMat: THREE.MeshStandardMaterial;
  private bloodPoolGeo: THREE.CircleGeometry;

  private readonly maxParticles = 900;
  private readonly maxBloodPools = 50;

  constructor() {
    this.group = new THREE.Group();

    // 1. Instanced Points for blood droplets, bone shards, and sparks
    this.geo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.maxParticles * 3);
    const colors = new Float32Array(this.maxParticles * 3);
    const sizes = new Float32Array(this.maxParticles);

    this.posAttr = new THREE.BufferAttribute(positions, 3);
    this.colAttr = new THREE.BufferAttribute(colors, 3);
    this.sizeAttr = new THREE.BufferAttribute(sizes, 1);

    this.geo.setAttribute('position', this.posAttr);
    this.geo.setAttribute('color', this.colAttr);
    this.geo.setAttribute('size', this.sizeAttr);

    // Procedural smooth particle sprite texture
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.9)');
    grad.addColorStop(0.7, 'rgba(255,255,255,0.4)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);

    const pTex = new THREE.CanvasTexture(canvas);

    const pMat = new THREE.PointsMaterial({
      size: 0.14,
      map: pTex,
      transparent: true,
      vertexColors: true,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });

    this.pointCloud = new THREE.Points(this.geo, pMat);
    this.group.add(this.pointCloud);

    // 2. Brass Bullet Casings
    this.casingMat = new THREE.MeshStandardMaterial({
      color: 0xdfb15b,
      metalness: 0.9,
      roughness: 0.2,
    });
    this.casingGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.024, 8);

    // 3. Wet Arterial Blood Pools on the Ground
    this.bloodPoolMat = new THREE.MeshStandardMaterial({
      color: 0x5a040d, // deep dark arterial crimson
      roughness: 0.18, // wet reflective sheen
      metalness: 0.12,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    // Organic circular shape
    this.bloodPoolGeo = new THREE.CircleGeometry(0.5, 20);
    this.bloodPoolGeo.rotateX(-Math.PI / 2); // flat on ground XZ plane
  }

  // Spawn visceral blood splatter and impact particles at hit point
  public emitHit(
    point: THREE.Vector3,
    normal: THREE.Vector3,
    isHeadshot: boolean,
    isLegBreak: boolean = false
  ) {
    const count = isLegBreak ? 75 : isHeadshot ? 65 : 35;
    const bloodCrimson = new THREE.Color(0x82030f);
    const bloodDeep = new THREE.Color(0x4a0208);
    const bloodBright = new THREE.Color(0xb5121b);
    const boneColor = new THREE.Color(0xede8d0);
    const sparkColor = new THREE.Color(0xffbf33);

    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;

      const isBoneShard = isLegBreak && Math.random() < 0.25;
      const isSpark = Math.random() < 0.12;

      let col: THREE.Color;
      if (isBoneShard) {
        col = boneColor;
      } else if (isSpark) {
        col = sparkColor;
      } else {
        const r = Math.random();
        col = r < 0.4 ? bloodCrimson : r < 0.8 ? bloodDeep : bloodBright;
      }

      // Arterial blood burstcone around normal + random splatter
      const spread = isLegBreak ? 1.4 : 0.9;
      const speed = (isHeadshot ? 2.8 : 2.0) + Math.random() * (isLegBreak ? 5.0 : 3.5);
      const vx = (normal.x + (Math.random() - 0.5) * spread) * speed;
      const vy = (normal.y + (Math.random() - 0.2) * spread) * speed * 0.8 + 0.4;
      const vz = (normal.z + (Math.random() - 0.5) * spread) * speed;

      this.particles.push({
        pos: point.clone().add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 0.08,
            (Math.random() - 0.5) * 0.08,
            (Math.random() - 0.5) * 0.08
          )
        ),
        vel: new THREE.Vector3(vx, vy, vz),
        color: col.clone(),
        size: isBoneShard ? 0.09 : isSpark ? 0.08 : 0.16 + Math.random() * 0.12,
        life: 0.6 + Math.random() * 0.8,
        maxLife: 1.4,
        isBlood: !isBoneShard && !isSpark,
      });
    }

    // Always spawn or expand blood puddle directly on ground below hit point
    const puddleRadius = isLegBreak ? 0.75 : isHeadshot ? 0.65 : 0.45;
    this.emitBloodPool(point, puddleRadius);
  }

  // Spawn an expanding blood pool on the floor
  public emitBloodPool(point: THREE.Vector3, targetRadius: number = 0.5) {
    // If pool is near an existing pool, grow the existing pool
    const groundX = point.x + (Math.random() - 0.5) * 0.15;
    const groundZ = point.z + (Math.random() - 0.5) * 0.15;

    for (const pool of this.bloodPools) {
      const dx = pool.mesh.position.x - groundX;
      const dz = pool.mesh.position.z - groundZ;
      if (dx * dx + dz * dz < 0.25) {
        // Expand existing pool!
        pool.targetScale = Math.min(2.5, pool.targetScale + 0.25);
        pool.life = pool.maxLife; // refresh life
        return;
      }
    }

    // Limit maximum pools
    if (this.bloodPools.length >= this.maxBloodPools) {
      const old = this.bloodPools.shift();
      if (old) {
        this.group.remove(old.mesh);
      }
    }

    const mesh = new THREE.Mesh(this.bloodPoolGeo, this.bloodPoolMat);
    // Slight randomized Y to avoid Z-fighting between puddles
    const yOffset = 0.003 + (this.bloodPools.length % 8) * 0.001;
    mesh.position.set(groundX, yOffset, groundZ);
    mesh.rotation.y = Math.random() * Math.PI * 2;
    // Initial tiny scale, will expand dynamically
    mesh.scale.set(0.15, 0.15, 0.15);
    this.group.add(mesh);

    this.bloodPools.push({
      mesh,
      currentScale: 0.15,
      targetScale: targetRadius * (0.8 + Math.random() * 0.4),
      growSpeed: 0.8 + Math.random() * 0.5,
      life: 60.0, // stays for 60 seconds
      maxLife: 60.0,
    });
  }

  // Emit a slow blood drip from wounded/ragdoll body
  public emitBloodDrip(origin: THREE.Vector3) {
    if (this.particles.length >= this.maxParticles) return;

    this.particles.push({
      pos: origin.clone(),
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 0.2,
        -0.4 - Math.random() * 0.6,
        (Math.random() - 0.5) * 0.2
      ),
      color: new THREE.Color(0x72030b),
      size: 0.12,
      life: 0.8,
      maxLife: 0.8,
      isBlood: true,
    });
  }

  // Eject brass casing from gun
  public emitCasing(origin: THREE.Vector3, rightDir: THREE.Vector3) {
    if (this.casings.length > 25) {
      const old = this.casings.shift();
      if (old) this.group.remove(old.mesh);
    }

    const mesh = new THREE.Mesh(this.casingGeo, this.casingMat);
    mesh.position.copy(origin);
    mesh.castShadow = true;
    this.group.add(mesh);

    // Eject up and right
    const vel = rightDir.clone().multiplyScalar(1.6 + Math.random() * 0.4);
    vel.y += 1.3 + Math.random() * 0.5;
    vel.z += (Math.random() - 0.5) * 0.3;

    const rotVel = new THREE.Vector3(
      (Math.random() - 0.5) * 35,
      (Math.random() - 0.5) * 35,
      (Math.random() - 0.5) * 35
    );

    this.casings.push({ mesh, vel, rotVel, life: 3.0 });
  }

  // Add high-speed glowing tracer line
  public emitTracer(from: THREE.Vector3, to: THREE.Vector3) {
    const mat = new THREE.LineBasicMaterial({
      color: 0xffd277,
      transparent: true,
      opacity: 0.9,
    });
    const geo = new THREE.BufferGeometry().setFromPoints([from.clone(), to.clone()]);
    const line = new THREE.Line(geo, mat);
    this.group.add(line);
    this.tracers.push({ line, life: 0.08 });
  }

  // Massive explosion fireball, debris and smoke burst
  public emitExplosion(pos: THREE.Vector3) {
    const burstCount = 65;
    for (let i = 0; i < burstCount; i++) {
      if (this.particles.length >= this.maxParticles) break;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const speed = 4.0 + Math.random() * 12.0;

      const vel = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.abs(Math.cos(phi)) * 1.2 + 0.3, // blast biased upwards
        Math.sin(phi) * Math.sin(theta)
      ).multiplyScalar(speed);

      // Flame palette: white-hot -> bright orange -> deep red -> smoke grey
      const rand = Math.random();
      let color: THREE.Color;
      if (rand < 0.25) {
        color = new THREE.Color(0xffffff); // white hot core
      } else if (rand < 0.65) {
        color = new THREE.Color(0xff6b00); // intense orange
      } else if (rand < 0.85) {
        color = new THREE.Color(0xd61e00); // deep fiery red
      } else {
        color = new THREE.Color(0x383838); // soot / dark smoke
      }

      this.particles.push({
        pos: pos.clone().add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 0.4,
            Math.random() * 0.5,
            (Math.random() - 0.5) * 0.4
          )
        ),
        vel,
        color,
        size: 0.22 + Math.random() * 0.28,
        life: 0.8 + Math.random() * 0.7,
        maxLife: 1.5,
        isBlood: false,
      });
    }

    // Add charred blast mark on floor
    this.emitBloodPool(pos, 2.4);
  }

  // Update particles, blood pools and casings every frame
  public update(delta: number) {
    // 1. Update point particles (blood droplets & sparks)
    const positions = this.posAttr.array as Float32Array;
    const colors = this.colAttr.array as Float32Array;
    const sizes = this.sizeAttr.array as Float32Array;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      // Gravity and air drag
      p.vel.y -= 11.5 * delta;
      p.vel.multiplyScalar(0.95);

      p.pos.addScaledVector(p.vel, delta);

      // Floor collision: blood splats on floor and stops moving
      if (p.pos.y < 0.015) {
        p.pos.y = 0.015;
        p.vel.set(0, 0, 0);

        // Chance to create small blood puddle on floor
        if (p.isBlood && Math.random() < 0.15) {
          p.isBlood = false; // only once
          this.emitBloodPool(p.pos, 0.25);
        }
      }
    }

    // Write particle buffer
    for (let i = 0; i < this.maxParticles; i++) {
      if (i < this.particles.length) {
        const p = this.particles[i];
        positions[i * 3] = p.pos.x;
        positions[i * 3 + 1] = p.pos.y;
        positions[i * 3 + 2] = p.pos.z;

        const fade = Math.max(0, p.life / p.maxLife);
        colors[i * 3] = p.color.r * fade;
        colors[i * 3 + 1] = p.color.g * fade;
        colors[i * 3 + 2] = p.color.b * fade;

        sizes[i] = p.size * (0.4 + 0.6 * fade);
      } else {
        positions[i * 3] = 0;
        positions[i * 3 + 1] = -999;
        positions[i * 3 + 2] = 0;
        sizes[i] = 0;
      }
    }

    this.posAttr.needsUpdate = true;
    this.colAttr.needsUpdate = true;
    this.sizeAttr.needsUpdate = true;

    // 2. Update expanding blood pools
    for (let i = this.bloodPools.length - 1; i >= 0; i--) {
      const pool = this.bloodPools[i];
      pool.life -= delta;

      if (pool.life <= 0) {
        this.group.remove(pool.mesh);
        this.bloodPools.splice(i, 1);
        continue;
      }

      // Smoothly expand towards target size
      if (pool.currentScale < pool.targetScale) {
        pool.currentScale = THREE.MathUtils.damp(
          pool.currentScale,
          pool.targetScale,
          pool.growSpeed,
          delta
        );
        pool.mesh.scale.set(pool.currentScale, pool.currentScale, pool.currentScale);
      }
    }

    // 3. Update casings
    for (let i = this.casings.length - 1; i >= 0; i--) {
      const c = this.casings[i];
      c.life -= delta;

      if (c.life <= 0) {
        this.group.remove(c.mesh);
        this.casings.splice(i, 1);
        continue;
      }

      c.vel.y -= 9.8 * delta;
      c.mesh.position.addScaledVector(c.vel, delta);
      c.mesh.rotation.x += c.rotVel.x * delta;
      c.mesh.rotation.y += c.rotVel.y * delta;
      c.mesh.rotation.z += c.rotVel.z * delta;

      // Ground bounce
      if (c.mesh.position.y < 0.015) {
        c.mesh.position.y = 0.015;
        c.vel.y = -c.vel.y * 0.45;
        c.vel.x *= 0.6;
        c.vel.z *= 0.6;
        c.rotVel.multiplyScalar(0.5);
      }
    }

    // 4. Update tracers
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const tr = this.tracers[i];
      tr.life -= delta;
      if (tr.life <= 0) {
        this.group.remove(tr.line);
        tr.line.geometry.dispose();
        (tr.line.material as THREE.Material).dispose();
        this.tracers.splice(i, 1);
      }
    }
  }

  public clear() {
    this.particles = [];
    for (const c of this.casings) {
      this.group.remove(c.mesh);
    }
    this.casings = [];
    for (const tr of this.tracers) {
      this.group.remove(tr.line);
      tr.line.geometry.dispose();
      (tr.line.material as THREE.Material).dispose();
    }
    this.tracers = [];
    for (const p of this.bloodPools) {
      this.group.remove(p.mesh);
    }
    this.bloodPools = [];
  }
}

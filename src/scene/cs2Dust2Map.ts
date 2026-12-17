import * as THREE from 'three';
import { ObstacleBox } from '../physics/verletRagdoll';

export class CS2Dust2Map {
  public group: THREE.Group;
  public obstacles: ObstacleBox[] = [];
  public plantZoneA: THREE.Box3;
  public plantZoneB: THREE.Box3;

  private materials: {
    sandstone: THREE.MeshStandardMaterial;
    sandstoneTrim: THREE.MeshStandardMaterial;
    plasterWall: THREE.MeshStandardMaterial;
    woodCrate: THREE.MeshStandardMaterial;
    metalCrate: THREE.MeshStandardMaterial;
    siteACrate: THREE.MeshStandardMaterial;
    siteBCrate: THREE.MeshStandardMaterial;
    groundSand: THREE.MeshStandardMaterial;
    stoneTile: THREE.MeshStandardMaterial;
    doorWood: THREE.MeshStandardMaterial;
    barrelMat: THREE.MeshStandardMaterial;
  };

  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'CS2_de_dust2';

    this.materials = this.createMaterials();
    this.buildGround();
    this.buildMapArchitecture();
    this.buildBombSiteA();
    this.buildBombSiteB();
    this.buildMidAndCatwalk();
    this.buildPropDetails();

    // Plant zones definition
    this.plantZoneA = new THREE.Box3(
      new THREE.Vector3(8, 0, -28),
      new THREE.Vector3(22, 4, -14)
    );
    this.plantZoneB = new THREE.Box3(
      new THREE.Vector3(-26, 0, -26),
      new THREE.Vector3(-10, 4, -10)
    );
  }

  private createMaterials() {
    // 1. Procedural Sand Texture
    const sandCanvas = document.createElement('canvas');
    sandCanvas.width = 512;
    sandCanvas.height = 512;
    const sctx = sandCanvas.getContext('2d')!;
    sctx.fillStyle = '#d4b382';
    sctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const val = 180 + Math.random() * 40;
      sctx.fillStyle = `rgb(${val + 15}, ${val - 10}, ${val - 45})`;
      sctx.fillRect(x, y, 2, 2);
    }
    const sandTex = new THREE.CanvasTexture(sandCanvas);
    sandTex.wrapS = THREE.RepeatWrapping;
    sandTex.wrapT = THREE.RepeatWrapping;
    sandTex.repeat.set(40, 40);
    sandTex.colorSpace = THREE.SRGBColorSpace;

    // 2. Sandstone Wall Texture with weathered bricks
    const stoneCanvas = document.createElement('canvas');
    stoneCanvas.width = 512;
    stoneCanvas.height = 512;
    const stctx = stoneCanvas.getContext('2d')!;
    stctx.fillStyle = '#cbb084';
    stctx.fillRect(0, 0, 512, 512);
    stctx.strokeStyle = '#8c734b';
    stctx.lineWidth = 4;
    // Brick lines
    for (let y = 0; y < 512; y += 64) {
      stctx.beginPath();
      stctx.moveTo(0, y);
      stctx.lineTo(512, y);
      stctx.stroke();

      const offsetX = (y / 64) % 2 === 0 ? 0 : 64;
      for (let x = offsetX; x < 512; x += 128) {
        stctx.beginPath();
        stctx.moveTo(x, y);
        stctx.lineTo(x, y + 64);
        stctx.stroke();
      }
    }
    const stoneTex = new THREE.CanvasTexture(stoneCanvas);
    stoneTex.wrapS = THREE.RepeatWrapping;
    stoneTex.wrapT = THREE.RepeatWrapping;
    stoneTex.repeat.set(4, 2);
    stoneTex.colorSpace = THREE.SRGBColorSpace;

    // 3. Wooden Crate Texture
    const crateCanvas = document.createElement('canvas');
    crateCanvas.width = 256;
    crateCanvas.height = 256;
    const cctx = crateCanvas.getContext('2d')!;
    cctx.fillStyle = '#8b5a2b';
    cctx.fillRect(0, 0, 256, 256);
    cctx.strokeStyle = '#4a2f13';
    cctx.lineWidth = 14;
    cctx.strokeRect(7, 7, 242, 242);
    cctx.beginPath();
    cctx.moveTo(7, 7);
    cctx.lineTo(249, 249);
    cctx.moveTo(249, 7);
    cctx.lineTo(7, 249);
    cctx.stroke();
    const crateTex = new THREE.CanvasTexture(crateCanvas);
    crateTex.colorSpace = THREE.SRGBColorSpace;

    // 4. Site A Stencil Crate
    const siteACanvas = document.createElement('canvas');
    siteACanvas.width = 256;
    siteACanvas.height = 256;
    const actx = siteACanvas.getContext('2d')!;
    actx.drawImage(crateCanvas, 0, 0);
    actx.fillStyle = 'rgba(239, 68, 68, 0.85)';
    actx.font = 'bold 96px sans-serif';
    actx.textAlign = 'center';
    actx.textBaseline = 'middle';
    actx.fillText('A', 128, 128);
    const siteATex = new THREE.CanvasTexture(siteACanvas);
    siteATex.colorSpace = THREE.SRGBColorSpace;

    // 5. Site B Stencil Crate
    const siteBCanvas = document.createElement('canvas');
    siteBCanvas.width = 256;
    siteBCanvas.height = 256;
    const bctx = siteBCanvas.getContext('2d')!;
    bctx.drawImage(crateCanvas, 0, 0);
    bctx.fillStyle = 'rgba(59, 130, 246, 0.9)';
    bctx.font = 'bold 96px sans-serif';
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    bctx.fillText('B', 128, 128);
    const siteBTex = new THREE.CanvasTexture(siteBCanvas);
    siteBTex.colorSpace = THREE.SRGBColorSpace;

    const sandstone = new THREE.MeshStandardMaterial({
      map: stoneTex,
      roughness: 0.88,
      metalness: 0.05,
    });

    const sandstoneTrim = new THREE.MeshStandardMaterial({
      color: 0x9e8055,
      roughness: 0.92,
      metalness: 0.02,
    });

    const plasterWall = new THREE.MeshStandardMaterial({
      color: 0xdfd3b9,
      roughness: 0.95,
      metalness: 0.02,
    });

    const woodCrate = new THREE.MeshStandardMaterial({
      map: crateTex,
      roughness: 0.75,
      metalness: 0.1,
    });

    const metalCrate = new THREE.MeshStandardMaterial({
      color: 0x3d4b38, // military olive drab
      roughness: 0.45,
      metalness: 0.65,
    });

    const siteACrate = new THREE.MeshStandardMaterial({
      map: siteATex,
      roughness: 0.75,
      metalness: 0.1,
    });

    const siteBCrate = new THREE.MeshStandardMaterial({
      map: siteBTex,
      roughness: 0.75,
      metalness: 0.1,
    });

    const groundSand = new THREE.MeshStandardMaterial({
      map: sandTex,
      roughness: 0.95,
      metalness: 0.02,
    });

    const stoneTile = new THREE.MeshStandardMaterial({
      color: 0xb59e77,
      roughness: 0.8,
      metalness: 0.1,
    });

    const doorWood = new THREE.MeshStandardMaterial({
      color: 0x3a2213,
      roughness: 0.7,
      metalness: 0.2,
    });

    const barrelMat = new THREE.MeshStandardMaterial({
      color: 0x1f344d, // blue industrial drum
      roughness: 0.35,
      metalness: 0.7,
    });

    return {
      sandstone,
      sandstoneTrim,
      plasterWall,
      woodCrate,
      metalCrate,
      siteACrate,
      siteBCrate,
      groundSand,
      stoneTile,
      doorWood,
      barrelMat,
    };
  }

  private buildGround() {
    // Vast ground plane
    const groundGeo = new THREE.PlaneGeometry(300, 300);
    const ground = new THREE.Mesh(groundGeo, this.materials.groundSand);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.group.add(ground);
  }

  private addWall(
    pos: THREE.Vector3,
    size: THREE.Vector3,
    mat: THREE.Material = this.materials.sandstone,
    rotY: number = 0
  ) {
    const geo = new THREE.BoxGeometry(size.x, size.y, size.z);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.position.y += size.y / 2;
    mesh.rotation.y = rotY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.group.add(mesh);

    // Register bounding box for physics collision
    const half = size.clone().multiplyScalar(0.5);
    this.obstacles.push({
      min: new THREE.Vector3(pos.x - half.x, pos.y, pos.z - half.z),
      max: new THREE.Vector3(pos.x + half.x, pos.y + size.y, pos.z + half.z),
    });

    return mesh;
  }

  private addCrate(
    pos: THREE.Vector3,
    size: THREE.Vector3 = new THREE.Vector3(1.6, 1.6, 1.6),
    mat: THREE.Material = this.materials.woodCrate,
    rotY: number = 0
  ) {
    const geo = new THREE.BoxGeometry(size.x, size.y, size.z);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.position.y += size.y / 2;
    mesh.rotation.y = rotY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.group.add(mesh);

    const half = size.clone().multiplyScalar(0.5);
    this.obstacles.push({
      min: new THREE.Vector3(pos.x - half.x, pos.y, pos.z - half.z),
      max: new THREE.Vector3(pos.x + half.x, pos.y + size.y, pos.z + half.z),
    });

    return mesh;
  }

  private buildMapArchitecture() {
    // 1. Map Perimeter Walls (Authentic Dust 2 compound boundaries)
    // North Wall (behind A and B)
    this.addWall(new THREE.Vector3(0, 0, -38), new THREE.Vector3(80, 8, 3));
    // South Wall (T Spawn & long back)
    this.addWall(new THREE.Vector3(0, 0, 38), new THREE.Vector3(80, 8, 3));
    // West Wall (B site & outside B)
    this.addWall(new THREE.Vector3(-38, 0, 0), new THREE.Vector3(3, 8, 80));
    // East Wall (Long A outer perimeter)
    this.addWall(new THREE.Vector3(38, 0, 0), new THREE.Vector3(3, 8, 80));

    // 2. Middle Dividing Structure / Mid Doors archway
    // Mid West wall
    this.addWall(new THREE.Vector3(-8, 0, 0), new THREE.Vector3(2, 6, 28));
    // Mid East wall (Catwalk wall)
    this.addWall(new THREE.Vector3(6, 0, 2), new THREE.Vector3(2, 6, 24));

    // Mid Double Doors (Left & Right open angled doors)
    this.addWall(new THREE.Vector3(-2.8, 0, 5), new THREE.Vector3(2.5, 4.5, 0.4), this.materials.doorWood, 0.3);
    this.addWall(new THREE.Vector3(1.8, 0, 5.5), new THREE.Vector3(2.5, 4.5, 0.4), this.materials.doorWood, -0.4);

    // Archway above mid doors
    this.addWall(new THREE.Vector3(-0.5, 4.5, 5.2), new THREE.Vector3(7.5, 1.8, 1.2), this.materials.sandstoneTrim);
  }

  private buildBombSiteA() {
    // Site A Platform (Elevated area where bomb is planted)
    const platformPos = new THREE.Vector3(16, 0, -21);
    const platformSize = new THREE.Vector3(14, 1.4, 14);
    this.addWall(platformPos, platformSize, this.materials.stoneTile);

    // A Ramp leading up to platform (smoothly stepped collision bounds)
    const rampMesh = new THREE.Mesh(
      new THREE.BoxGeometry(6, 1.4, 8),
      this.materials.stoneTile
    );
    rampMesh.position.set(16, 0.7, -10);
    rampMesh.rotation.x = 0.17;
    rampMesh.receiveShadow = true;
    rampMesh.castShadow = true;
    this.group.add(rampMesh);
    this.obstacles.push(
      { min: new THREE.Vector3(13, 0, -8.7), max: new THREE.Vector3(19, 0.48, -6) },
      { min: new THREE.Vector3(13, 0, -11.3), max: new THREE.Vector3(19, 0.96, -8.7) },
      { min: new THREE.Vector3(13, 0, -14), max: new THREE.Vector3(19, 1.4, -11.3) }
    );

    // Default Plant Boxes on A (Stacked iconic crates)
    this.addCrate(new THREE.Vector3(14, 1.4, -22), new THREE.Vector3(1.8, 1.8, 1.8), this.materials.siteACrate);
    this.addCrate(new THREE.Vector3(15.8, 1.4, -22), new THREE.Vector3(1.8, 1.8, 1.8), this.materials.woodCrate);
    this.addCrate(new THREE.Vector3(14.8, 3.2, -22), new THREE.Vector3(1.6, 1.6, 1.6), this.materials.metalCrate);

    // Goose Wall (North of A Site)
    this.addWall(new THREE.Vector3(16, 1.4, -29), new THREE.Vector3(14, 5, 2));

    // Long A Wall divider
    this.addWall(new THREE.Vector3(24, 0, -5), new THREE.Vector3(2, 6, 32));
    // Long Corner crate stack
    this.addCrate(new THREE.Vector3(26, 0, 10), new THREE.Vector3(2, 2, 2), this.materials.woodCrate);
    this.addCrate(new THREE.Vector3(26, 2, 10), new THREE.Vector3(1.8, 1.8, 1.8), this.materials.metalCrate);
    this.addCrate(new THREE.Vector3(30, 0, 8), new THREE.Vector3(1.8, 1.8, 1.8), this.materials.woodCrate);

    // Graffiti "A ->" sign on wall
    this.createGraffitiDecal(new THREE.Vector3(22.9, 2.5, -6), 'A ->', '#ef4444', 0.5 * Math.PI);
  }

  private buildBombSiteB() {
    // B Site enclosed combat area
    // B Site Back Platform
    this.addWall(new THREE.Vector3(-19, 0, -26), new THREE.Vector3(16, 1.2, 10), this.materials.stoneTile);

    // B Default Plant Crates
    this.addCrate(new THREE.Vector3(-18, 1.2, -22), new THREE.Vector3(2.0, 2.0, 2.0), this.materials.siteBCrate);
    this.addCrate(new THREE.Vector3(-16, 1.2, -22), new THREE.Vector3(1.8, 1.8, 1.8), this.materials.woodCrate);
    this.addCrate(new THREE.Vector3(-17, 3.2, -22), new THREE.Vector3(1.6, 1.6, 1.6), this.materials.metalCrate);

    // B Window & Back Door opening
    this.addWall(new THREE.Vector3(-28, 0, -18), new THREE.Vector3(2, 6, 14));
    this.addWall(new THREE.Vector3(-10, 0, -18), new THREE.Vector3(2, 6, 10));

    // B Tunnel entrance archway
    this.addWall(new THREE.Vector3(-18, 0, -7), new THREE.Vector3(14, 6, 2));

    // B Site Door
    this.addWall(new THREE.Vector3(-10.2, 0, -24), new THREE.Vector3(0.3, 4.5, 2.8), this.materials.doorWood, 0.4);

    // Scaffolding / Crates inside B
    this.addCrate(new THREE.Vector3(-24, 0, -14), new THREE.Vector3(2, 2, 2), this.materials.woodCrate);
    this.addCrate(new THREE.Vector3(-22, 0, -14), new THREE.Vector3(1.8, 1.8, 1.8), this.materials.woodCrate);

    // Graffiti "<- B" sign
    this.createGraffitiDecal(new THREE.Vector3(-9.9, 2.4, -14), '<- B', '#3b82f6', -0.5 * Math.PI);
  }

  private buildMidAndCatwalk() {
    // Catwalk / A Short walkway (elevated 2.2m path)
    this.addWall(new THREE.Vector3(8, 0, -12), new THREE.Vector3(4, 2.2, 14), this.materials.stoneTile);

    // Stairs connecting mid to catwalk
    for (let i = 0; i < 4; i++) {
      this.addWall(
        new THREE.Vector3(8, 0, -3 + i * 1.4),
        new THREE.Vector3(4, 0.55 * (4 - i), 1.4),
        this.materials.stoneTile
      );
    }

    // Mid Crates / Xbox crate in middle
    this.addCrate(new THREE.Vector3(0, 0, -4), new THREE.Vector3(2.2, 2.2, 2.2), this.materials.woodCrate);
    this.addCrate(new THREE.Vector3(2.4, 0, -4), new THREE.Vector3(2.0, 2.0, 2.0), this.materials.metalCrate);
  }

  private buildPropDetails() {
    // Barrels scattered in strategic corners
    const barrelPositions = [
      new THREE.Vector3(12, 1.4, -26),
      new THREE.Vector3(13.2, 1.4, -26),
      new THREE.Vector3(-13, 0, -13),
      new THREE.Vector3(-14.2, 0, -13),
      new THREE.Vector3(22, 0, 14),
      new THREE.Vector3(3, 0, 18),
    ];

    const barrelGeo = new THREE.CylinderGeometry(0.36, 0.36, 1.1, 16);
    for (const pos of barrelPositions) {
      const bMesh = new THREE.Mesh(barrelGeo, this.materials.barrelMat);
      bMesh.position.set(pos.x, pos.y + 0.55, pos.z);
      bMesh.castShadow = true;
      bMesh.receiveShadow = true;
      this.group.add(bMesh);

      this.obstacles.push({
        min: new THREE.Vector3(pos.x - 0.4, pos.y, pos.z - 0.4),
        max: new THREE.Vector3(pos.x + 0.4, pos.y + 1.1, pos.z + 0.4),
      });
    }
  }

  private createGraffitiDecal(pos: THREE.Vector3, text: string, color: string, rotY: number) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = color;
    ctx.font = 'bold 54px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 64);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const planeGeo = new THREE.PlaneGeometry(2.4, 1.2);
    const planeMat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const mesh = new THREE.Mesh(planeGeo, planeMat);
    mesh.position.copy(pos);
    mesh.rotation.y = rotY;
    this.group.add(mesh);
  }

  public dispose() {
    Object.values(this.materials).forEach((m) => m.dispose());
  }
}

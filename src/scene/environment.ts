import * as THREE from 'three';
import { ObstacleBox } from '../physics/verletRagdoll';

export class ShootingRangeEnvironment {
  public group: THREE.Group;
  public obstacles: ObstacleBox[] = [];

  constructor() {
    this.group = new THREE.Group();
    this.buildFloor();
  }

  private buildFloor() {
    // 1. Procedural Grid / Boundless Open Combat Arena Floor Texture
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Concrete dark base
    ctx.fillStyle = '#141820';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle noise speckling
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const gray = Math.floor(20 + Math.random() * 20);
      ctx.fillStyle = `rgb(${gray},${gray},${gray})`;
      ctx.fillRect(x, y, 2, 2);
    }

    // High-tech training grid lines
    ctx.strokeStyle = '#222b3b';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, 512, 512);

    // Secondary sub-grid
    ctx.strokeStyle = '#18202d';
    ctx.lineWidth = 1;
    for (let c = 64; c < 512; c += 64) {
      ctx.beginPath();
      ctx.moveTo(c, 0);
      ctx.lineTo(c, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, c);
      ctx.lineTo(512, c);
      ctx.stroke();
    }

    const floorTexture = new THREE.CanvasTexture(canvas);
    floorTexture.wrapS = THREE.RepeatWrapping;
    floorTexture.wrapT = THREE.RepeatWrapping;
    floorTexture.repeat.set(160, 160);
    floorTexture.colorSpace = THREE.SRGBColorSpace;

    // Boundless Floor Mesh - 600x600m arena (No boundary walls, seamless vast plain)
    const floorGeo = new THREE.PlaneGeometry(600, 600);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTexture,
      roughness: 0.85,
      metalness: 0.15,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    this.group.add(floorMesh);

    // Tactical Range Line Decals (extending far outward)
    const distances = [5, 10, 15, 20, 25, 35, 50, 75, 100];
    for (const d of distances) {
      this.createRangeMarker(d, `${d < 10 ? '0' : ''}${d} M`);
    }
  }

  private createRangeMarker(distanceZ: number, label: string) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;

    // Yellow tactical hazard stripes
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 0, 256, 8);
    ctx.fillRect(0, 56, 256, 8);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 8, 256, 48);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`— RANGE ${label} —`, 128, 32);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const planeGeo = new THREE.PlaneGeometry(16, 1.3);
    const planeMat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const marker = new THREE.Mesh(planeGeo, planeMat);
    marker.rotation.x = -Math.PI / 2;
    marker.position.set(0, 0.025, -distanceZ);
    this.group.add(marker);
  }
}

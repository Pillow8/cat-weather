import {
  BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, Float32BufferAttribute, Group,
  LatheGeometry, Mesh, MeshStandardMaterial, SphereGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export type Point = [number, number, number];
export const tau = Math.PI * 2;
export const sides = [-1, 1] as const;
export const cream = '#fff0d7';
export const ink = '#321f23';
export const seal = '#765147';

export function painted(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d')!);
  return new CanvasTexture(canvas);
}

export function clay(roughness = 0.77, map?: CanvasTexture) {
  return new MeshStandardMaterial({ roughness, vertexColors: true, map: map ?? null });
}

// Generate a smooth patch with custom UVs. Winding follows du × dv.
export function patch(cols: number, rows: number, sample: (u: number, v: number, color: Color) => Point) {
  const position: number[] = [], colors: number[] = [], uv: number[] = [], indices: number[] = [];
  const color = new Color();
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const u = i / cols, v = j / rows;
      position.push(...sample(u, v, color.set(0xffffff)));
      colors.push(color.r, color.g, color.b);
      uv.push(u, v);
      const a = j * (cols + 1) + i, b = a + cols + 1;
      if (i < cols && j < rows) indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const g = new BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position', new Float32BufferAttribute(position, 3));
  g.setAttribute('color', new Float32BufferAttribute(colors, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

// Bake transforms and pigment into indexed vertices. One draw per finish
// per rigid part, including all the stitches, piping and tiny facial details.
export class Sculpt {
  private pieces = new Map<MeshStandardMaterial, BufferGeometry[]>();
  constructor(readonly matte: MeshStandardMaterial) {}

  add(g: BufferGeometry, color: string, finish = this.matte) {
    // Extrusions and rounded boxes arrive unindexed. Keep seams (UVs and
    // hard normals) intact when combining them with indexed parametric parts.
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
    if (!g.hasAttribute('uv')) g.setAttribute('uv',
      new Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.hasAttribute('normal')) g.computeVertexNormals();
    if (!g.hasAttribute('color')) {
      const paint = new Color(color);
      const attr = new Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3);
      for (let i = 0; i < attr.count; i++) attr.setXYZ(i, paint.r, paint.g, paint.b);
      g.setAttribute('color', attr);
    }
    if (!this.pieces.has(finish)) this.pieces.set(finish, []);
    this.pieces.get(finish)!.push(g);
  }

  oval(at: Point, size: Point, color: string, tilt = 0, finish = this.matte, segments = 14) {
    const g = new SphereGeometry(1, segments, Math.max(5, segments / 2));
    this.add(g.scale(...size).rotateZ(tilt).translate(...at), color, finish);
  }

  turn(profile: [number, number][], color: string, depth = 1, finish = this.matte, segments = 28) {
    const g = new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), segments);
    this.add(g.scale(1, 1, depth), color, finish);
    return g;
  }

  cord(points: Point[], radius: number, color: string, finish = this.matte, steps = 12, sides = 6) {
    const path = new CatmullRomCurve3(points.map(p => new Vector3(...p)));
    const g = new TubeGeometry(path, steps, radius, sides);
    this.add(g, color, finish);
    return g;
  }

  build() {
    const group = new Group();
    for (const [material, pieces] of this.pieces) {
      const combined = pieces.length === 1 ? pieces[0] : mergeGeometries(pieces);
      if (!combined) throw new Error('Incompatible clay geometry attributes');
      group.add(new Mesh(combined, material));
      if (pieces.length > 1) pieces.forEach(g => g.dispose());
    }
    this.pieces.clear();
    return group;
  }
}

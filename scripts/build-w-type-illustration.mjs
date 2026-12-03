import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

// Photo-based exterior study. Model coordinates are illustrative.
const scene = new T.Scene();
scene.name = 'TECHNICSAN W-type cement bulker';
const material = (name, color, metalness = 0.12, roughness = 0.4) =>
  new T.MeshStandardMaterial({ name, color, metalness, roughness });
const white = material('Painted tank', '#f1f3f0', 0.24, 0.29);
const chassis = material('Painted chassis', '#c8cfce', 0.39);
const steel = material('Stainless steel', '#bdc8cb', 0.78, 0.25);
const zinc = material('Zinc-plated fasteners', '#c8c5b3', 0.81, 0.32);
const seal = material('Rubber seals', '#2a2c2a', 0.01, 0.72);
const weld = material('Enamelled shell seams', '#e5e8e4', 0.24, 0.4);
const dark = material('Graphite fittings', '#21282b');
const rubber = material('Tyres and hoses', '#181c1e', 0.04, 0.81);
const red = material('Red fittings and reflectors', '#bd2822');
const amber = material('Amber reflectors', '#ed9f22', 0.23);
const orange = material('Compressor housing', '#dc5d22');
const blue = material('Valve handles', '#245f88');
const cast = material('Cast compressor block', '#51443c', 0.38, 0.49);
const guard = material('Motor fan guard', '#333a3a', 0.52, 0.38);
const decal = material('Approved TECHNICSAN decal', '#ffffff', 0, 0.6);
const sections = new Map();
const vector = (p) => new T.Vector3(...p);

function add(geometry, surface, at = [0, 0, 0], rotation = [0, 0, 0]) {
  // Project finish textures at a consistent physical scale across individual parts.
  if (surface !== decal) {
    const coordinates = [],
      pos = geometry.attributes.position,
      normals = geometry.attributes.normal;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      const nx = Math.abs(normals.getX(i)),
        ny = Math.abs(normals.getY(i)),
        nz = Math.abs(normals.getZ(i));
      if (ny >= nx && ny >= nz) coordinates.push(x / 0.18, z / 0.18);
      else if (nx >= nz) coordinates.push(z / 0.18, y / 0.18);
      else coordinates.push(x / 0.18, y / 0.18);
    }
    geometry.setAttribute('uv', new T.Float32BufferAttribute(coordinates, 2));
  }
  const transform = new T.Matrix4().compose(
    vector(at),
    new T.Quaternion().setFromEuler(new T.Euler(...rotation)),
    new T.Vector3(1, 1, 1),
  );
  const bucket = sections.get(surface) ?? [];
  bucket.push(geometry.applyMatrix4(transform));
  sections.set(surface, bucket);
}
const box = (size, surface, at, rotation) => add(new T.BoxGeometry(...size), surface, at, rotation);
const cylinder = (r, h, surface, at, rotation, sides = 24) =>
  add(new T.CylinderGeometry(r, r, h, sides), surface, at, rotation);
function pipe(points, radius, surface, curve = true) {
  const points3 = points.map(vector);
  if (curve) {
    add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points3),
        Math.max(12, points.length * 7),
        radius,
        8,
      ),
      surface,
    );
  } else {
    const [start, end] = points3;
    const delta = end.clone().sub(start);
    const geometry = new T.CylinderGeometry(radius, radius, delta.length(), 8);
    geometry.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize()),
    );
    add(geometry, surface, start.clone().lerp(end, 0.5).toArray());
  }
}
const axleRotation = [Math.PI / 2, 0, 0];

// Cross-sections follow the rounded crown, swept ends and broad, low belly visible in profile.
const outline = [
  [-5.05, 2.82, 2.79, 0.018],
  [-4.85, 3.48, 2.2, 0.64],
  [-4.46, 3.87, 1.83, 1.04],
  [-3.78, 3.99, 1.52, 1.18],
  [-2.83, 4.04, 1.17, 1.23],
  [-1.64, 4.05, 1.06, 1.25],
  [-0.26, 4.05, 1.07, 1.25],
  [1.14, 4.04, 1.11, 1.25],
  [2.46, 4.02, 1.27, 1.23],
  [3.55, 3.98, 1.56, 1.19],
  [4.3, 3.9, 1.95, 1.04],
  [4.7, 3.67, 2.25, 0.74],
  [4.93, 3.34, 2.52, 0.38],
  [5.03, 2.95, 2.92, 0.016],
];
const sectionCurves = [1, 2, 3].map(
  (column) => new T.SplineCurve(outline.map((row) => new T.Vector2(row[0], row[column]))),
);
function skin(u, angle, lift = 0) {
  const [[x, top], [, lower], [, half]] = sectionCurves.map((curve) => curve.getPoint(u).toArray());
  const mid = lower + (top - lower) * 0.6;
  const v = Math.sin(angle);
  return [x, mid + v * (v >= 0 ? top - mid : mid - lower), Math.cos(angle) * (half + lift)];
}
const slices = 112,
  round = 72;
const hull = new T.BufferGeometry();
const positions = [],
  faces = [];
for (let i = 0; i <= slices; i++) {
  for (let j = 0; j < round; j++) positions.push(...skin(i / slices, (j / round) * Math.PI * 2));
}
for (let i = 0; i < slices; i++) {
  for (let j = 0; j < round; j++) {
    const a = i * round + j;
    const b = (i + 1) * round + j;
    const next = (j + 1) % round;
    faces.push(a, b, i * round + next, b, (i + 1) * round + next, i * round + next);
  }
}
for (let j = 1; j < round - 1; j++)
  faces.push(0, j, j + 1, slices * round, slices * round + j + 1, slices * round + j);
hull.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
hull.setIndex(faces);
hull.computeVertexNormals();
add(hull, white);
for (const u of [0.22, 0.38, 0.54, 0.7, 0.82]) {
  const loop = Array.from({ length: 64 }, (_, i) => vector(skin(u, (2 * Math.PI * i) / 64)));
  add(new T.TubeGeometry(new T.CatmullRomCurve3(loop, true), 96, 0.0035, 5, true), weld);
}

for (const side of [-1, 1]) {
  box([9.78, 0.23, 0.16], chassis, [-0.05, 1.03, side * 0.75]);
  box([0.25, 1.13, 0.18], chassis, [4.57, 1.5, side * 0.62], [0, 0, 0.28]);
  box([0.19, 0.79, 0.19], dark, [-2.89, 0.46, side * 0.81]);
  box([0.43, 0.1, 0.38], dark, [-2.89, 0.09, side * 0.81]);
  box([0.42, 0.6, 0.2], red, [-2.57, 1.09, side * 1.02]);
  box([1.26, 0.3, 0.29], dark, [-1.12, 0.95, side * 1.09]);
  for (const y of [0.66, 0.93]) box([2.5, 0.065, 0.11], steel, [-1.55, y, side * 1.32]);
  for (const x of [-2.77, -1.59, -0.32]) box([0.07, 0.39, 0.085], chassis, [x, 0.8, side * 1.32]);
  for (const x of [-2.8, -0.3, 2.83, 4.38]) box([0.15, 0.08, 0.035], amber, [x, 1.07, side * 1.28]);
}
for (const x of [-4.21, -2.7, -0.9, 0.9, 2.8, 4.62]) box([0.13, 0.16, 1.58], chassis, [x, 1.03, 0]);
box([1.13, 0.18, 1.67], chassis, [-4.68, 1.42, 0]);
cylinder(0.12, 0.13, steel, [-4.43, 1.24, 0]);

// A turned tyre section carries four recessed circumferential grooves and rounded shoulders.
const tyreProfile = [
  [0.36, -0.103],
  [0.4, -0.127],
  [0.48, -0.146],
  [0.54, -0.139],
  [0.574, -0.12],
  [0.584, -0.104],
];
for (const centre of [-0.078, -0.026, 0.026, 0.078])
  tyreProfile.push(
    [0.586, centre - 0.009],
    [0.574, centre - 0.005],
    [0.574, centre + 0.005],
    [0.586, centre + 0.009],
  );
tyreProfile.push(
  [0.584, 0.104],
  [0.574, 0.12],
  [0.54, 0.139],
  [0.48, 0.146],
  [0.4, 0.127],
  [0.36, 0.103],
  [0.36, -0.103],
);
const turned = (profile, segments = 64) =>
  new T.LatheGeometry(
    profile.map(([r, d]) => new T.Vector2(r, d)),
    segments,
  );
const wheelDisc = new T.Shape();
wheelDisc.absarc(0, 0, 0.354, 0, 2 * Math.PI, false);
for (let i = 0; i < 10; i++) {
  const a = ((i + 0.5) * Math.PI) / 5;
  const hole = new T.Path();
  hole.absellipse(
    0.291 * Math.cos(a),
    0.291 * Math.sin(a),
    0.04,
    0.029,
    0,
    Math.PI * 2,
    true,
    a + Math.PI / 2,
  );
  wheelDisc.holes.push(hole);
}
const punchedDisc = new T.ShapeGeometry(wheelDisc, 32);
for (const x of [1.3, 2.54, 3.78]) {
  cylinder(0.1, 2.32, dark, [x, 0.6, 0], axleRotation);
  for (const side of [-1, 1]) {
    for (const offset of [0.91, 1.19]) {
      add(turned(tyreProfile), rubber, [x, 0.61, side * offset], axleRotation);
    }
    const z = side * 1.338;
    const facing = [(side * Math.PI) / 2, 0, 0];
    const rim = [
      [0.335, -0.105],
      [0.38, -0.07],
      [0.384, 0.002],
      [0.379, 0.011],
      [0.37, 0.016],
      [0.36, 0.004],
      [0.346, -0.036],
      [0.33, -0.05],
    ];
    add(turned(rim), steel, [x, 0.61, z], facing);
    add(punchedDisc.clone(), steel, [x, 0.61, z - side * 0.043], [0, side < 0 ? Math.PI : 0, 0]);
    cylinder(0.342, 0.02, dark, [x, 0.61, z - side * 0.1], axleRotation, 48);
    cylinder(0.201, 0.072, steel, [x, 0.61, z - side * 0.021], axleRotation, 40);
    cylinder(0.137, 0.102, dark, [x, 0.61, z + side * 0.055], axleRotation, 40);
    for (const r of [0.416, 0.473, 0.505])
      add(new T.TorusGeometry(r, 0.0028, 6, 64), seal, [x, 0.61, side * (r < 0.45 ? 1.32 : 1.336)]);
    for (let i = 0; i < 10; i++) {
      const theta = (i * Math.PI) / 5;
      cylinder(
        0.029,
        0.042,
        zinc,
        [x + 0.171 * Math.cos(theta), 0.61 + 0.171 * Math.sin(theta), z + side * 0.031],
        axleRotation,
        6,
      );
      cylinder(
        0.032,
        0.008,
        steel,
        [x + 0.171 * Math.cos(theta), 0.61 + 0.171 * Math.sin(theta), z + side * 0.016],
        axleRotation,
        12,
      );
    }
    // Closed rolled edges give the wheel arch thickness from both sides.
    const archProfile = [
      [0.643, -0.245],
      [0.672, -0.245],
      [0.688, -0.218],
      [0.688, 0.218],
      [0.672, 0.245],
      [0.643, 0.245],
      [0.65, 0.215],
      [0.65, -0.215],
      [0.643, -0.245],
    ];
    const fender = new T.LatheGeometry(
      archProfile.map(([r, d]) => new T.Vector2(r, d)),
      48,
      -0.21,
      Math.PI + 0.42,
    );
    fender.rotateX(Math.PI / 2);
    fender.rotateZ(Math.PI / 2);
    add(fender, guard, [x, 0.61, side * 1.1]);
  }
}

// Side discharge assemblies, rear access, roof walkway, and the front compressor.
pipe(
  [
    [-4.73, 1.48, 1.08],
    [-2.8, 1.49, 1.27],
    [0, 1.48, 1.31],
    [3.9, 1.45, 1.22],
  ],
  0.065,
  steel,
);
pipe(
  [
    [-4.45, 1.76, -1.08],
    [-1.8, 1.62, -1.24],
    [2.3, 1.53, -1.27],
    [4.8, 1.48, -1.12],
  ],
  0.073,
  rubber,
);
for (const x of [-2.37, -1.81, -1.25, -0.69]) {
  pipe(
    [
      [x, 1.49, 1.3],
      [x, 1.33, 1.3],
      [x + 0.17, 0.97, 1.19],
      [x + 0.22, 0.82, 0.89],
    ],
    0.047,
    rubber,
  );
  cylinder(0.062, 0.14, steel, [x, 1.41, 1.3]);
  cylinder(0.068, 0.048, zinc, [x, 1.385, 1.3], undefined, 6);
  for (const y of [1.31, 1.275]) cylinder(0.055, 0.015, steel, [x + 0.005, y, 1.3]);
  cylinder(0.025, 0.093, steel, [x, 1.35, 1.35], axleRotation);
  box([0.14, 0.029, 0.034], blue, [x - 0.038, 1.34, 1.38]);
}
function gauge(x, y, z, needleAngle) {
  cylinder(0.015, 0.1, zinc, [x, y - 0.126, z]);
  cylinder(0.095, 0.046, steel, [x, y, z], axleRotation, 48);
  cylinder(0.086, 0.008, white, [x, y, z + 0.025], axleRotation, 48);
  add(new T.TorusGeometry(0.087, 0.004, 8, 48), steel, [x, y, z + 0.028]);
  for (let i = 0; i <= 30; i++) {
    const angle = -Math.PI * 1.25 + (i / 30) * Math.PI * 1.5;
    box(
      [i % 5 === 0 ? 0.015 : 0.007, 0.0018, 0.001],
      dark,
      [x + 0.071 * Math.cos(angle), y - 0.071 * Math.sin(angle), z + 0.03],
      [0, 0, -angle],
    );
  }
  pipe(
    [
      [x, y, z + 0.034],
      [x + 0.062 * Math.cos(needleAngle), y + 0.062 * Math.sin(needleAngle), z + 0.034],
    ],
    0.0026,
    dark,
    false,
  );
  cylinder(0.007, 0.003, dark, [x, y, z + 0.034], axleRotation);
}
box([0.53, 0.14, 0.11], chassis, [-1.79, 1.57, 1.19]);
for (const x of [-1.95, -1.63]) gauge(x, 1.73, 1.19, 2.45);
box([0.96, 0.11, 1.31], chassis, [-5.04, 1.43, 0]);
for (const z of [-0.32, 0.32]) {
  box([0.83, 0.059, 0.09], cast, [-5.06, 1.52, z]);
  for (const x of [-5.38, -4.73]) cylinder(0.035, 0.03, zinc, [x, 1.564, z], undefined, 6);
}
cylinder(0.205, 0.65, cast, [-5.04, 1.72, 0], axleRotation, 40);
for (const z of [-0.24, 0.24]) {
  cylinder(0.147, 0.28, cast, [-5.04, 1.93, z], undefined, 40);
  for (let i = 0; i < 8; i++)
    cylinder(0.182, 0.017, orange, [-5.04, 1.82 + i * 0.034, z], undefined, 48);
  cylinder(0.167, 0.048, orange, [-5.04, 2.096, z], undefined, 40);
  for (const dx of [-0.095, 0.095])
    for (const dz of [-0.095, 0.095])
      cylinder(0.017, 0.016, steel, [-5.04 + dx, 2.126, z + dz], undefined, 6);
  cylinder(0.043, 0.037, zinc, [-5.04, 2.137, z], undefined, 6);
}
cylinder(0.18, 0.2, guard, [-5.04, 1.72, 0.408], axleRotation, 48);
for (const r of [0.048, 0.077, 0.107, 0.137, 0.166])
  add(new T.TorusGeometry(r, 0.004, 6, 48), steel, [-5.04, 1.72, 0.514]);
for (let i = 0; i < 10; i++) {
  const a = (2 * Math.PI * i) / 10;
  pipe(
    [
      [-5.04, 1.72, 0.517],
      [-5.04 + 0.17 * Math.cos(a), 1.72 + 0.17 * Math.sin(a), 0.517],
    ],
    0.003,
    steel,
    false,
  );
}
pipe(
  [
    [-5.04, 2.148, 0.24],
    [-5.2, 2.19, 0.41],
    [-5.31, 1.78, 0.55],
    [-5.12, 1.55, 0.85],
    [-4.73, 1.48, 1.08],
  ],
  0.055,
  rubber,
);
box([0.18, 0.26, 2.64], chassis, [4.93, 0.89, 0]);
// The rear service enclosure fills the space under the curved end of the vessel.
const rearHull = new T.BufferGeometry();
const rearVertices = [],
  rearIndices = [];
const rearRows = [
  [1.01, 3.9, 4.9, 0.83],
  [1.25, 3.82, 4.93, 0.86],
  [2.23, 3.76, 4.96, 0.85],
  [2.79, 3.8, 4.97, 0.81],
  [3.24, 3.84, 4.92, 0.69],
  [3.46, 3.84, 4.78, 0.48],
];
for (const [y, front, back, width] of rearRows) {
  for (let j = 0; j < 48; j++) {
    const a = (j * Math.PI) / 24;
    const rounded = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.36);
    rearVertices.push(
      (front + back) / 2 + ((back - front) / 2) * rounded(Math.cos(a)),
      y,
      width * rounded(Math.sin(a)),
    );
  }
}
for (let k = 1; k < rearRows.length; k++)
  for (let j = 0; j < 48; j++) {
    const a = (k - 1) * 48 + j,
      b = (k - 1) * 48 + ((j + 1) % 48);
    rearIndices.push(a, a + 48, b, b + 48, b, a + 48);
  }
rearHull.setAttribute('position', new T.Float32BufferAttribute(rearVertices, 3));
rearHull.setIndex(rearIndices);
rearHull.computeVertexNormals();
add(rearHull, white);
for (const side of [-1, 1]) {
  for (let i = 0; i < 6; i++)
    box([0.012, 0.148, 0.034], red, [4.947 + (i / 5) * 0.027, 1.34 + 0.26 * i, side * 0.54]);
  box([0.017, 0.13, 0.41], red, [4.93, 1.14, side * 0.55]);
  box([0.017, 0.095, 0.34], amber, [4.942, 1.14, side * 0.55]);
}
box([0.024, 0.34, 0.88], seal, [4.96, 1.6, 0]);
box([0.034, 0.318, 0.86], white, [4.98, 1.6, 0]);
for (const z of [-0.35, 0.35]) box([0.047, 0.043, 0.09], steel, [5.005, 1.72, z]);
box([0.09, 0.39, 2.48], dark, [5.06, 0.45, 0]);
box([0.06, 0.19, 0.85], amber, [5.04, 1.16, 0]);
for (const z of [-0.94, 0.94]) box([0.06, 0.128, 0.35], red, [5.04, 0.93, z]);
pipe(
  [
    [4.53, 1.45, -0.43],
    [4.91, 1.42, -0.43],
    [5.15, 1.27, -0.43],
  ],
  0.112,
  steel,
);
const ladderProfile = [
  [5.04, 0.91],
  [5.04, 2.05],
  [4.88, 3.35],
  [4.45, 4.08],
  [4.1, 4.27],
  [3.86, 4.28],
];
for (const z of [0.64, 0.99]) {
  pipe(
    ladderProfile.map(([x, y]) => [x, y, z]),
    0.032,
    steel,
  );
}
const ladderCurve = new T.CatmullRomCurve3(ladderProfile.map(([x, y]) => new T.Vector3(x, y, 0)));
for (let i = 0; i < 12; i++) {
  const { x, y } = ladderCurve.getPointAt(0.025 + (i / 11) * 0.8);
  pipe(
    [
      [x, y, 0.64],
      [x, y, 0.99],
    ],
    0.021,
    steel,
    false,
  );
}
box([7.49, 0.035, 0.32], steel, [-0.07, 3.88, 0.82]);
for (let i = 0; i < 86; i++) {
  for (const side of [-1, 1]) {
    box(
      [0.056, 0.005, 0.013],
      steel,
      [-3.72 + i * 0.086, 3.9, 0.82 + side * 0.074],
      [0, side * 0.67, 0],
    );
  }
}
for (const x of [-3.68, -2.52, -1.28, 0.04, 1.4, 2.76, 3.64])
  pipe(
    [
      [x, 3.87, 0.89],
      [x, 3.62, 0.84],
      [x, 3.64, 0.67],
    ],
    0.024,
    chassis,
  );
for (const z of [0.71, 0.97]) {
  for (const x of [-3.72, -2.52, -1.28, 0.04, 1.4, 2.76, 3.64])
    pipe(
      [
        [x, 3.9, z],
        [x, 4.25, z],
      ],
      0.02,
      steel,
      false,
    );
  pipe(
    [
      [-3.84, 4.25, z],
      [3.86, 4.25, z],
    ],
    0.025,
    steel,
    false,
  );
  pipe(
    [
      [-3.84, 4.075, z],
      [3.86, 4.075, z],
    ],
    0.018,
    steel,
    false,
  );
}
for (const x of [-2.87, 0.0, 2.88]) {
  cylinder(0.29, 0.11, steel, [x, 4.04, 0], undefined, 80);
  cylinder(0.281, 0.018, seal, [x, 4.087, 0], undefined, 48);
  add(
    turned(
      [
        [0.001, 0],
        [0.267, 0],
        [0.277, 0.006],
        [0.278, 0.012],
        [0.27, 0.019],
        [0.238, 0.025],
        [0.08, 0.03],
        [0.001, 0.03],
      ],
      96,
    ),
    white,
    [x, 4.114, 0],
  );
  cylinder(0.035, 0.024, blue, [x, 4.151, 0], undefined, 48);
  box([0.083, 0.003, 0.053], steel, [x + 0.091, 4.144, 0.072]);
  box([0.078, 0.001, 0.047], blue, [x + 0.091, 4.146, 0.072]);
  for (const dx of [-0.035, 0.035])
    for (const dz of [-0.02, 0.02])
      cylinder(0.0025, 0.002, zinc, [x + 0.091 + dx, 4.147, 0.072 + dz], undefined, 8);
  pipe(
    [
      [x - 0.12, 4.14, -0.07],
      [x - 0.12, 4.185, -0.06],
      [x - 0.12, 4.185, 0.06],
      [x - 0.12, 4.14, 0.07],
    ],
    0.009,
    steel,
  );
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const px = x + 0.256 * Math.cos(angle),
      pz = 0.256 * Math.sin(angle);
    cylinder(0.013, 0.092, steel, [px, 4.136, pz], undefined, 20);
    box(
      [0.092, 0.026, 0.042],
      steel,
      [x + 0.267 * Math.cos(angle), 4.11, 0.267 * Math.sin(angle)],
      [0, -angle, 0],
    );
    cylinder(0.025, 0.013, zinc, [px, 4.149, pz], undefined, 24);
    cylinder(0.022, 0.022, steel, [px, 4.163, pz], undefined, 6);
    const latchPoint = (radial, tangent, y) => [
      px + radial * Math.cos(angle) - tangent * Math.sin(angle),
      y,
      pz + radial * Math.sin(angle) + tangent * Math.cos(angle),
    ];
    pipe(
      [
        latchPoint(0, 0, 4.166),
        latchPoint(0.022, 0.024, 4.171),
        latchPoint(0.072, 0.03, 4.19),
        latchPoint(0.114, 0.025, 4.194),
      ],
      0.0075,
      steel,
    );
    pipe([latchPoint(0.036, -0.024, 4.106), latchPoint(0.036, 0.024, 4.106)], 0.01, zinc, false);
  }
}

// Embed the approved artwork on the curved, branded side shown in the photos.
const mark = new T.PlaneGeometry(1, 1, 26, 12);
const markPosition = mark.attributes.position,
  uv = mark.attributes.uv;
for (let i = 0; i < markPosition.count; i++) {
  const u = 0.259 + uv.getX(i) * 0.438;
  const angle = -0.129 + 0.625 * uv.getY(i);
  markPosition.setXYZ(i, ...skin(u, angle, 0.016));
  uv.setY(i, 1 - uv.getY(i));
}
mark.computeVertexNormals();
add(mark, decal);
for (const [surface, geometries] of sections) {
  const merged = mergeGeometries(geometries);
  if (!merged) throw new Error(`Could not merge ${surface.name}`);
  scene.add(new T.Mesh(merged, surface));
}

// Supply the browser Blob reader used by the exporter and append the PNG to its binary chunk.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend?.();
  }
};
const raw = Buffer.from(await new GLTFExporter().parseAsync(scene, { binary: true }));
const jsonLength = raw.readUInt32LE(12);
const gltf = JSON.parse(raw.subarray(20, 20 + jsonLength).toString());
const binary = raw.subarray(28 + jsonLength);
const logo = await sharp('public/brand/technicsan-compact.svg')
  .resize({ width: 1024 })
  .png()
  .toBuffer();
const pad = (data, fill) => Buffer.concat([data, Buffer.alloc((4 - (data.length % 4)) % 4, fill)]);
const chunks = [binary];
let offset = binary.length;
gltf.images = [];
gltf.textures = [];
gltf.samplers = [33071, 10497].map((wrap) => ({
  magFilter: 9729,
  minFilter: 9987,
  wrapS: wrap,
  wrapT: wrap,
}));
function embedTexture(png, sampler) {
  const bufferView =
    gltf.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: png.length }) - 1;
  const source = gltf.images.push({ bufferView, mimeType: 'image/png' }) - 1;
  const chunk = pad(png, 0);
  chunks.push(chunk);
  offset += chunk.length;
  return gltf.textures.push({ source, sampler }) - 1;
}
const branded = gltf.materials.find((entry) => entry.name === decal.name);
branded.pbrMetallicRoughness.baseColorTexture = { index: embedTexture(logo, 0) };
branded.alphaMode = 'BLEND';
// Tileable fine grain breaks up uniform highlights on enamel, castings, and steel.
const n = 128,
  height = new Float32Array(n * n);
let seed = 1729;
for (let i = 0; i < height.length; i++) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  height[i] = seed / 4294967296;
}
const normalBytes = Buffer.alloc(n * n * 3),
  finishBytes = Buffer.alloc(n * n * 3);
for (let y = 0; y < n; y++)
  for (let x = 0; x < n; x++) {
    const i = y * n + x;
    normalBytes[3 * i] = 128 + Math.round(68 * (height[y * n + ((x + 1) % n)] - height[i]));
    normalBytes[3 * i + 1] = 128 + Math.round(68 * (height[((y + 1) % n) * n + x] - height[i]));
    normalBytes[3 * i + 2] = 248;
    finishBytes[3 * i] = 255;
    finishBytes[3 * i + 1] = Math.round(210 + 45 * height[i]);
    finishBytes[3 * i + 2] = 255;
  }
const texturePng = (data) =>
  sharp(data, { raw: { width: n, height: n, channels: 3 } })
    .png()
    .toBuffer();
const grain = embedTexture(await texturePng(normalBytes), 1),
  finish = embedTexture(await texturePng(finishBytes), 1);
for (const entry of gltf.materials.filter((m) => m !== branded)) {
  entry.normalTexture = {
    index: grain,
    scale: entry.name === rubber.name ? 0.35 : entry.name === steel.name ? 0.055 : 0.14,
  };
  entry.pbrMetallicRoughness.metallicRoughnessTexture = { index: finish };
}
const meshData = Buffer.concat(chunks);
gltf.buffers[0].byteLength = meshData.length;
const metadata = pad(Buffer.from(JSON.stringify(gltf)), 32);
const header = Buffer.alloc(20);
header.writeUInt32LE(0x46546c67);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(28 + metadata.length + meshData.length, 8);
header.writeUInt32LE(metadata.length, 12);
header.writeUInt32LE(0x4e4f534a, 16);
const binHeader = Buffer.alloc(8);
binHeader.writeUInt32LE(meshData.length);
binHeader.writeUInt32LE(0x004e4942, 4);
const target = 'public/models/technicsan-w-type-bulker-illustration.glb';
await mkdir('public/models', { recursive: true });
await writeFile(target, Buffer.concat([header, metadata, binHeader, meshData]));
// An equirectangular studio rig gives curved enamel and polished rims broad, distinct reflections.
const width = 256,
  heightPixels = 128,
  pixels = Buffer.alloc(width * heightPixels * 4);
const softbox = (az, el, cx, cy, rx, ry) => {
  const dx = Math.atan2(Math.sin(az - cx), Math.cos(az - cx)) / rx;
  return Math.exp(-Math.pow(dx, 8) - Math.pow((el - cy) / ry, 8));
};
for (let y = 0; y < heightPixels; y++)
  for (let x = 0; x < width; x++) {
    const az = (x / width - 0.5) * 2 * Math.PI,
      el = (0.5 - y / heightPixels) * Math.PI;
    const key = softbox(az, el, 0.55, 0.62, 0.94, 0.29);
    const edge = softbox(az, el, -2.26, 0.38, 0.89, 0.14);
    const fill = softbox(az, el, 2.42, 0.94, 0.48, 0.27);
    const base = 0.17 + 0.14 * Math.max(0, Math.sin(el));
    const rgb = [
      base + 4.4 * key + 3.6 * edge + 1.7 * fill,
      base + 4.2 * key + 3.9 * edge + 1.65 * fill,
      base + 4.0 * key + 4.4 * edge + 1.6 * fill,
    ];
    const exponent = Math.ceil(Math.log2(Math.max(...rgb)));
    const i = 4 * (y * width + x);
    rgb.forEach((v, ch) => (pixels[i + ch] = Math.min(255, Math.floor((v * 256) / 2 ** exponent))));
    pixels[i + 3] = exponent + 128;
  }
await writeFile(
  'public/models/w-type-studio.hdr',
  Buffer.concat([
    Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${heightPixels} +X ${width}\n`),
    pixels,
  ]),
);
console.log(target);

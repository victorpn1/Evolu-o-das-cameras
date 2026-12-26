// Luz assada: ambientes que só se veem de fora (a loja de conveniência, a entrada da estação, o depósito) ganham luz e
// sombra de verdade sem acender lâmpada nenhuma. A luz é calculada uma vez, na montagem, em cada vértice: lâmpadas com
// sombra e o escuro dos cantos (oclusão). Depois é só cor: material básico, uma malha por textura.
import * as THREE from "three";

const RAIOS = (() => { // direções espalhadas por meia esfera em volta de +z, mais juntas perto do eixo
  const l = [], n = 14; for (let i = 0; i < n; i++) { const r = Math.sqrt((i + .5) / n), a = i * 2.39996; l.push([r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)]); } return l;
})();

// Quanto do raio fica livre até a primeira caixa: 1 = nada na frente. caixas: [x0, x1, y0, y1, z0, z1]
export function atinge(caixas, px, py, pz, dx, dy, dz, max) {
  let perto = max;
  for (const c of caixas) {
    let a = 1e-4, b = perto;
    for (let e = 0; e < 3; e++) {
      const p = e === 0 ? px : e === 1 ? py : pz, d = e === 0 ? dx : e === 1 ? dy : dz, lo = c[e * 2], hi = c[e * 2 + 1];
      if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) { a = 1; b = 0; break; } continue; }
      let t0 = (lo - p) / d, t1 = (hi - p) / d; if (t0 > t1) { const t = t0; t0 = t1; t1 = t; }
      if (t0 > a) a = t0; if (t1 < b) b = t1; if (a > b) break;
    }
    if (a <= b && a < perto) perto = a;
  }
  return perto / max;
}
// Quanto do ambiente chega a um ponto com a face virada para (nx, ny, nz): 1 = campo aberto.
export function ceuAberto(caixas, px, py, pz, nx, ny, nz, alcance = 1.4, raios = RAIOS) {
  const ux = Math.abs(ny) > .9 ? 1 : 0, uy = Math.abs(ny) > .9 ? 0 : 1; // base qualquer em volta da normal
  let tx = uy * nz, ty = -ux * nz, tz = ux * ny - uy * nx; const l = Math.hypot(tx, ty, tz); tx /= l; ty /= l; tz /= l;
  const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx; let s = 0;
  for (const [a, b, c] of raios) s += Math.sqrt(atinge(caixas, px + nx * .006, py + ny * .006, pz + nz * .006, a * tx + b * bx + c * nx, a * ty + b * by + c * ny, a * tz + b * bz + c * nz, alcance));
  return s / raios.length;
}

// luzes: [{ x, y, z, cor, forca }]; ambiente: cor da luz que vem de todo lado
export function criarAssado({ luzes = [], ambiente = 0x808080, alcance = 1.4 } = {}) {
  const lotes = new Map(), caixas = [], amb = new THREE.Color(ambiente), ls = luzes.map(l => ({ ...l, c: new THREE.Color(l.cor ?? 0xffffff).multiplyScalar(l.forca ?? 1) }));
  const _c = new THREE.Color(), _k = new THREE.Color(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3();
  const lote = (m) => lotes.get(m) || lotes.set(m, { p: [], n: [], u: [], c: [], k: [], i: [] }).get(m);
  // k: 0 = luz completa (com sombra), 1 = luz sem sombra (miudezas), 2 = brilha sozinho (a cor sai como está)
  const vertice = (L, x, y, z, nx, ny, nz, u, v, c, k) => { L.p.push(x, y, z); L.n.push(nx, ny, nz); L.u.push(u, v); L.c.push(c.r, c.g, c.b); L.k.push(k); };
  const a = {
    // Material para usar aqui dentro. metros: a textura segue o mundo e cobre esse tanto.
    mat(map = null, { metros = 0, recorta = false, transparente = false, lados = false } = {}) {
      if (map && metros) map.wrapS = map.wrapT = THREE.RepeatWrapping;
      const m = new THREE.MeshBasicMaterial({ map, vertexColors: true, alphaTest: recorta ? .5 : 0, transparent: transparente, depthWrite: !transparente, side: lados ? THREE.DoubleSide : THREE.FrontSide }); m.userData.metros = metros; return m;
    },
    oclui(...c) { caixas.push(c); },
    // Superfície por fórmula: f(s, t) dá o ponto, com s e t de 0 a 1; n é a normal. uv: [u0, v0, u1, v1]
    malha(m, f, n, ns = 1, nt = 1, { cor = 0xffffff, uv = [0, 0, 1, 1], luz = 0, ganho = 1 } = {}) {
      const L = lote(m), b = L.p.length / 3, k = m.userData.metros, c = _c.set(cor).multiplyScalar(ganho).clone();
      for (let j = 0; j <= nt; j++) for (let i = 0; i <= ns; i++) {
        const s = i / ns, t = j / nt, [x, y, z] = f(s, t); let u = uv[0] + (uv[2] - uv[0]) * s, v = uv[1] + (uv[3] - uv[1]) * t;
        if (k) { const ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]); if (ay >= ax && ay >= az) { u = x / k; v = -z / k; } else if (ax > az) { u = -z * Math.sign(n[0]) / k; v = y / k; } else { u = x * Math.sign(n[2]) / k; v = y / k; } }
        vertice(L, x, y, z, ...n, u, v, c, luz);
      }
      // a ordem dos cantos segue a normal, para a face não sumir
      const A = f(0, 0), B = f(1, 0), C = f(0, 1), cr = [(B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])];
      const certo = cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] > 0;
      for (let j = 0; j < nt; j++) for (let i = 0; i < ns; i++) { const q = b + j * (ns + 1) + i, w = ns + 1; L.i.push(...(certo ? [q, q + 1, q + w + 1, q, q + w + 1, q + w] : [q, q + w + 1, q + 1, q, q + w, q + w + 1])); }
    },
    // Folha em pé ou deitada, com a figura legível para quem está do lado da normal. dir: "+z", "-z", "+x", "-x", "+y", "-y"
    folha(m, dir, cx, cy, cz, w, h, o = {}) {
      const s = dir[0] === "+" ? 1 : -1, e = dir[1], n = [e === "x" ? s : 0, e === "y" ? s : 0, e === "z" ? s : 0], sub = o.sub ?? .5, ns = Math.max(1, Math.round(w / sub)), nt = Math.max(1, Math.round(h / sub));
      a.malha(m, (i, j) => { const u = (i - .5) * w, v = (j - .5) * h; return e === "z" ? [cx + u * s, cy + v, cz] : e === "x" ? [cx, cy + v, cz - u * s] : [cx + u, cy, cz - v * s]; }, n, ns, nt, o);
    },
    // Caixa pelos cantos. faces: quais fazer ("x X y Y z Z": minúscula é o lado de menor valor). frente: uv da face +z
    caixa(m, x0, x1, y0, y1, z0, z1, { faces = "xXyYzZ", oclui = false, frente = null, sub = .5, ...o } = {}) {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mz = (z0 + z1) / 2, w = x1 - x0, h = y1 - y0, d = z1 - z0; o.sub = sub;
      const liso = frente ? { ...o, uv: [frente[0] + .002, frente[1] + .002, frente[0] + .004, frente[1] + .004] } : o; // as outras faces pegam só a cor do canto da figura
      if (faces.includes("Z")) a.folha(m, "+z", mx, my, z1, w, h, frente ? { ...o, uv: frente } : o); if (faces.includes("z")) a.folha(m, "-z", mx, my, z0, w, h, liso);
      if (faces.includes("X")) a.folha(m, "+x", x1, my, mz, d, h, liso); if (faces.includes("x")) a.folha(m, "-x", x0, my, mz, d, h, liso);
      if (faces.includes("Y")) a.folha(m, "+y", mx, y1, mz, w, d, liso); if (faces.includes("y")) a.folha(m, "-y", mx, y0, mz, w, d, liso);
      if (oclui) caixas.push([x0, x1, y0, y1, z0, z1]);
    },
    // Qualquer geometria, posta por uma matriz. Se ela já traz cor no vértice, vale a dela
    geo(m, g, matriz, { cor = 0xffffff, luz = 1, ganho = 1 } = {}) {
      const L = lote(m), b = L.p.length / 3, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, K = g.attributes.color, c = _c.set(cor).multiplyScalar(ganho).clone(); _nm.getNormalMatrix(matriz);
      for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i).applyMatrix4(matriz); _n.fromBufferAttribute(N, i).applyMatrix3(_nm).normalize(); vertice(L, _v.x, _v.y, _v.z, _n.x, _n.y, _n.z, U ? U.getX(i) : 0, U ? U.getY(i) : 0, K ? _k.fromBufferAttribute(K, i).multiply(c) : c, luz); }
      if (g.index) for (let i = 0; i < g.index.count; i++) L.i.push(b + g.index.getX(i)); else for (let i = 0; i < P.count; i++) L.i.push(b + i);
    },
    cano(m, p, q, r, o = {}, lados = 8) {
      const A = new THREE.Vector3(...p), d = new THREE.Vector3(...q).sub(A), c = d.length();
      a.geo(m, new THREE.CylinderGeometry(r, r, c, lados, Math.max(1, Math.round(c / .6)), true), new THREE.Matrix4().compose(A.addScaledVector(d, .5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), new THREE.Vector3(1, 1, 1)), o);
    },
    // Calcula a luz e põe as malhas na cena. Devolve o grupo.
    fechar(cena) {
      const g = new THREE.Group();
      for (const [m, L] of lotes) {
        for (let i = 0; i < L.k.length; i++) {
          if (L.k[i] === 2) continue;
          const x = L.p[i * 3], y = L.p[i * 3 + 1], z = L.p[i * 3 + 2], nx = L.n[i * 3], ny = L.n[i * 3 + 1], nz = L.n[i * 3 + 2], sombra = !L.k[i];
          const ab = sombra ? ceuAberto(caixas, x, y, z, nx, ny, nz, alcance) : .72 + .22 * ny; let r = amb.r * ab, v = amb.g * ab, b = amb.b * ab;
          for (const l of ls) {
            const dx = l.x - x, dy = l.y - y, dz = l.z - z, d = Math.hypot(dx, dy, dz) || 1e-3, cos = (dx * nx + dy * ny + dz * nz) / d; if (cos <= 0) continue;
            const f = cos / (d * d + .35); if (l.c.r * f < .004) continue;
            const k = sombra && atinge(caixas, x + nx * .012, y + ny * .012, z + nz * .012, dx / d, dy / d, dz / d, d) < .98 ? .12 : 1;
            r += l.c.r * f * k; v += l.c.g * f * k; b += l.c.b * f * k;
          }
          L.c[i * 3] *= r; L.c[i * 3 + 1] *= v; L.c[i * 3 + 2] *= b;
        }
        const geo = new THREE.BufferGeometry(), at = (n, l, t) => geo.setAttribute(n, new THREE.Float32BufferAttribute(l, t));
        at("position", L.p, 3); at("normal", L.n, 3); at("uv", L.u, 2); at("color", L.c, 3); geo.setIndex(L.i);
        const o = new THREE.Mesh(geo, m); if (m.transparent) o.renderOrder = 1; g.add(o);
      }
      lotes.clear(); cena.add(g); return g;
    },
  };
  return a;
}

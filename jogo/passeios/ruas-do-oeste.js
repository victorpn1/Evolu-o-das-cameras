// As duas entradas do oeste do Sensō-ji: ruas que se abrem em V até a galeria Nishi-sandō (ao norte) e a Okuyama Omairi-michi (ao sul).
// Contornos em [x, z], tirados do mapa e do modelo 3D oficial de Tóquio (PLATEAU), já nos eixos de sensoji.js.
export const NORTE = [[-33, -8.2], [-50, -9.3], [-60, -12.9], [-72, -18.3], [-79, -20.6], [-98, -24.6], [-137.6, -27.4], [-134.2, -13.4], [-130.4, -13.8], [-130.4, -18], [-100, -15.8], [-93.4, -13.9], [-68, -7.2], [-46.4, -2.1], [-40, -1], [-33, -1]];
export const SUL = [[-33, 2.6], [-99.6, 2.6], [-119, 8.8], [-131, 12.4], [-143, 15.8], [-143, 25.4], [-119, 18], [-109.4, 14.4], [-33, 14.4]];
// a beira de cima da rua do norte, onde o jardim acaba
export const beiraNorte = (x) => { for (let i = 1; i < 7; i++) { const [a, c] = NORTE[i - 1], [b, d] = NORTE[i]; if (x <= a && x >= b) return c + (d - c) * (x - a) / (b - a); } return x > -33 ? -8.2 : -27.4; };
export function dentroDe(pts, x, z) { let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, e] = pts[j]; if (b > z !== e > z && x < (c - a) * (z - b) / (e - b) + a) d = !d; } return d; }
export function ateABeira(pts, x, z) { let d = 1e9; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[j], [c, e] = pts[i], vx = c - a, vz = e - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz))); d = Math.min(d, Math.hypot(x - a - vx * t, z - b - vz * t)); } return d; }
export const naRuaDoOeste = (x, z) => dentroDe(NORTE, x, z) || dentroDe(SUL, x, z);
// onde as árvores e as moitas soltas dão lugar ao que é desenhado à mão: as ruas e os canteiros delas, o pé da escada do oeste, o quadro de avisos e o parque
export const limpa = (x, z) => x < -33 && z > beiraNorte(x) - .3 && z < 15 || x < -79 && z > -56 && z < 30 || x > -35 && x < -26 && z > -43 && z < -31 || x > -28.2 && x < -8 && z > -60 && z < -9 || x > 50 && z > 98 && z < 124;

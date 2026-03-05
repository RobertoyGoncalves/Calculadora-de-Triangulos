// ---------- Utilitários matemáticos ----------

// Calcula distância entre dois pontos (x1,y1) e (x2,y2)
function distance(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

// Verifica a desigualdade triangular para três lados
function formsTriangleBySides(a, b, c) {
  return a + b > c && a + c > b && b + c > a;
}

// Classificação por lados
function classifyBySides(a, b, c) {
  const eps = 1e-6;
  if (Math.abs(a - b) < eps && Math.abs(b - c) < eps) {
    return "Equilátero";
  }
  if (Math.abs(a - b) < eps || Math.abs(b - c) < eps || Math.abs(a - c) < eps) {
    return "Isósceles";
  }
  return "Escaleno";
}

// Calcula ângulos em graus a partir de três lados usando Lei dos Cossenos
// Retorna objeto {A,B,C}
function anglesFromSides(a, b, c) {
  const toDeg = (rad) => (rad * 180) / Math.PI;

  // Protege contra divisões por zero e erros numéricos
  function angle(opposite, side1, side2) {
    const denom = 2 * side1 * side2;
    if (denom === 0) return 0;

    let cosValue =
      (side1 * side1 + side2 * side2 - opposite * opposite) / denom;
    // Corrige possíveis pequenas imprecisões (ex: 1.00000002)
    cosValue = Math.min(1, Math.max(-1, cosValue));
    return toDeg(Math.acos(cosValue));
  }

  const A = angle(a, b, c);
  const B = angle(b, a, c);
  const C = angle(c, a, b);
  return { A, B, C };
}

// Classificação por ângulos usando medidas em graus
function classifyByAngles(A, B, C) {
  const eps = 1e-6;
  if (A <= 0 || B <= 0 || C <= 0) return "Inválido";

  if (
    Math.abs(A - 90) < eps ||
    Math.abs(B - 90) < eps ||
    Math.abs(C - 90) < eps
  ) {
    return "Retângulo";
  }
  if (A > 90 || B > 90 || C > 90) {
    return "Obtusângulo";
  }
  if (A < 90 && B < 90 && C < 90) {
    return "Acutângulo";
  }
  return "Inválido";
}

// Área pelo semiperímetro (fórmula de Heron)
function areaHeron(a, b, c) {
  const s = (a + b + c) / 2;
  const areaSquared = s * (s - a) * (s - b) * (s - c);
  if (areaSquared <= 0) return 0;
  return Math.sqrt(areaSquared);
}

// ---------- Cálculo para cada modo ----------

// Modo Lados: pega os lados e já retorna tudo
function handleSidesMode() {
  const a = parseFloat(document.getElementById("sideA").value);
  const b = parseFloat(document.getElementById("sideB").value);
  const c = parseFloat(document.getElementById("sideC").value);

  if (![a, b, c].every((v) => v > 0 && Number.isFinite(v))) {
    throw new Error("Preencha todos os lados com valores positivos.");
  }

  if (!formsTriangleBySides(a, b, c)) {
    return { forms: false, reason: "Essas medidas não formam um triângulo." };
  }

  const angles = anglesFromSides(a, b, c);
  const sideType = classifyBySides(a, b, c);
  const angleType = classifyByAngles(angles.A, angles.B, angles.C);
  const perimeter = a + b + c;
  const area = areaHeron(a, b, c);

  // Geração de coordenadas proporcionais para desenhar
  const coordinates = generateCoordinatesFromSides(a, b, c);

  return {
    forms: true,
    sides: { AB: a, BC: b, CA: c },
    angles,
    sideType,
    angleType,
    perimeter,
    area,
    coordinates,
  };
}

// Modo Pontos: verifica determinante, calcula lados e ângulos
function handlePointsMode() {
  const ax = parseFloat(document.getElementById("ax").value);
  const ay = parseFloat(document.getElementById("ay").value);
  const bx = parseFloat(document.getElementById("bx").value);
  const by = parseFloat(document.getElementById("by").value);
  const cx = parseFloat(document.getElementById("cx").value);
  const cy = parseFloat(document.getElementById("cy").value);

  const values = [ax, ay, bx, by, cx, cy];
  if (!values.every((v) => Number.isFinite(v))) {
    throw new Error("Preencha todos os campos dos pontos cartesianos.");
  }

  // Determinante para verificar colinearidade:
  // det = x1(y2 − y3) + x2(y3 − y1) + x3(y1 − y2)
  const det = ax * (by - cy) + bx * (cy - ay) + cx * (ay - by);

  if (Math.abs(det) < 1e-9) {
    return { forms: false, reason: "Os pontos são colineares e não formam triângulo." };
  }

  // Lados pela distância entre pontos
  const AB = distance(ax, ay, bx, by);
  const BC = distance(bx, by, cx, cy);
  const CA = distance(cx, cy, ax, ay);

  if (!formsTriangleBySides(AB, BC, CA)) {
    return { forms: false, reason: "As distâncias entre os pontos não formam um triângulo." };
  }

  const angles = anglesFromSides(AB, BC, CA);
  const sideType = classifyBySides(AB, BC, CA);
  const angleType = classifyByAngles(angles.A, angles.B, angles.C);
  const perimeter = AB + BC + CA;
  const area = areaHeron(AB, BC, CA);

  return {
    forms: true,
    sides: { AB, BC, CA },
    angles,
    sideType,
    angleType,
    perimeter,
    area,
    coordinates: { A: { x: ax, y: ay }, B: { x: bx, y: by }, C: { x: cx, y: cy } },
  };
}

// Modo Ângulos: aqui só validamos ângulos e desenhamos um triângulo qualquer proporcional
function handleAnglesMode() {
  const A = parseFloat(document.getElementById("angleA").value);
  const B = parseFloat(document.getElementById("angleB").value);
  const C = parseFloat(document.getElementById("angleC").value);

  if (![A, B, C].every((v) => v > 0 && Number.isFinite(v))) {
    throw new Error("Informe três ângulos positivos.");
  }

  const sum = A + B + C;
  if (Math.abs(sum - 180) > 1e-6) {
    return { forms: false, reason: "A soma dos ângulos deve ser 180°." };
  }

  const angleType = classifyByAngles(A, B, C);

  // Para desenhar algo proporcional, assumimos lado BC = 1
  // e calculamos os outros pela Lei dos Senos:
  // a/sin(A) = b/sin(B) = c/sin(C)
  const toRad = (deg) => (deg * Math.PI) / 180;
  const k = 1 / Math.sin(toRad(A)); // vamos fazer AB = 1, então k = a/sin(A) com a=1
  const b = k * Math.sin(toRad(B)); // AC
  const c = k * Math.sin(toRad(C)); // BC

  // Reaproveitamos funções para lados
  const sides = { AB: 1, BC: c, CA: b };
  const sideType = classifyBySides(sides.AB, sides.BC, sides.CA);
  const perimeter = sides.AB + sides.BC + sides.CA;
  const area = areaHeron(sides.AB, sides.BC, sides.CA);

  // Coordenadas com base nesses lados
  const coordinates = generateCoordinatesFromSides(
    sides.AB,
    sides.BC,
    sides.CA
  );

  return {
    forms: true,
    sides,
    angles: { A, B, C },
    sideType,
    angleType,
    perimeter,
    area,
    coordinates,
  };
}

// ---------- Geração de coordenadas a partir dos lados ----------

// Convenção: lado AB = a, BC = b, CA = c
// Colocamos A na origem (0,0) e B no eixo x (a,0).
// Para achar C = (cx, cy), usamos:
/// cx = (a^2 + c^2 - b^2) / (2a)  (projeção de C sobre o eixo x)
/// cy = sqrt(c^2 - cx^2)
function generateCoordinatesFromSides(a, b, c) {
  const eps = 1e-6;
  if (a <= eps || b <= eps || c <= eps) {
    return {
      A: { x: 0, y: 0 },
      B: { x: a, y: 0 },
      C: { x: 0, y: 0 },
    };
  }

  const cx = (a * a + c * c - b * b) / (2 * a);
  let cySquared = c * c - cx * cx;
  if (cySquared < 0) cySquared = 0;
  const cy = Math.sqrt(cySquared);

  return {
    A: { x: 0, y: 0 },
    B: { x: a, y: 0 },
    C: { x: cx, y: cy },
  };
}

// ---------- Desenho no canvas ----------

function drawTriangle(coordinates) {
  const canvas = document.getElementById("triangleCanvas");
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!coordinates) return;

  const pts = [coordinates.A, coordinates.B, coordinates.C];

  // Descobre limites para escalar
  let minX = Math.min(pts[0].x, pts[1].x, pts[2].x);
  let maxX = Math.max(pts[0].x, pts[1].x, pts[2].x);
  let minY = Math.min(pts[0].y, pts[1].y, pts[2].y);
  let maxY = Math.max(pts[0].y, pts[1].y, pts[2].y);

  const width = maxX - minX || 1;
  const height = maxY - minY || 1;

  const padding = 40;
  const availableWidth = canvas.width - 2 * padding;
  const availableHeight = canvas.height - 2 * padding;

  const scale = Math.min(
    availableWidth / width,
    availableHeight / height
  );

  // Função para transformar coordenadas matemáticas (x,y) -> canvas (cx,cy)
  function toCanvas(p) {
    const x = padding + (p.x - minX) * scale;
    // Invertendo o eixo y para que o sentido "para cima" fique positivo
    const y = canvas.height - padding - (p.y - minY) * scale;
    return { x, y };
  }

  const A = toCanvas(coordinates.A);
  const B = toCanvas(coordinates.B);
  const C = toCanvas(coordinates.C);

  // Área preenchida
  ctx.beginPath();
  ctx.moveTo(A.x, A.y);
  ctx.lineTo(B.x, B.y);
  ctx.lineTo(C.x, C.y);
  ctx.closePath();
  const gradient = ctx.createLinearGradient(A.x, A.y, C.x, C.y);
  gradient.addColorStop(0, "rgba(37,99,235,0.15)");
  gradient.addColorStop(1, "rgba(129,140,248,0.25)");
  ctx.fillStyle = gradient;
  ctx.fill();

  // Bordas
  ctx.strokeStyle = "#1d4ed8";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Pontos
  ctx.fillStyle = "#1d4ed8";
  [A, B, C].forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Rótulos dos vértices
  ctx.font = "13px Inter, system-ui";
  ctx.fillStyle = "#111827";
  ctx.fillText("A", A.x - 12, A.y + 16);
  ctx.fillText("B", B.x + 6, B.y + 16);
  ctx.fillText("C", C.x + 6, C.y - 8);
}

// ---------- UI: troca de abas e cálculo ----------

const tabs = document.querySelectorAll(".tab-button");
const inputGroups = document.querySelectorAll(".inputs-group");
const errorMessageEl = document.getElementById("error-message");
const resultSummaryEl = document.getElementById("result-summary");
const resultDetailsEl = document.getElementById("result-details");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const mode = tab.dataset.mode;

    tabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");

    inputGroups.forEach((group) => {
      group.classList.toggle("hidden", group.dataset.mode !== mode);
    });

    // Limpa mensagens e resultados quando muda de modo
    errorMessageEl.classList.add("hidden");
    resultSummaryEl.textContent = "";
    resultDetailsEl.classList.add("hidden");
    drawTriangle(null);
  });
});

// Clique no botão principal
document.getElementById("calculateBtn").addEventListener("click", () => {
  const activeMode = document
    .querySelector(".tab-button.active")
    .dataset.mode;

  errorMessageEl.classList.add("hidden");
  resultDetailsEl.classList.add("hidden");

  try {
    let result;
    if (activeMode === "sides") {
      result = handleSidesMode();
    } else if (activeMode === "points") {
      result = handlePointsMode();
    } else {
      result = handleAnglesMode();
    }

    if (!result.forms) {
      resultSummaryEl.innerHTML =
        '<span class="result-bad">Não forma um triângulo.</span>';
      errorMessageEl.textContent = result.reason || "";
      errorMessageEl.classList.remove("hidden");
      drawTriangle(null);
      return;
    }

    // Atualiza resumo
    resultSummaryEl.innerHTML =
      '<span class="result-ok">Forma um triângulo.</span>';

    // Atualiza detalhes
    document.getElementById("type-sides").textContent = result.sideType;
    document.getElementById("type-angles").textContent = result.angleType;

    // Lados
    document.getElementById("side-ab").textContent = result.sides.AB
      .toFixed(2)
      .replace(".", ",");
    document.getElementById("side-bc").textContent = result.sides.BC
      .toFixed(2)
      .replace(".", ",");
    document.getElementById("side-ca").textContent = result.sides.CA
      .toFixed(2)
      .replace(".", ",");

    // Ângulos
    document.getElementById("angle-a").textContent = result.angles.A
      .toFixed(2)
      .replace(".", ",");
    document.getElementById("angle-b").textContent = result.angles.B
      .toFixed(2)
      .replace(".", ",");
    document.getElementById("angle-c").textContent = result.angles.C
      .toFixed(2)
      .replace(".", ",");

    // Perímetro e área
    document.getElementById("perimeter").textContent = result.perimeter
      .toFixed(2)
      .replace(".", ",");
    document.getElementById("area").textContent = result.area
      .toFixed(2)
      .replace(".", ",");

    resultDetailsEl.classList.remove("hidden");

    // Desenha triângulo
    drawTriangle(result.coordinates);
  } catch (err) {
    errorMessageEl.textContent = err.message;
    errorMessageEl.classList.remove("hidden");
    resultSummaryEl.textContent = "";
    resultDetailsEl.classList.add("hidden");
    drawTriangle(null);
  }
});

// Desenha um pequeno triângulo inicial para a tela não ficar vazia
drawTriangle(
  generateCoordinatesFromSides(3, 4, 5)
);

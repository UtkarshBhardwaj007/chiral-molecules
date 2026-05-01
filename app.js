"use strict";

const molecules = [
  {
    name: "Lactic acid",
    formula: "CH3-CH(OH)-CO2H",
    center: "C*",
    reason:
      "The middle carbon is attached to four different groups: H, OH, CH3, and CO2H. A tetrahedral atom with four different groups has a handed arrangement, so its mirror image is a different enantiomer.",
    mirror:
      "Same bonds and same formula, opposite 3D arrangement around the chiral carbon.",
    groups: [
      { label: "OH", color: "#d4473f", text: "#ffffff" },
      { label: "H", color: "#f8fafc", text: "#1d2228" },
      { label: "CH3", color: "#2f6fb6", text: "#ffffff" },
      { label: "CO2H", color: "#7b4db1", text: "#ffffff" }
    ]
  },
  {
    name: "Alanine",
    formula: "CH3-CH(NH2)-CO2H",
    center: "alpha C*",
    reason:
      "Alanine's alpha carbon is bonded to NH2, H, CH3, and CO2H. Because all four substituents are different, the molecule can exist as left- and right-handed enantiomers.",
    mirror:
      "The amino acid keeps the same connectivity, but the groups point around the alpha carbon in the opposite handed order.",
    groups: [
      { label: "NH2", color: "#2457a6", text: "#ffffff" },
      { label: "H", color: "#f8fafc", text: "#1d2228" },
      { label: "CH3", color: "#2f8f5b", text: "#ffffff" },
      { label: "CO2H", color: "#ba4a44", text: "#ffffff" }
    ]
  },
  {
    name: "2-butanol",
    formula: "CH3-CH(OH)-CH2CH3",
    center: "C-2*",
    reason:
      "Carbon 2 is tetrahedral and bonded to OH, H, CH3, and CH2CH3. The methyl and ethyl groups are not the same, so the carbon has four different attachments.",
    mirror:
      "The mirror form has the same alcohol group and carbon chain, but it cannot be rotated to match the original.",
    groups: [
      { label: "OH", color: "#d4473f", text: "#ffffff" },
      { label: "H", color: "#f8fafc", text: "#1d2228" },
      { label: "CH3", color: "#2f6fb6", text: "#ffffff" },
      { label: "CH2CH3", color: "#c2811a", text: "#1d2228" }
    ]
  },
  {
    name: "Bromochlorofluoromethane",
    formula: "CHBrClF",
    center: "C*",
    reason:
      "The carbon is bonded to four different atoms: H, F, Cl, and Br. That makes a clear single stereocenter and a pair of mirror-image enantiomers.",
    mirror:
      "The reflected molecule still has H, F, Cl, and Br attached, but the spatial order is reversed.",
    groups: [
      { label: "F", color: "#d0b51d", text: "#1d2228" },
      { label: "H", color: "#f8fafc", text: "#1d2228" },
      { label: "Cl", color: "#15946d", text: "#ffffff" },
      { label: "Br", color: "#8f4b2f", text: "#ffffff" }
    ]
  }
];

const baseDirections = [
  normalize({ x: 1, y: 1, z: 1 }),
  normalize({ x: -1, y: -1, z: 1 }),
  normalize({ x: -1, y: 1, z: -1 }),
  normalize({ x: 1, y: -1, z: -1 })
];

const state = {
  selected: 0,
  mode: "mirror",
  playing: true,
  speed: 0.85,
  time: 0,
  lastFrame: 0,
  manualYaw: 0,
  manualPitch: 0,
  dragging: false,
  dragX: 0,
  dragY: 0
};

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const moleculeList = document.getElementById("moleculeList");
const moleculeTitle = document.getElementById("moleculeTitle");
const sceneCaption = document.getElementById("sceneCaption");
const sceneKicker = document.getElementById("sceneKicker");
const statusText = document.getElementById("statusText");
const reasonText = document.getElementById("reasonText");
const centerText = document.getElementById("centerText");
const groupsText = document.getElementById("groupsText");
const mirrorText = document.getElementById("mirrorText");
const playPause = document.getElementById("playPause");
const speedControl = document.getElementById("speedControl");

buildMoleculeList();
bindControls();
resizeCanvas();
syncText();
requestAnimationFrame(animate);

function buildMoleculeList() {
  moleculeList.innerHTML = "";
  molecules.forEach((molecule, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "molecule-option";
    button.dataset.index = String(index);

    const label = document.createElement("span");
    label.innerHTML = `<span class="molecule-name">${molecule.name}</span><span class="molecule-formula">${molecule.formula}</span>`;

    const swatches = document.createElement("span");
    swatches.className = "swatch-row";
    molecule.groups.forEach((group) => {
      const swatch = document.createElement("span");
      swatch.className = "swatch";
      swatch.style.backgroundColor = group.color;
      swatch.title = group.label;
      swatches.appendChild(swatch);
    });

    button.append(label, swatches);
    button.addEventListener("click", () => {
      state.selected = index;
      state.time = 0;
      syncText();
    });
    moleculeList.appendChild(button);
  });
}

function bindControls() {
  window.addEventListener("resize", resizeCanvas);

  playPause.addEventListener("click", () => {
    state.playing = !state.playing;
    playPause.textContent = state.playing ? "||" : ">";
    playPause.title = state.playing ? "Pause animation" : "Play animation";
    playPause.setAttribute("aria-label", playPause.title);
  });

  speedControl.addEventListener("input", () => {
    state.speed = Number(speedControl.value);
  });

  document.querySelectorAll(".mode-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.mode = button.dataset.mode;
      syncText();
    });
  });

  canvas.addEventListener("pointerdown", (event) => {
    state.dragging = true;
    state.dragX = event.clientX;
    state.dragY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!state.dragging) {
      return;
    }
    const dx = event.clientX - state.dragX;
    const dy = event.clientY - state.dragY;
    state.manualYaw += dx * 0.008;
    state.manualPitch = clamp(state.manualPitch + dy * 0.006, -0.9, 0.9);
    state.dragX = event.clientX;
    state.dragY = event.clientY;
  });

  canvas.addEventListener("pointerup", (event) => {
    state.dragging = false;
    canvas.releasePointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointercancel", () => {
    state.dragging = false;
  });
}

function syncText() {
  const molecule = molecules[state.selected];
  document.querySelectorAll(".molecule-option").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.index) === state.selected);
  });
  document.querySelectorAll(".mode-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === state.mode);
  });

  moleculeTitle.textContent = molecule.name;
  reasonText.textContent = molecule.reason;
  centerText.textContent = molecule.center;
  groupsText.textContent = molecule.groups.map((group) => group.label).join(", ");
  mirrorText.textContent = molecule.mirror;

  if (state.mode === "mirror") {
    sceneKicker.textContent = "Mirror image pair";
    sceneCaption.textContent =
      `${molecule.formula}: the molecule and its reflected copy have the same atoms, but opposite handedness.`;
    statusText.textContent =
      "Watch the labels around the central carbon. The mirror image reverses their 3D order.";
  } else {
    sceneKicker.textContent = "Overlay test";
    sceneCaption.textContent =
      "The transparent mirror copy is placed over the original. A chiral molecule cannot make every labeled group line up at once.";
    statusText.textContent =
      "If all four groups are different, rotation cannot turn the mirror image into the original.";
  }
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function animate(now) {
  if (!state.lastFrame) {
    state.lastFrame = now;
  }
  const delta = Math.min(60, now - state.lastFrame) / 1000;
  state.lastFrame = now;
  if (state.playing) {
    state.time += delta * state.speed;
  }
  drawScene();
  requestAnimationFrame(animate);
}

function drawScene() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  ctx.clearRect(0, 0, width, height);

  const molecule = molecules[state.selected];
  const compact = width < 760;
  const narrow = width < 520;
  const baseScale = clamp(Math.min(width, height) * (narrow ? 0.095 : compact ? 0.17 : 0.18), narrow ? 36 : 70, narrow ? 42 : 146);
  const centerY = compact ? height * 0.6 : height * 0.58;
  const yaw = state.time * 1.05 + state.manualYaw;
  const pitch = -0.42 + Math.sin(state.time * 0.7) * 0.13 + state.manualPitch;
  const roll = Math.sin(state.time * 0.45) * 0.12;

  drawSoftFloor(width, height, centerY, baseScale);

  if (state.mode === "mirror") {
    const gap = narrow ? width * 0.11 : compact ? width * 0.27 : Math.min(width * 0.23, 245);
    const leftCenter = { x: width / 2 - gap, y: centerY };
    const rightCenter = { x: width / 2 + gap, y: centerY };
    drawMirrorPlane(width / 2, height, state.time);
    drawReflectionLines(leftCenter, rightCenter, centerY, baseScale);
    drawMolecule(molecule, leftCenter, baseScale, {
      chirality: 1,
      yaw,
      pitch,
      roll,
      opacity: 1,
      bondStyle: "solid",
      label: "original"
    });
    drawMolecule(molecule, rightCenter, baseScale, {
      chirality: -1,
      yaw,
      pitch,
      roll,
      opacity: 1,
      bondStyle: "solid",
      label: "mirror image"
    });
    if (!narrow) {
      drawUnderLabel(leftCenter.x, centerY + baseScale * 1.62, "original");
      drawUnderLabel(rightCenter.x, centerY + baseScale * 1.62, "mirror image");
    }
  } else {
    const center = { x: width / 2, y: centerY };
    const mirrorYaw = yaw + Math.PI + Math.sin(state.time * 1.1) * 0.42;
    const mirrorPitch = pitch * -0.85;
    const original = getMoleculeGeometry(molecule, center, baseScale, {
      chirality: 1,
      yaw,
      pitch,
      roll
    });
    const reflected = getMoleculeGeometry(molecule, center, baseScale, {
      chirality: -1,
      yaw: mirrorYaw,
      pitch: mirrorPitch,
      roll: -roll * 0.7
    });
    drawMismatchLinks(original, reflected);
    drawGeometry(original, { opacity: 1, bondStyle: "solid", label: "original" });
    drawGeometry(reflected, { opacity: 0.52, bondStyle: "dashed", label: "mirror copy" });
    drawUnderLabel(center.x, centerY + baseScale * 1.68, "overlay: original plus mirror copy");
  }
}

function drawSoftFloor(width, height, centerY, scale) {
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(width / 2, centerY + scale * 1.27, Math.min(width * 0.34, scale * 3.8), scale * 0.33, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMirrorPlane(x, height, time) {
  const top = height < 620 ? 172 : Math.max(210, height * 0.22);
  const bottom = Math.min(height - 88, height * 0.83);
  ctx.save();
  ctx.fillStyle = "rgba(13, 124, 116, 0.11)";
  ctx.fillRect(x - 8, top, 16, bottom - top);
  ctx.strokeStyle = "rgba(13, 124, 116, 0.48)";
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 10]);
  ctx.lineDashOffset = -time * 18;
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.lineTo(x, bottom);
  ctx.stroke();
  ctx.setLineDash([]);
  drawCanvasChip("mirror plane", x, top - 18, "#0d7c74", "#ffffff", 0.95);
  ctx.restore();
}

function drawReflectionLines(leftCenter, rightCenter, centerY, scale) {
  ctx.save();
  ctx.strokeStyle = "rgba(13, 124, 116, 0.26)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 8]);
  [-0.68, 0, 0.68].forEach((offset) => {
    const y = centerY + offset * scale;
    ctx.beginPath();
    ctx.moveTo(leftCenter.x + scale * 0.62, y);
    ctx.lineTo(rightCenter.x - scale * 0.62, y);
    ctx.stroke();
  });
  ctx.restore();
}

function drawMolecule(molecule, center, scale, options) {
  const geometry = getMoleculeGeometry(molecule, center, scale, options);
  drawGeometry(geometry, options);
}

function getMoleculeGeometry(molecule, center, scale, options) {
  const central = project({ x: 0, y: 0, z: 0 }, center, scale);
  const atoms = [
    {
      kind: "atom",
      label: options.label || "central carbon",
      atomText: "C*",
      chipText: "",
      color: "#20252a",
      text: "#ffffff",
      pos: central,
      radius: 18,
      z: 0
    }
  ];
  const bonds = [];

  molecule.groups.forEach((group, index) => {
    const point = mul(baseDirections[index], 1.38);
    const mirrored = options.chirality === -1 ? { x: -point.x, y: point.y, z: point.z } : point;
    const rotated = rotate3d(mirrored, options.pitch, options.yaw, options.roll);
    const endpoint = project(rotated, center, scale);
    const screenVector = normalize2d({
      x: endpoint.x - central.x,
      y: endpoint.y - central.y
    });

    bonds.push({
      from: central,
      to: endpoint,
      color: group.color,
      z: rotated.z / 2,
      width: clamp(5 + endpoint.depth * 2.4, 4.5, 8)
    });

    atoms.push({
      kind: "group",
      label: group.label,
      atomText: shortAtomLabel(group.label),
      chipText: group.label,
      color: group.color,
      text: group.text,
      pos: endpoint,
      labelVector: screenVector,
      radius: clamp(14 + endpoint.depth * 5, 13, 22),
      z: rotated.z,
      index
    });
  });

  return { atoms, bonds, center, scale };
}

function drawGeometry(geometry, options) {
  const opacity = options.opacity ?? 1;
  const bondStyle = options.bondStyle || "solid";
  const parts = [
    ...geometry.bonds.map((bond) => ({ type: "bond", z: bond.z, data: bond })),
    ...geometry.atoms.map((atom) => ({ type: "atom", z: atom.z, data: atom }))
  ].sort((a, b) => a.z - b.z);

  parts.forEach((part) => {
    if (part.type === "bond") {
      drawBond(part.data, opacity, bondStyle);
    } else {
      drawAtom(part.data, opacity);
    }
  });

  geometry.atoms
    .filter((atom) => atom.kind === "group")
    .sort((a, b) => a.z - b.z)
    .forEach((atom) => drawGroupChip(atom, opacity));
}

function drawBond(bond, opacity, style) {
  ctx.save();
  ctx.globalAlpha = opacity * 0.86;
  ctx.lineCap = "round";
  ctx.lineWidth = bond.width;
  ctx.strokeStyle = bond.color;
  if (style === "dashed") {
    ctx.setLineDash([8, 7]);
  }
  ctx.beginPath();
  ctx.moveTo(bond.from.x, bond.from.y);
  ctx.lineTo(bond.to.x, bond.to.y);
  ctx.stroke();
  ctx.restore();
}

function drawAtom(atom, opacity) {
  const radius = atom.radius;
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.shadowColor = "rgba(29, 34, 40, 0.25)";
  ctx.shadowBlur = 13;
  ctx.shadowOffsetY = 5;

  const gradient = ctx.createRadialGradient(
    atom.pos.x - radius * 0.35,
    atom.pos.y - radius * 0.42,
    radius * 0.18,
    atom.pos.x,
    atom.pos.y,
    radius
  );
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.35, atom.color);
  gradient.addColorStop(1, shade(atom.color, -26));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(atom.pos.x, atom.pos.y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = "rgba(29, 34, 40, 0.26)";
  ctx.stroke();

  ctx.fillStyle = atom.text;
  ctx.font = `800 ${atom.kind === "atom" ? 13 : 12}px Inter, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(atom.atomText, atom.pos.x, atom.pos.y + 0.5);
  ctx.restore();
}

function drawGroupChip(atom, opacity) {
  if (canvas.clientWidth < 520 && atom.chipText === "H") {
    return;
  }
  const distance = atom.radius + (canvas.clientWidth < 520 ? 16 : 22);
  const x = atom.pos.x + atom.labelVector.x * distance;
  const y = atom.pos.y + atom.labelVector.y * distance;
  drawCanvasChip(atom.chipText, x, y, atom.color, atom.text, opacity);
}

function drawCanvasChip(text, x, y, color, textColor, opacity) {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.font = "800 13px Inter, system-ui, sans-serif";
  const paddingX = 9;
  const width = Math.ceil(ctx.measureText(text).width) + paddingX * 2;
  const height = 26;
  const clampedX = clamp(x, width / 2 + 10, canvas.clientWidth - width / 2 - 10);
  const clampedY = clamp(y, height / 2 + 10, canvas.clientHeight - height / 2 - 10);

  roundedRect(clampedX - width / 2, clampedY - height / 2, width, height, 8);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(29, 34, 40, 0.18)";
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, clampedX, clampedY + 0.5);
  ctx.restore();
}

function drawMismatchLinks(original, reflected) {
  const originalGroups = original.atoms.filter((atom) => atom.kind === "group");
  const reflectedGroups = reflected.atoms.filter((atom) => atom.kind === "group");

  ctx.save();
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 7]);
  originalGroups.forEach((atom, index) => {
    const reflectedAtom = reflectedGroups[index];
    const distance = Math.hypot(atom.pos.x - reflectedAtom.pos.x, atom.pos.y - reflectedAtom.pos.y);
    if (distance < 24) {
      return;
    }
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = atom.color;
    ctx.beginPath();
    ctx.moveTo(atom.pos.x, atom.pos.y);
    ctx.lineTo(reflectedAtom.pos.x, reflectedAtom.pos.y);
    ctx.stroke();
  });
  ctx.restore();
}

function drawUnderLabel(x, y, text) {
  ctx.save();
  ctx.font = "800 13px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const width = Math.ceil(ctx.measureText(text).width) + 26;
  const height = 30;
  roundedRect(x - width / 2, y - height / 2, width, height, 8);
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.fill();
  ctx.strokeStyle = "rgba(29, 34, 40, 0.13)";
  ctx.stroke();
  ctx.fillStyle = "#303941";
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

function project(point, center, scale) {
  const camera = 4.4;
  const depth = camera / (camera - point.z);
  return {
    x: center.x + point.x * scale * depth,
    y: center.y - point.y * scale * depth,
    z: point.z,
    depth
  };
}

function rotate3d(point, pitch, yaw, roll) {
  const cosy = Math.cos(yaw);
  const siny = Math.sin(yaw);
  const cosx = Math.cos(pitch);
  const sinx = Math.sin(pitch);
  const cosz = Math.cos(roll);
  const sinz = Math.sin(roll);

  let x = point.x * cosy + point.z * siny;
  let z = -point.x * siny + point.z * cosy;
  let y = point.y;

  const y2 = y * cosx - z * sinx;
  const z2 = y * sinx + z * cosx;
  y = y2;
  z = z2;

  const x3 = x * cosz - y * sinz;
  const y3 = x * sinz + y * cosz;
  x = x3;
  y = y3;

  return { x, y, z };
}

function shortAtomLabel(label) {
  if (label.startsWith("C")) {
    return "C";
  }
  if (label.startsWith("N")) {
    return "N";
  }
  if (label.startsWith("O")) {
    return "O";
  }
  return label.length <= 2 ? label : label.slice(0, 2);
}

function normalize(vector) {
  const length = Math.hypot(vector.x, vector.y, vector.z) || 1;
  return { x: vector.x / length, y: vector.y / length, z: vector.z / length };
}

function normalize2d(vector) {
  const length = Math.hypot(vector.x, vector.y) || 1;
  return { x: vector.x / length, y: vector.y / length };
}

function mul(vector, amount) {
  return { x: vector.x * amount, y: vector.y * amount, z: vector.z * amount };
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function roundedRect(x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function shade(hex, amount) {
  const color = hex.replace("#", "");
  const channels = [0, 2, 4].map((start) => parseInt(color.slice(start, start + 2), 16));
  const shaded = channels.map((channel) => clamp(channel + amount, 0, 255));
  return `rgb(${shaded.join(",")})`;
}

/* Forester: relaxed 2.5D adventure prototype */

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const ui = {
  herbs: document.getElementById("herbs"),
  flowers: document.getElementById("flowers"),
  roots: document.getElementById("roots"),
  dust: document.getElementById("dust"),
  ores: document.getElementById("ores"),
  gems: document.getElementById("gems"),
  wood: document.getElementById("wood"),
  actionsPanel: document.getElementById("actionsPanel"),
  rowTinyBoost: document.getElementById("rowTinyBoost"),
  rowEntangle: document.getElementById("rowEntangle"),
  rowThorny: document.getElementById("rowThorny"),
  rowDustWind: document.getElementById("rowDustWind"),
  rowFleet: document.getElementById("rowFleet"),
  rowFleet2: document.getElementById("rowFleet2"),
  rowFleet3: document.getElementById("rowFleet3"),
  rowArcane: document.getElementById("rowArcane"),
  rowGatherer: document.getElementById("rowGatherer"),
  rowGatherer2: document.getElementById("rowGatherer2"),
  rowGatherer3: document.getElementById("rowGatherer3"),
  rowSmallHeal: document.getElementById("rowSmallHeal"),
  rowLargeHeal: document.getElementById("rowLargeHeal"),
  rowGreatHeal: document.getElementById("rowGreatHeal"),
  brewTinyBoost: document.getElementById("brewTinyBoost"),
  vialTinyBoost: document.getElementById("vialTinyBoost"),
  brewEntangle: document.getElementById("brewEntangle"),
  vialEntangle: document.getElementById("vialEntangle"),
  brewThorny: document.getElementById("brewThorny"),
  vialThorny: document.getElementById("vialThorny"),
  brewDustWind: document.getElementById("brewDustWind"),
  vialDustWind: document.getElementById("vialDustWind"),
  brewFleet: document.getElementById("brewFleet"),
  vialFleet: document.getElementById("vialFleet"),
  brewFleet2: document.getElementById("brewFleet2"),
  vialFleet2: document.getElementById("vialFleet2"),
  brewFleet3: document.getElementById("brewFleet3"),
  vialFleet3: document.getElementById("vialFleet3"),
  brewArcane: document.getElementById("brewArcane"),
  vialArcane: document.getElementById("vialArcane"),
  brewGatherer: document.getElementById("brewGatherer"),
  vialGatherer: document.getElementById("vialGatherer"),
  brewGatherer2: document.getElementById("brewGatherer2"),
  vialGatherer2: document.getElementById("vialGatherer2"),
  brewGatherer3: document.getElementById("brewGatherer3"),
  vialGatherer3: document.getElementById("vialGatherer3"),
  healSmall: document.getElementById("healSmall"),
  vialSmall: document.getElementById("vialSmall"),
  healLarge: document.getElementById("healLarge"),
  vialLarge: document.getElementById("vialLarge"),
  healGreat: document.getElementById("healGreat"),
  vialGreat: document.getElementById("vialGreat"),
  conjureCauldron: document.getElementById("conjureCauldron"),
  vialBar: document.getElementById("vialBar"),
  slotBolt: document.getElementById("slotBolt"),
  slotConjure: document.getElementById("slotConjure"),
  slotBuilder: document.getElementById("slotBuilder"),
  vialSlots: Array.from(document.querySelectorAll(".vial-slot")),
  cauldronMenu: document.getElementById("cauldronMenu"),
  menuFly: document.getElementById("menuFly"),
  menuTake: document.getElementById("menuTake"),
  menuBook: document.getElementById("menuBook"),
  legendText: document.getElementById("legendText"),
  equippedTools: document.getElementById("equippedTools"),
  questLog: document.getElementById("questLog"),
  questFocus: document.getElementById("questFocus"),
  questItems: document.getElementById("questItems"),
  togglePotionBook: document.getElementById("togglePotionBook"),
  potionBook: document.getElementById("potionBook"),
  closePotionBook: document.getElementById("closePotionBook"),
  potionBookFilters: Array.from(document.querySelectorAll("#potionBookFilters button[data-filter]")),
  potionBookList: document.getElementById("potionBookList"),
};

const world = {
  width: 12000,
  depthMin: -210,
  depthMax: 210,
  cauldron: {
    x: 360,
    y: 0,
    visible: true,
    carried: false,
    mode: "rest",
    restTimer: 10,
    followTimer: 0,
    bob: 0,
    flyTimer: 0,
    summonCooldown: 0,
    landingPending: false,
    flyState: "none", // none | rise | hover | drop | flying | exitRise | exitDrop
    flyStateTime: 0,
    liftVisual: 0,
    mountFrom: { x: 0, y: 0 },
  },
  builderBlock: {
    x: 300,
    y: 28,
    visible: false,
    carried: false,
    unlocked: false,
  },
};

const keys = new Set();
const state = {
  time: 0,
  cameraX: 420,
  cameraY: 0,
  cameraLiftPx: 0,
  area: 1,
  unlockedAreas: 1,
  lastCombatTime: -999,
  message: "Gather ingredients and explore at your pace.",
  messageTimer: 5,
  gameOver: false,
  potionBookOpen: false,
  potionBookFilter: "known",
  potionBookCache: "",
  questLogCache: "",
  vials: {},
  recipeEvents: {},
  recipeUnlocked: {},
  workshopOwned: {},
  menuTarget: "cauldron",
  vialSlots: Array(8).fill(null),
  holdAction: null,
};

const player = {
  x: 420,
  y: 0,
  r: 20,
  hp: 200,
  maxHp: 200,
  speed: 195,
  face: 1,
  look: "south", // south | north | east | west
  meleeCooldown: 0,
  rangeCooldown: 0,
  hurtCooldown: 0,
  resources: { herbs: 0, flowers: 0, roots: 0, dust: 0, ores: 0, gems: 0, wood: 0 },
  buffs: {
    entangle: 0,
    dustWind: 0,
    fleet: 0,
    arcane: 0,
    gatherer: 0,
  },
  buffMax: {
    entangle: 10,
    dustWind: 3,
    fleet: 35,
    arcane: 35,
    gatherer: 45,
  },
  effects: {
    thornyTicks: 0,
    thornyTickTimer: 0,
  },
  anim: {
    prevX: 420,
    prevY: 0,
    velX: 0,
    velY: 0,
    speedNorm: 0,
    gait: 0,
    lean: 0,
    bounce: 0,
    staffLag: 0,
  },
};

const ingredients = [];
const enemies = [];
const projectiles = [];
const effects = [];
const pickupFx = [];
const perches = [];
let owl = null;
const trees = [];
const terrain = {
  boulders: [],
  rubble: [],
};
const zonesSpawned = new Set();
const ingredientChunks = new Set();
const enemyChunks = new Set();
const sceneryChunks = new Set();
const perchChunks = new Set();

const zoneDefs = [
  { id: 1, start: 200, end: 3200, count: 8 },
  { id: 2, start: 3300, end: 7100, count: 10 },
  { id: 3, start: 7200, end: 11600, count: 12 },
];
const resourceMeta = {
  herbs: { icon: "🌿", label: "Herbs" },
  flowers: { icon: "🌸", label: "Flowers" },
  roots: { icon: "🫚", label: "Roots" },
  dust: { icon: "✨", label: "Forest Dust" },
  ores: { icon: "⛏️", label: "Ore" },
  gems: { icon: "💎", label: "Gems" },
  wood: { icon: "🪵", label: "Wood" },
};
const recipeFilterLabels = {
  craftable: "Craftable now",
  known: "All known",
  unknown: "Unknown potions",
};
const workshopDefs = {
  builderBlock: {
    name: "Builder's Block",
    icon: "🧱",
    cost: { wood: 8 },
    needsBlock: false,
    equipIndicator: false,
    description: "Portable workshop block. Press B to place/pick up.",
    grants: [],
  },
  brewStick: {
    name: "Brew Stick",
    icon: "🥢",
    cost: { wood: 1 },
    needsBlock: true,
    equipIndicator: true,
    description: "Vial crafting has a 50% chance to yield +1 extra vial.",
    grants: [{ type: "vialDoubleChance", value: 0.5 }],
  },
  forestWand: {
    name: "Forest Wand",
    icon: "🪄",
    cost: { wood: 1, dust: 10 },
    needsBlock: true,
    equipIndicator: true,
    description: "Unlocks Arcane Bolt (E).",
    grants: [{ type: "ability", key: "bolt" }],
  },
  oreProspector: {
    name: "Ore Prospector",
    icon: "⛏️",
    cost: { wood: 1, dust: 10, ores: 10 },
    needsBlock: true,
    equipIndicator: true,
    description: "Increases ore find chance by 25% of base chance.",
    grants: [{ type: "oreChanceMultiplier", value: 1.25 }],
  },
};
const workshopQuestOrder = ["builderBlock", "brewStick", "forestWand", "oreProspector"];
const workshopKeys = Object.keys(workshopDefs);
const chunkSize = 900;
const chunkDepthSize = 220;
const depthViewSpan = 560;
const farDepthCull = -0.18;
const targetAspect = 16 / 9;

function resizeCanvas() {
  const ww = window.innerWidth;
  const wh = window.innerHeight;
  let w = ww;
  let h = Math.round(w / targetAspect);
  if (h > wh) {
    h = wh;
    w = Math.round(h * targetAspect);
  }
  canvas.width = Math.max(640, w);
  canvas.height = Math.max(360, h);
  canvas.style.position = "fixed";
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
  canvas.style.left = `${Math.round((ww - canvas.width) * 0.5)}px`;
  canvas.style.top = `${Math.round((wh - canvas.height) * 0.5)}px`;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function canvasPointerFromEvent(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * canvas.width,
    y: ((e.clientY - rect.top) / rect.height) * canvas.height,
  };
}

const mouse = {
  down: false,
  x: 0,
  y: 0,
};

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  keys.add(key);
  if (!e.repeat && /^[1-8]$/.test(key)) {
    useVialSlot(Number(key) - 1);
  }
  if (!e.repeat && key === "b") {
    tryToggleBuilderBlock();
  }
});
window.addEventListener("keyup", (e) => {
  keys.delete(e.key.toLowerCase());
});

canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  hideCauldronMenu();
  const pointer = canvasPointerFromEvent(e);
  if (isPointerOnBuilderBlock(pointer.x, pointer.y)) {
    showContextMenu(e.clientX, e.clientY, "builderBlock");
    return;
  }
  if (!isPointerOnCauldron(pointer.x, pointer.y)) return;
  showContextMenu(e.clientX, e.clientY, "cauldron");
});

window.addEventListener("click", (e) => {
  if (!ui.cauldronMenu.contains(e.target)) hideCauldronMenu();
  const clickedBook =
    ui.potionBook.contains(e.target) ||
    ui.togglePotionBook.contains(e.target) ||
    ui.cauldronMenu.contains(e.target);
  if (state.potionBookOpen && !clickedBook && e.target !== canvas) {
    state.potionBookOpen = false;
    updatePotionBookUI();
  }
});

canvas.addEventListener("mousemove", (e) => {
  const p = canvasPointerFromEvent(e);
  mouse.x = p.x;
  mouse.y = p.y;
});

canvas.addEventListener("mousedown", (e) => {
  if (e.button !== 0) return;
  const p = canvasPointerFromEvent(e);
  if (isPointerOnCauldron(p.x, p.y)) {
    openPotionBook("known");
    hideCauldronMenu();
    return;
  }
  if (isPointerOnBuilderBlock(p.x, p.y)) return;
  mouse.down = true;
  mouse.x = p.x;
  mouse.y = p.y;
  tryStartHoldActionAtPointer(p.x, p.y);
});

window.addEventListener("mouseup", (e) => {
  if (e.button !== 0) return;
  mouse.down = false;
  if (state.holdAction) state.holdAction = null;
});

ui.menuFly.addEventListener("click", tryFlyCauldron);
ui.menuTake.addEventListener("click", () => {
  if (state.menuTarget === "builderBlock") tryTakeBuilderBlock();
  else tryTakeCauldron();
});
ui.menuBook.addEventListener("click", () => {
  openPotionBook("known");
  hideCauldronMenu();
});
ui.conjureCauldron.addEventListener("click", tryConjureCauldron);
ui.slotBolt.addEventListener("click", () => attackRange());
ui.slotConjure.addEventListener("click", () => tryConjureCauldron());
ui.slotBuilder.addEventListener("click", () => tryToggleBuilderBlock());
ui.togglePotionBook.addEventListener("click", () => {
  if (state.potionBookOpen) {
    state.potionBookOpen = false;
    updatePotionBookUI();
  } else {
    openPotionBook();
  }
});
ui.closePotionBook.addEventListener("click", () => {
  state.potionBookOpen = false;
  updatePotionBookUI();
});
ui.closePotionBook.dataset.help = "Close potion book.";
for (const filterButton of ui.potionBookFilters) {
  filterButton.addEventListener("click", () => {
    openPotionBook(filterButton.dataset.filter || "craftable");
  });
}

for (const slot of ui.vialSlots) {
  slot.addEventListener("dragstart", (e) => {
    const idx = Number(slot.dataset.slot);
    if (!state.vialSlots[idx]) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData("text/plain", String(idx));
  });
  slot.addEventListener("dragover", (e) => {
    e.preventDefault();
    slot.classList.add("drag-over");
  });
  slot.addEventListener("dragleave", () => slot.classList.remove("drag-over"));
  slot.addEventListener("drop", (e) => {
    e.preventDefault();
    slot.classList.remove("drag-over");
    const from = Number(e.dataTransfer.getData("text/plain"));
    const to = Number(slot.dataset.slot);
    if (Number.isNaN(from) || Number.isNaN(to) || from === to) return;
    const tmp = state.vialSlots[from];
    state.vialSlots[from] = state.vialSlots[to];
    state.vialSlots[to] = tmp;
    updateVialBarUI();
  });
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function dist(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function formatCooldown(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function installHoverHelp() {
  const tip = document.createElement("div");
  tip.className = "help-tooltip hidden";
  document.body.appendChild(tip);

  function show(text, x, y) {
    tip.textContent = text;
    tip.classList.remove("hidden");
    tip.style.left = `${x + 14}px`;
    tip.style.top = `${y + 16}px`;
  }

  function hide() {
    tip.classList.add("hidden");
  }

  window.addEventListener("mousemove", (e) => {
    const target = e.target instanceof Element ? e.target.closest("[data-help]") : null;
    const text = target?.dataset?.help || "";
    if (!text) {
      hide();
      return;
    }
    show(text, e.clientX, e.clientY);
  });

  window.addEventListener("blur", hide);
  window.addEventListener("mouseleave", hide);
}

installHoverHelp();

function playerFootRadius() {
  return player.r * 0.47;
}

function treeBaseRadius(tree) {
  return tree.baseCollider ?? tree.collider ?? 6;
}

function treeBaseCenter(tree) {
  return {
    x: tree.x,
    y: tree.y + (tree.blockOffsetY || 0),
  };
}

function canReachRock(rock) {
  const reach = 180;
  const rockCollider = rock.collider ?? rock.r * 0.42;
  return Math.hypot(player.x - rock.x, player.y - rock.y) <= playerFootRadius() + rockCollider + reach;
}

function canReachTreeBase(tree) {
  if (tree.fallen) return false;
  const reach = 14;
  const base = treeBaseCenter(tree);
  return (
    Math.hypot(player.x - base.x, player.y - base.y) <=
    playerFootRadius() + treeBaseRadius(tree) + reach
  );
}

function pickRockAtPointer(px, py) {
  let best = null;
  let bestScore = 999999;
  for (const b of terrain.boulders) {
    const p = project(b.x, b.y);
    const r = Math.max(10, b.r * p.scale * 1.35);
    const d = Math.hypot(px - p.x, py - (p.y - 5 * p.scale));
    if (d > r) continue;
    const score = d + Math.abs(player.x - b.x) * 0.02;
    if (score < bestScore) {
      bestScore = score;
      best = b;
    }
  }
  return best;
}

function pickTreeBaseAtPointer(px, py) {
  let best = null;
  let bestScore = 999999;
  for (const t of trees) {
    if (t.fallen) continue;
    const base = treeBaseCenter(t);
    const p = project(base.x, base.y);
    const trunkW = 12 * p.scale * (t.trunkScale || 1);
    const hitRX = Math.max(12 * p.scale, trunkW * 0.95);
    const hitRY = Math.max(9 * p.scale, trunkW * 0.72);
    const localX = (px - p.x) / hitRX;
    const localY = (py - (p.y + 2 * p.scale)) / hitRY;
    const insideBase = localX * localX + localY * localY <= 1.15;
    const d = Math.hypot(px - p.x, py - (p.y + 2 * p.scale));
    if (!insideBase && d > Math.max(18, 26 * p.scale)) continue;
    const score = d + Math.abs(player.x - base.x) * 0.02;
    if (score < bestScore) {
      bestScore = score;
      best = t;
    }
  }
  return best;
}

function startHoldAction(kind, target, duration) {
  state.holdAction = {
    kind,
    target,
    duration,
    elapsed: 0,
    rumbleTick: 0,
  };
  target.rumble = Math.max(target.rumble || 0, 0.12);
}

function tryStartHoldActionAtPointer(px, py) {
  if (state.gameOver || state.holdAction) return;
  const rock = pickRockAtPointer(px, py);
  if (rock && canReachRock(rock)) {
    startHoldAction("rock", rock, rand(1, 3));
    setMessage("Mining rock...", 1.1);
    return;
  }
  const tree = pickTreeBaseAtPointer(px, py);
  if (tree && canReachTreeBase(tree)) {
    startHoldAction("tree", tree, rand(3, 6));
    setMessage("Chopping tree...", 1.1);
  }
}

const recipeDefs = {
  tinyBoost: {
    name: "Tiny Boost of Health",
    cost: { flowers: 1 },
    type: "heal",
    heal: 4,
    label: "Tiny Boost of Health",
    icon: "💗",
    help: "Restore 4 HP instantly.",
  },
  entangle: {
    name: "Entangle Enemies",
    cost: { roots: 1 },
    type: "buff",
    buff: "entangle",
    duration: 10,
    label: "Entangle Enemies active.",
    icon: "🌱",
    help: "Slow nearby enemies for 10s.",
  },
  thorny: {
    name: "Thorny Ointment",
    cost: { herbs: 1 },
    type: "thorny",
    damage: 7,
    healTicks: 13,
    tickHeal: 1,
    label: "Thorny Ointment: -7 now, +13 over time.",
    icon: "🧴",
    help: "Lose 7 HP now, then recover 13 HP over time.",
  },
  dustWind: {
    name: "Dust in the Wind",
    cost: { dust: 1 },
    type: "buff",
    buff: "dustWind",
    duration: 3,
    label: "Dust in the Wind active.",
    icon: "💨",
    help: "Double movement speed for 3s.",
  },
  fleet: {
    name: "Fleet Potion",
    cost: { herbs: 4, flowers: 4, roots: 4, dust: 4 },
    type: "buff",
    buff: "fleet",
    duration: 35,
    label: "Fleet potion ready.",
    icon: "⚡",
    help: "Increase movement speed by 45% for 35s.",
  },
  fleet2: {
    name: "Fleet II Potion",
    cost: { herbs: 4, flowers: 4, roots: 4, dust: 9 },
    type: "buff",
    buff: "fleet",
    duration: 37,
    label: "Fleet II potion ready.",
    icon: "⚡",
    help: "Increase movement speed by 45% for 37s.",
  },
  fleet3: {
    name: "Fleet III Potion",
    cost: { herbs: 4, flowers: 4, roots: 4, dust: 14 },
    type: "buff",
    buff: "fleet",
    duration: 40,
    label: "Fleet III potion ready.",
    icon: "⚡",
    help: "Increase movement speed by 45% for 40s.",
  },
  arcane: {
    name: "Arcane Potion",
    cost: { dust: 14, roots: 7 },
    type: "buff",
    buff: "arcane",
    duration: 35,
    label: "Arcane potion ready.",
    icon: "✦",
    help: "Increase spell and bolt damage for 35s.",
  },
  gatherer: {
    name: "Gatherer Potion",
    cost: { herbs: 15, flowers: 15, roots: 15, dust: 15 },
    type: "buff",
    buff: "gatherer",
    duration: 45,
    label: "Gatherer potion ready.",
    icon: "🌿",
    help: "Greatly increase auto-pickup range for 45s.",
  },
  gatherer2: {
    name: "Gatherer II Potion",
    cost: { herbs: 30, flowers: 30, roots: 30, dust: 30 },
    type: "buff",
    buff: "gatherer",
    duration: 112.5,
    label: "Gatherer II potion ready.",
    icon: "🌿",
    help: "Greatly increase auto-pickup range for 112.5s.",
  },
  gatherer3: {
    name: "Gatherer III Potion",
    cost: { herbs: 45, flowers: 45, roots: 45, dust: 45 },
    type: "buff",
    buff: "gatherer",
    duration: 157.5,
    label: "Gatherer III potion ready.",
    icon: "🌿",
    help: "Greatly increase auto-pickup range for 157.5s.",
  },
  smallHeal: {
    name: "Small Heal",
    cost: { flowers: 2 },
    type: "heal",
    heal: 40,
    label: "Small Heal",
    icon: "🩹",
    help: "Restore 40 HP instantly.",
  },
  largeHeal: {
    name: "Large Heal",
    cost: { flowers: 5 },
    type: "heal",
    heal: 95,
    label: "Large Heal",
    icon: "💚",
    help: "Restore 95 HP instantly.",
  },
  greatHeal: {
    name: "Great Heal",
    cost: { roots: 3, flowers: 2 },
    type: "heal",
    heal: 150,
    label: "Great Heal",
    icon: "✨",
    help: "Restore 150 HP instantly.",
  },
};
const recipeRelations = {
  tinyBoost: { knownAtStart: true, requires: [] },
  entangle: { knownAtStart: true, requires: [] },
  thorny: { knownAtStart: true, requires: [] },
  dustWind: { knownAtStart: true, requires: [] },
  fleet: { knownAtStart: false, requires: [{ action: "craft", recipe: "dustWind" }] },
  fleet2: { knownAtStart: false, requires: [{ action: "use", recipe: "fleet", minCount: 5 }] },
  fleet3: { knownAtStart: false, requires: [{ action: "use", recipe: "fleet2", minCount: 10 }] },
  arcane: { knownAtStart: false, requires: [{ action: "craft", recipe: "entangle" }] },
  gatherer: { knownAtStart: false, requires: [{ action: "use", recipe: "fleet" }] },
  gatherer2: { knownAtStart: false, requires: [{ action: "use", recipe: "gatherer", minCount: 5 }] },
  gatherer3: { knownAtStart: false, requires: [{ action: "use", recipe: "gatherer2", minCount: 10 }] },
  smallHeal: { knownAtStart: false, requires: [{ action: "craft", recipe: "tinyBoost" }] },
  largeHeal: { knownAtStart: false, requires: [{ action: "craft", recipe: "thorny" }] },
  greatHeal: { knownAtStart: false, requires: [{ action: "craft", recipe: "thorny" }] },
};

const recipeKeys = Object.keys(recipeDefs);

function buildRecipeRelationIndex() {
  const byAction = { craft: {}, use: {} };
  const requiresByRecipe = {};
  const knownAtStart = {};

  for (const recipeKey of recipeKeys) {
    const hasRelation = Object.prototype.hasOwnProperty.call(recipeRelations, recipeKey);
    const rel = recipeRelations[recipeKey] || {};
    const requires = Array.isArray(rel.requires) ? rel.requires : [];
    knownAtStart[recipeKey] = hasRelation ? !!rel.knownAtStart : true;
    requiresByRecipe[recipeKey] = requires
      .map((req) => ({
        action: req.action === "use" ? "use" : "craft",
        recipe: req.recipe,
        minCount: Math.max(1, Math.floor(req.minCount || 1)),
      }))
      .filter((req) => recipeDefs[req.recipe]);
    for (const req of requiresByRecipe[recipeKey]) {
      if (!byAction[req.action][req.recipe]) byAction[req.action][req.recipe] = [];
      byAction[req.action][req.recipe].push(recipeKey);
    }
  }

  return { byAction, requiresByRecipe, knownAtStart };
}

const recipeRelationIndex = buildRecipeRelationIndex();

function recipeEventKey(action, recipeKey) {
  return `${action}:${recipeKey}`;
}

function getRecipeEventCount(action, recipeKey) {
  return state.recipeEvents[recipeEventKey(action, recipeKey)] || 0;
}

function isRequirementMet(requirement) {
  return getRecipeEventCount(requirement.action, requirement.recipe) >= requirement.minCount;
}

function pendingRecipeRequirements(recipeKey) {
  const requires = recipeRelationIndex.requiresByRecipe[recipeKey] || [];
  return requires.filter((req) => !isRequirementMet(req));
}

function initializeRecipeProgressionState() {
  state.recipeEvents = {};
  state.recipeUnlocked = {};
  for (const recipeKey of recipeKeys) {
    state.vials[recipeKey] = state.vials[recipeKey] || 0;
    state.recipeUnlocked[recipeKey] = !!recipeRelationIndex.knownAtStart[recipeKey];
  }
}

function unlockRecipesFromProgression() {
  const unlocked = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (const recipeKey of recipeKeys) {
      if (state.recipeUnlocked[recipeKey]) continue;
      const requires = recipeRelationIndex.requiresByRecipe[recipeKey] || [];
      if (requires.length === 0) continue;
      if (pendingRecipeRequirements(recipeKey).length > 0) continue;
      state.recipeUnlocked[recipeKey] = true;
      unlocked.push(recipeKey);
      changed = true;
    }
  }
  return unlocked;
}

function noteRecipeProgress(action, recipeKey) {
  const actionKey = action === "use" ? "use" : "craft";
  const eventKey = recipeEventKey(actionKey, recipeKey);
  state.recipeEvents[eventKey] = (state.recipeEvents[eventKey] || 0) + 1;
  const directlyUnlocked = recipeRelationIndex.byAction[actionKey][recipeKey] || [];
  if (directlyUnlocked.length === 0) return [];
  return unlockRecipesFromProgression();
}

function unlockByCraft(recipeKey) {
  return noteRecipeProgress("craft", recipeKey);
}

function unlockByUse(recipeKey) {
  return noteRecipeProgress("use", recipeKey);
}

function isRecipeUnlocked(recipeKey) {
  return !!state.recipeUnlocked[recipeKey];
}

function recipeTooltipText(recipeKey) {
  const recipe = recipeDefs[recipeKey];
  if (!recipe) return "";
  const details = recipe.help || recipe.label || "";
  return details ? `${recipe.name}: ${details}` : recipe.name;
}

initializeRecipeProgressionState();

function initializeWorkshopState() {
  state.workshopOwned = {};
  for (const key of workshopKeys) state.workshopOwned[key] = false;
}

function hasWorkshopItem(key) {
  return !!state.workshopOwned[key];
}

function workshopGrantValues(type) {
  const values = [];
  for (const key of workshopKeys) {
    if (!hasWorkshopItem(key)) continue;
    const grants = workshopDefs[key].grants || [];
    for (const grant of grants) {
      if (grant.type === type) values.push(grant);
    }
  }
  return values;
}

function hasAbility(abilityKey) {
  return workshopGrantValues("ability").some((grant) => grant.key === abilityKey);
}

function vialDoubleChance() {
  let chance = 0;
  for (const grant of workshopGrantValues("vialDoubleChance")) chance += grant.value || 0;
  return clamp(chance, 0, 1);
}

function oreChanceMultiplier() {
  let mult = 1;
  for (const grant of workshopGrantValues("oreChanceMultiplier")) mult *= grant.value || 1;
  return mult;
}

function canUseBuilderBlockStation() {
  return world.builderBlock.unlocked && world.builderBlock.visible && nearBuilderBlock(130);
}

function craftWorkshopItem(key) {
  const def = workshopDefs[key];
  if (!def || hasWorkshopItem(key)) return false;
  if (def.needsBlock && !canUseBuilderBlockStation()) {
    setMessage("Place and stand near your Builder's Block first.", 1.6);
    return false;
  }
  if (!trySpend(def.cost)) return false;
  state.workshopOwned[key] = true;

  if (key === "builderBlock") {
    world.builderBlock.unlocked = true;
    world.builderBlock.carried = true;
    world.builderBlock.visible = false;
  }
  if (key === "forestWand") {
    setMessage("Forest Wand crafted. Bolt unlocked.");
  } else {
    setMessage(`${def.name} crafted.`);
  }
  return true;
}

initializeWorkshopState();

function setMessage(msg, sec = 2.5) {
  state.message = msg;
  state.messageTimer = sec;
}

function groundBounds() {
  // Full-forest presentation: keep the playable plane spanning the whole view,
  // with the distant horizon pushed off-screen to avoid skyline artifacts.
  const baseTop = -canvas.height * 0.22;
  const baseBottom = canvas.height * 1.05;
  return { top: baseTop + state.cameraLiftPx, bottom: baseBottom + state.cameraLiftPx };
}

function project(worldX, worldY) {
  const floor = groundBounds();
  const centerX = canvas.width * 0.5;
  const viewMinY = state.cameraY - depthViewSpan * 0.5;
  const viewMaxY = state.cameraY + depthViewSpan * 0.5;
  // Keep position unbounded so entities outside the active view move offscreen
  // instead of getting pinned to top/bottom edges.
  const laneNormPos = (worldY - viewMinY) / (viewMaxY - viewMinY);
  const laneNorm = clamp(laneNormPos, 0, 1);
  // Single depth factor for both world position and sprite scale.
  // This keeps all objects scaling/moving together under one perspective model.
  const scaleLane = laneNormPos < 0 ? clamp(laneNormPos * 0.5, -1.2, 0) : laneNorm;
  const depthFactor = 0.84 + scaleLane * 0.2;
  const scale = depthFactor;
  // Keep horizontal transform fixed to eliminate per-depth sideways shearing.
  const xScale = 1.0;
  const px = centerX + (worldX - state.cameraX) * xScale;
  const depthHeight = floor.bottom - floor.top;
  // Spread far-distance points so they don't collapse into one band.
  const posLane = laneNormPos >= 0 ? laneNormPos : laneNormPos * 0.34;
  const pyRaw = floor.top + posLane * depthHeight;
  // Keep distant world on/near horizon, not drifting into open sky.
  const py = Math.max(floor.top - 10, pyRaw);
  return { x: px, y: py, scale, laneNorm: laneNormPos };
}

function shouldRenderWorldPoint(x, y) {
  const p = project(x, y);
  if (p.laneNorm < farDepthCull || p.laneNorm > 1.28) return false;
  if (p.x < -260 || p.x > canvas.width + 260) return false;
  if (p.y < -90 || p.y > canvas.height + 140) return false;
  return true;
}

function trySpend(cost) {
  if (!hasCost(cost)) {
    setMessage("Not enough ingredients.");
    return false;
  }
  for (const [kind, amount] of Object.entries(cost || {})) {
    if (!amount) continue;
    player.resources[kind] = (player.resources[kind] || 0) - amount;
  }
  return true;
}

function hasCost(cost) {
  for (const [kind, amount] of Object.entries(cost || {})) {
    if ((player.resources[kind] || 0) < amount) return false;
  }
  return true;
}

function formatRecipeCost(cost) {
  const entries = Object.entries(cost || {}).filter(([, amount]) => amount > 0);
  if (entries.length === 0) return "No ingredients required.";
  return entries
    .map(([kind, amount]) => {
      const meta = resourceMeta[kind];
      return `${amount}${meta ? meta.icon : kind}`;
    })
    .join(" ");
}

function missingCostEntries(cost) {
  const missing = [];
  for (const [kind, amount] of Object.entries(cost || {})) {
    const have = player.resources[kind] || 0;
    if (have >= amount) continue;
    missing.push({
      kind,
      have,
      need: amount,
      missing: amount - have,
    });
  }
  return missing;
}

function formatMissingCost(cost) {
  const missing = missingCostEntries(cost);
  if (missing.length === 0) return "Ready now.";
  return missing
    .map((entry) => {
      const meta = resourceMeta[entry.kind];
      const icon = meta ? meta.icon : entry.kind;
      return `+${entry.missing}${icon}`;
    })
    .join(" ");
}

function requirementText(req, includeProgress = false) {
  const source = recipeDefs[req.recipe];
  const action = req.action === "use" ? "Use" : "Craft";
  const countPart = req.minCount > 1 ? ` ${req.minCount} times` : "";
  let text = `${action} ${source ? source.name : req.recipe}${countPart}`;
  if (includeProgress && req.minCount > 1) {
    const count = getRecipeEventCount(req.action, req.recipe);
    text += ` (${Math.min(req.minCount, count)}/${req.minCount})`;
  }
  return text;
}

function requirementsSummary(recipeKey, includeProgress = false) {
  const requires = recipeRelationIndex.requiresByRecipe[recipeKey] || [];
  if (requires.length === 0) return "No unlock requirement.";
  return requires.map((req) => requirementText(req, includeProgress)).join(" + ");
}

function nextUnlockStepFor(recipeKey, visited = new Set()) {
  if (visited.has(recipeKey)) return null;
  visited.add(recipeKey);
  const pending = pendingRecipeRequirements(recipeKey);
  if (pending.length === 0) return null;
  for (const req of pending) {
    if (!recipeDefs[req.recipe]) continue;
    if (!isRecipeUnlocked(req.recipe)) {
      const nested = nextUnlockStepFor(req.recipe, visited);
      if (nested) return nested;
    }
    return { target: recipeKey, requirement: req, source: req.recipe };
  }
  return null;
}

function buildPotionProgressQuestState() {
  const locked = recipeKeys.filter((key) => !isRecipeUnlocked(key));
  if (locked.length === 0) {
    const gatherTargets = [
      { key: "herbs", target: 10 },
      { key: "flowers", target: 10 },
      { key: "roots", target: 10 },
      { key: "dust", target: 10 },
    ]
      .filter((entry) => (player.resources[entry.key] || 0) < entry.target)
      .slice(0, 2)
      .map((entry) => {
        const meta = resourceMeta[entry.key];
        const missing = entry.target - (player.resources[entry.key] || 0);
        return `Stock ${meta ? meta.label : entry.key}: collect ${missing} more ${meta ? meta.icon : ""}`.trim();
      });
    return {
      focus: "All potion recipes discovered.",
      items: [
        "Brew and store vials in your hotbar for quick combat use.",
        ...gatherTargets,
      ].slice(0, 3),
    };
  }

  let nextTarget = locked[0];
  let step = null;
  for (const key of locked) {
    const candidate = nextUnlockStepFor(key);
    if (!candidate) continue;
    nextTarget = candidate.target;
    step = candidate;
    break;
  }

  const targetDef = recipeDefs[nextTarget];
  const items = [];
  if (step && step.requirement) {
    items.push(`${requirementText(step.requirement, true)} to unlock ${targetDef.name}.`);
    const sourceDef = recipeDefs[step.source];
    if (sourceDef) {
      const missing = formatMissingCost(sourceDef.cost);
      if (missing === "Ready now.") {
        items.push(`You can brew ${sourceDef.name} now near your cauldron.`);
      } else {
        items.push(`Gather for ${sourceDef.name}: ${missing}`);
      }
    }
  } else {
    items.push(`Work toward unlocking ${targetDef.name}.`);
  }
  const targetMissing = formatMissingCost(targetDef.cost);
  if (targetMissing !== "Ready now.") {
    items.push(`Prep ingredients for ${targetDef.name}: ${targetMissing}`);
  } else {
    items.push(`${targetDef.name} ingredients are ready once unlocked.`);
  }
  if (!nearCauldron(145)) {
    items.push("Move close to your cauldron to brew and advance unlocks.");
  }

  return {
    focus: `Next unlock: ${targetDef.name}`,
    items: items.slice(0, 3),
  };
}

function buildQuestLogState() {
  if (!hasWorkshopItem("builderBlock")) {
    const logsHave = player.resources.wood || 0;
    const logsNeed = workshopDefs.builderBlock.cost.wood || 0;
    return {
      focus: "Workshop Start: Build a Builder's Block",
      items: [
        `Collect logs by chopping trees: ${Math.min(logsNeed, logsHave)}/${logsNeed}.`,
        logsHave >= logsNeed
          ? "Open Potion Book and craft Builder's Block."
          : `Need ${logsNeed - logsHave} more log${logsNeed - logsHave === 1 ? "" : "s"}.`,
        "After crafting, press B to place or pick up the Builder's Block.",
      ],
    };
  }

  const pendingWorkshop = workshopQuestOrder.slice(1).filter((key) => !hasWorkshopItem(key));
  if (pendingWorkshop.length > 0) {
    const items = [];
    for (const key of pendingWorkshop) {
      const def = workshopDefs[key];
      const missing = formatMissingCost(def.cost);
      items.push(`${def.name}: ${missing === "Ready now." ? "Ready to craft." : `Need ${missing}`}`);
    }
    const focus = canUseBuilderBlockStation()
      ? "Builder's Block Objectives"
      : "Builder's Block Objectives (place block with B nearby)";
    return {
      focus,
      items: items.slice(0, 3),
    };
  }

  return buildPotionProgressQuestState();
}

function createBookLine(text) {
  const line = document.createElement("div");
  line.className = "book-entry-line";
  line.textContent = text;
  return line;
}

function renderWorkshopSection() {
  const section = document.createElement("section");
  section.className = "book-workshop";
  const heading = document.createElement("h3");
  heading.textContent = "Workshop Projects";
  section.appendChild(heading);

  const grid = document.createElement("div");
  grid.className = "book-workshop-grid";
  section.appendChild(grid);

  for (const key of workshopQuestOrder) {
    const def = workshopDefs[key];
    const row = document.createElement("article");
    row.className = "book-workshop-row";
    row.dataset.help = `${def.name}: ${def.description}`;
    const head = document.createElement("div");
    head.className = "book-workshop-row-head";
    const title = document.createElement("div");
    title.className = "book-workshop-row-title";
    title.textContent = `${def.icon} ${def.name}`;
    const stateText = document.createElement("div");
    stateText.className = "book-workshop-row-state";
    stateText.textContent = hasWorkshopItem(key) ? "Crafted" : "Not crafted";
    head.appendChild(title);
    head.appendChild(stateText);
    row.appendChild(head);

    const desc = document.createElement("div");
    desc.className = "book-workshop-row-line";
    desc.textContent = def.description;
    row.appendChild(desc);

    const cost = document.createElement("div");
    cost.className = "book-workshop-row-line";
    cost.textContent = `Cost: ${formatRecipeCost(def.cost)}`;
    row.appendChild(cost);

    if (!hasWorkshopItem(key)) {
      if (def.needsBlock) {
        const stationNote = document.createElement("div");
        stationNote.className = "book-workshop-row-line";
        stationNote.textContent = canUseBuilderBlockStation()
          ? "Builder's Block station ready."
          : "Requires placed Builder's Block nearby.";
        row.appendChild(stationNote);
      }
      const need = document.createElement("div");
      need.className = "book-workshop-row-line";
      need.textContent = `Need: ${formatMissingCost(def.cost)}`;
      row.appendChild(need);

      const craftBtn = document.createElement("button");
      craftBtn.type = "button";
      craftBtn.textContent = "🛠️ Craft";
      craftBtn.dataset.help = `Craft ${def.name}.`;
      craftBtn.disabled =
        !hasCost(def.cost) ||
        hasWorkshopItem(key) ||
        (def.needsBlock && !canUseBuilderBlockStation());
      craftBtn.addEventListener("click", () => {
        if (!craftWorkshopItem(key)) return;
        updatePotionBookUI();
        updateQuestLogUI();
        updateVialBarUI();
      });
      row.appendChild(craftBtn);
    }

    grid.appendChild(row);
  }
  return section;
}

function renderPotionBookEntry(recipeKey) {
  const recipe = recipeDefs[recipeKey];
  const known = isRecipeUnlocked(recipeKey);
  const near = nearCauldron(145);
  const card = document.createElement("article");
  card.className = `book-entry${known ? "" : " muted"}`;
  card.dataset.help = known
    ? recipeTooltipText(recipeKey)
    : `${recipe.name}: ${requirementsSummary(recipeKey, true)}`;

  const head = document.createElement("div");
  head.className = "book-entry-head";
  const title = document.createElement("div");
  title.className = "book-entry-title";
  title.textContent = `${known ? recipe.icon : "❔"} ${recipe.name}`;
  const stateText = document.createElement("div");
  stateText.className = "book-entry-state";

  if (!known) {
    stateText.textContent = "Locked";
    head.appendChild(title);
    head.appendChild(stateText);
    card.appendChild(head);
    card.appendChild(createBookLine(`Unlock by: ${requirementsSummary(recipeKey, true)}`));
    const step = nextUnlockStepFor(recipeKey);
    if (step && recipeDefs[step.source]) {
      card.appendChild(createBookLine(`Next step: ${requirementText(step.requirement, true)}`));
      card.appendChild(createBookLine(`Gather for ${recipeDefs[step.source].name}: ${formatMissingCost(recipeDefs[step.source].cost)}`));
    }
    return card;
  }

  const ready = hasCost(recipe.cost);
  stateText.textContent = near ? (ready ? "Ready to brew" : "Missing ingredients") : "Move near cauldron";
  head.appendChild(title);
  head.appendChild(stateText);
  card.appendChild(head);
  card.appendChild(createBookLine(recipe.help));
  card.appendChild(createBookLine(`Cost: ${formatRecipeCost(recipe.cost)}`));
  card.appendChild(createBookLine(`Need: ${formatMissingCost(recipe.cost)}`));
  card.appendChild(createBookLine(`Vials owned: ${state.vials[recipeKey] || 0}`));

  const actions = document.createElement("div");
  actions.className = "book-entry-actions";

  const brewUseBtn = document.createElement("button");
  brewUseBtn.type = "button";
  brewUseBtn.textContent = "🍷";
  brewUseBtn.title = `Brew and use ${recipe.name}.`;
  brewUseBtn.dataset.help = `Goblet: brew and use ${recipe.name} immediately.`;
  brewUseBtn.disabled = !(near && ready);
  brewUseBtn.addEventListener("click", () => {
    craftAndUseRecipe(recipeKey);
    updatePotionBookUI();
    updateQuestLogUI();
  });

  const brewVialBtn = document.createElement("button");
  brewVialBtn.type = "button";
  brewVialBtn.textContent = "🧪";
  brewVialBtn.title = `Brew ${recipe.name} into a vial.`;
  brewVialBtn.dataset.help = `Vial: brew ${recipe.name} into a hotbar vial charge.`;
  brewVialBtn.disabled = !(near && ready);
  brewVialBtn.addEventListener("click", () => {
    craftVial(recipeKey);
    updatePotionBookUI();
    updateQuestLogUI();
  });

  actions.appendChild(brewUseBtn);
  actions.appendChild(brewVialBtn);
  card.appendChild(actions);
  return card;
}

function updatePotionBookUI() {
  if (!ui.potionBook) return;
  ui.potionBook.classList.toggle("hidden", !state.potionBookOpen);
  const unknownCount = recipeKeys.filter((key) => !isRecipeUnlocked(key)).length;
  ui.togglePotionBook.textContent = unknownCount > 0 ? `📖 Book (${unknownCount})` : "📖 Book";
  ui.togglePotionBook.dataset.help =
    "Open potion book: review recipes, workshop projects, and unlock progress.";

  for (const button of ui.potionBookFilters) {
    const active = button.dataset.filter === state.potionBookFilter;
    button.classList.toggle("active", active);
    button.dataset.help = `Show ${recipeFilterLabels[button.dataset.filter] || "recipe"} entries.`;
  }
  if (!state.potionBookOpen) return;

  const resourceSig = Object.entries(player.resources)
    .map(([kind, value]) => `${kind}:${value}`)
    .join("|");
  const recipeSig = recipeKeys
    .map((key) => `${key}:${isRecipeUnlocked(key) ? 1 : 0}:${state.vials[key] || 0}`)
    .join("|");
  const progressSig = Object.keys(state.recipeEvents)
    .sort()
    .map((key) => `${key}:${state.recipeEvents[key]}`)
    .join("|");
  const workshopSig = workshopKeys.map((key) => `${key}:${hasWorkshopItem(key) ? 1 : 0}`).join("|");
  const brewStateSig = nearCauldron(145) ? "near" : "far";
  const blockStateSig = canUseBuilderBlockStation() ? "blockNear" : "blockFar";
  const bookSig = `${state.potionBookFilter};${resourceSig};${recipeSig};${progressSig};${workshopSig};${brewStateSig};${blockStateSig}`;
  if (bookSig === state.potionBookCache) return;
  state.potionBookCache = bookSig;

  ui.potionBookList.textContent = "";
  ui.potionBookList.appendChild(renderWorkshopSection());
  const visible = recipeKeys.filter((key) => {
    if (state.potionBookFilter === "craftable") return isRecipeUnlocked(key) && hasCost(recipeDefs[key].cost);
    if (state.potionBookFilter === "known") return isRecipeUnlocked(key);
    if (state.potionBookFilter === "unknown") return !isRecipeUnlocked(key);
    return true;
  });

  if (visible.length === 0) {
    const empty = document.createElement("div");
    empty.className = "book-entry muted";
    const label =
      state.potionBookFilter === "craftable"
        ? "No known recipes are craftable yet. Gather ingredients first."
        : state.potionBookFilter === "unknown"
          ? "No unknown potions left. You have learned every recipe."
          : "No known potions yet.";
    empty.appendChild(createBookLine(label));
    ui.potionBookList.appendChild(empty);
    return;
  }

  for (const recipeKey of visible) {
    ui.potionBookList.appendChild(renderPotionBookEntry(recipeKey));
  }
}

function updateQuestLogUI() {
  if (!ui.questFocus || !ui.questItems) return;
  const quest = buildQuestLogState();
  const questSig = `${quest.focus}|${quest.items.join("|")}`;
  if (questSig === state.questLogCache) return;
  state.questLogCache = questSig;
  ui.questFocus.textContent = quest.focus;
  ui.questItems.textContent = "";
  for (const item of quest.items) {
    const li = document.createElement("li");
    li.textContent = item;
    ui.questItems.appendChild(li);
  }
}

function updateLegendUI() {
  if (ui.legendText) {
    const boltPart = hasAbility("bolt") ? ", <kbd>E</kbd> bolt (2✨)" : "";
    const blockPart = hasWorkshopItem("builderBlock") ? ", <kbd>B</kbd> builder block" : "";
    ui.legendText.innerHTML =
      `Move: <kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd> | Combat: ` +
      `<kbd>Q</kbd> melee${boltPart}, <kbd>C</kbd> conjure${blockPart}, <kbd>1-8</kbd> use vial.`;
  }

  if (!ui.equippedTools) return;
  ui.equippedTools.textContent = "";
  const equipped = workshopKeys
    .filter((key) => hasWorkshopItem(key) && workshopDefs[key].equipIndicator)
    .map((key) => workshopDefs[key]);
  for (const def of equipped) {
    const chip = document.createElement("span");
    chip.className = "equipped-tool";
    chip.textContent = `${def.icon} ${def.name}`;
    ui.equippedTools.appendChild(chip);
  }
}

function nearCauldron(radius = 140) {
  if (!world.cauldron.visible) return false;
  return Math.hypot(player.x - world.cauldron.x, player.y - world.cauldron.y) < radius;
}

function nearBuilderBlock(radius = 120) {
  if (!world.builderBlock.visible) return false;
  return Math.hypot(player.x - world.builderBlock.x, player.y - world.builderBlock.y) < radius;
}

function isPointerOnCauldron(px, py) {
  if (!world.cauldron.visible) return false;
  const cp = project(world.cauldron.x, world.cauldron.y);
  const d = Math.hypot(px - cp.x, py - cp.y);
  return d <= 75 * cp.scale + 28;
}

function isPointerOnBuilderBlock(px, py) {
  if (!world.builderBlock.visible) return false;
  const bp = project(world.builderBlock.x, world.builderBlock.y);
  const d = Math.hypot(px - bp.x, py - bp.y);
  return d <= 42 * bp.scale + 22;
}

function tryToggleBuilderBlock() {
  if (!world.builderBlock.unlocked || !hasWorkshopItem("builderBlock")) {
    setMessage("Craft Builder's Block first (8 logs).", 1.6);
    openPotionBook("known");
    return;
  }
  if (world.builderBlock.carried) {
    world.builderBlock.carried = false;
    world.builderBlock.visible = true;
    world.builderBlock.x = player.x + player.face * 26;
    world.builderBlock.y = player.y + 18;
    setMessage("Builder's Block placed.");
    return;
  }
  if (world.builderBlock.visible) {
    if (!nearBuilderBlock(125)) {
      setMessage("Move near Builder's Block first.", 1.4);
      return;
    }
    world.builderBlock.visible = false;
    world.builderBlock.carried = true;
    setMessage("Builder's Block picked up.");
  }
}

function tryTakeBuilderBlock() {
  if (!world.builderBlock.visible) return;
  if (!nearBuilderBlock(125)) {
    setMessage("Move near Builder's Block first.", 1.4);
    return;
  }
  world.builderBlock.visible = false;
  world.builderBlock.carried = true;
  hideCauldronMenu();
  setMessage("Builder's Block picked up.");
}

function openPotionBook(filter = null) {
  if (filter) state.potionBookFilter = filter;
  state.potionBookOpen = true;
  updatePotionBookUI();
}

function canConjureCauldron() {
  return (
    world.cauldron.carried &&
    world.cauldron.summonCooldown <= 0 &&
    world.cauldron.flyTimer <= 0 &&
    world.cauldron.flyState === "none"
  );
}

function hideCauldronMenu() {
  state.menuTarget = "cauldron";
  ui.cauldronMenu.classList.add("hidden");
}

function showContextMenu(clientX, clientY, target) {
  state.menuTarget = target;
  if (target === "builderBlock") {
    ui.menuFly.style.display = "none";
    ui.menuTake.style.display = "block";
    ui.menuTake.textContent = "Take Block";
    ui.menuTake.disabled = !nearBuilderBlock(125) || world.builderBlock.carried || !world.builderBlock.visible;
    ui.menuBook.style.display = "block";
    ui.menuBook.disabled = false;
  } else {
    ui.menuFly.style.display = "block";
    ui.menuTake.style.display = "block";
    ui.menuTake.textContent = "Take Cauldron";
    ui.menuFly.disabled =
      world.cauldron.flyTimer > 0 ||
      world.cauldron.summonCooldown > 0 ||
      world.cauldron.flyState !== "none";
    const cd = formatCooldown(world.cauldron.summonCooldown);
    ui.menuFly.textContent =
      world.cauldron.summonCooldown > 0
        ? `Flying Cauldron (${cd} cooldown)`
        : "Flying Cauldron (20s, 200% speed, 25% dmg)";
    ui.menuTake.disabled = world.cauldron.carried || !world.cauldron.visible || world.cauldron.flyState !== "none";
    ui.menuBook.style.display = "block";
    ui.menuBook.disabled = false;
  }
  ui.menuBook.dataset.help = "Open the recipes book for potion brewing and planning.";
  ui.cauldronMenu.style.left = `${clientX}px`;
  ui.cauldronMenu.style.top = `${clientY}px`;
  ui.cauldronMenu.classList.remove("hidden");
}

function tryConjureCauldron() {
  if (!canConjureCauldron()) {
    setMessage("Conjure unavailable.");
    return;
  }
  world.cauldron.visible = true;
  world.cauldron.carried = false;
  world.cauldron.mode = "rest";
  world.cauldron.restTimer = 28;
  world.cauldron.x = player.x - 50 * player.face;
  world.cauldron.y = player.y + 16;
  setMessage("Cauldron conjured.");
}

function tryFlyCauldron() {
  if (!nearCauldron(120)) {
    setMessage("Move near cauldron first.");
    return;
  }
  if (world.cauldron.summonCooldown > 0) {
    setMessage(`Flying Cauldron recharges in ${formatCooldown(world.cauldron.summonCooldown)}.`);
    return;
  }
  world.cauldron.flyTimer = 20;
  world.cauldron.summonCooldown = 300;
  world.cauldron.landingPending = false;
  world.cauldron.visible = true;
  world.cauldron.carried = false;
  world.cauldron.flyState = "rise";
  world.cauldron.flyStateTime = 0.45;
  world.cauldron.mountFrom.x = player.x;
  world.cauldron.mountFrom.y = player.y;
  world.cauldron.mode = "rest";
  world.cauldron.liftVisual = 0;
  hideCauldronMenu();
  setMessage("Flying Cauldron: rise, hover, and mount.");
}

function tryTakeCauldron() {
  if (!nearCauldron(120)) {
    setMessage("Move near cauldron first.");
    return;
  }
  world.cauldron.visible = false;
  world.cauldron.carried = true;
  world.cauldron.mode = "rest";
  hideCauldronMenu();
  setMessage("Cauldron stored. Press C to conjure.");
}

function applyRecipe(recipeKey) {
  const recipe = recipeDefs[recipeKey];
  if (!recipe) return false;

  let applied = false;
  if (recipe.type === "buff") {
    player.buffs[recipe.buff] = recipe.duration;
    if (Object.prototype.hasOwnProperty.call(player.buffMax, recipe.buff)) {
      player.buffMax[recipe.buff] = recipe.duration;
    }
    setMessage(recipe.label);
    applied = true;
  } else if (recipe.type === "thorny") {
    player.hp = clamp(player.hp - recipe.damage, 0, player.maxHp);
    player.effects.thornyTicks += recipe.healTicks;
    setMessage(recipe.label);
    applied = true;
  } else {
    const before = player.hp;
    player.hp = clamp(player.hp + recipe.heal, 0, player.maxHp);
    setMessage(`${recipe.label}: +${Math.round(player.hp - before)} HP.`);
    applied = true;
  }

  if (applied) unlockByUse(recipeKey);
  return applied;
}

function ensureVialSlot(recipeKey) {
  if (state.vialSlots.includes(recipeKey)) return;
  const empty = state.vialSlots.findIndex((s) => s === null);
  if (empty >= 0) state.vialSlots[empty] = recipeKey;
}

function cleanupVialSlots() {
  for (let i = 0; i < state.vialSlots.length; i += 1) {
    const type = state.vialSlots[i];
    if (type && state.vials[type] <= 0) state.vialSlots[i] = null;
  }
}

function totalVials() {
  return Object.values(state.vials).reduce((sum, v) => sum + v, 0);
}

function craftAndUseRecipe(recipeKey) {
  if (!isRecipeUnlocked(recipeKey)) {
    setMessage("Potion not learned yet.", 1.5);
    return;
  }
  if (!nearCauldron()) {
    setMessage("Move close to your cauldron to brew.");
    return;
  }
  const recipe = recipeDefs[recipeKey];
  if (!recipe || !trySpend(recipe.cost)) return;
  unlockByCraft(recipeKey);
  applyRecipe(recipeKey);
}

function craftVial(recipeKey) {
  if (!isRecipeUnlocked(recipeKey)) {
    setMessage("Potion not learned yet.", 1.5);
    return;
  }
  if (!nearCauldron()) {
    setMessage("Move close to your cauldron to brew.");
    return;
  }
  const recipe = recipeDefs[recipeKey];
  if (!recipe || !trySpend(recipe.cost)) return;
  unlockByCraft(recipeKey);
  const extra = Math.random() < vialDoubleChance() ? 1 : 0;
  const brewed = 1 + extra;
  state.vials[recipeKey] += brewed;
  ensureVialSlot(recipeKey);
  setMessage(
    brewed > 1
      ? `${recipe.name || "Potion"} brewed: +${brewed} vials!`
      : `${recipe.name || "Potion"} vial crafted.`
  );
}


function useVialSlot(slotIndex) {
  const recipeKey = state.vialSlots[slotIndex];
  if (!recipeKey) return;
  if ((state.vials[recipeKey] || 0) <= 0) {
    state.vialSlots[slotIndex] = null;
    return;
  }
  state.vials[recipeKey] -= 1;
  applyRecipe(recipeKey);
  cleanupVialSlots();
}

function updateVialBarUI() {
  cleanupVialSlots();
  ui.vialBar.classList.remove("hidden");
  const boltUnlocked = hasAbility("bolt");
  ui.slotBolt.style.display = boltUnlocked ? "" : "none";
  if (boltUnlocked) {
    const boltReady = player.resources.dust >= 2 && player.rangeCooldown <= 0;
    ui.slotBolt.classList.toggle("disabled", !boltReady);
    const boltHelp = "Arcane Bolt spell (key E): fire a projectile for 2 Forest Dust.";
    ui.slotBolt.querySelector(".slot-content").textContent = `✨ Bolt ${player.resources.dust}`;
    ui.slotBolt.title = boltHelp;
    ui.slotBolt.dataset.help = boltHelp;
  }

  const blockUnlocked = hasWorkshopItem("builderBlock");
  ui.slotBuilder.style.display = blockUnlocked ? "" : "none";
  if (blockUnlocked) {
    const carrying = world.builderBlock.carried;
    const canTake = world.builderBlock.visible && nearBuilderBlock(125);
    const ready = carrying || canTake;
    ui.slotBuilder.classList.toggle("disabled", !ready);
    ui.slotBuilder.querySelector(".slot-content").textContent = carrying ? "🧱 Place" : "🧱 Take";
    const help = carrying
      ? "Builder's Block (key B): place block."
      : world.builderBlock.visible
        ? "Builder's Block (key B): move near block to pick up."
        : "Builder's Block (key B): place block.";
    ui.slotBuilder.title = help;
    ui.slotBuilder.dataset.help = help;
  }

  const conjureReady = canConjureCauldron();
  ui.slotConjure.classList.toggle("disabled", !conjureReady);
  ui.slotConjure.querySelector(".slot-content").textContent = "🫖 Conjure";
  if (world.cauldron.summonCooldown > 0) {
    const help = `Conjure Cauldron spell (key C): on cooldown for ${formatCooldown(world.cauldron.summonCooldown)}.`;
    ui.slotConjure.title = help;
    ui.slotConjure.dataset.help = help;
  } else {
    const help = "Conjure Cauldron spell (key C): summon your cauldron to your position.";
    ui.slotConjure.title = help;
    ui.slotConjure.dataset.help = help;
  }
  for (let i = 0; i < ui.vialSlots.length; i += 1) {
    const slot = ui.vialSlots[i];
    const content = slot.querySelector(".slot-content");
    const recipeKey = state.vialSlots[i];
    slot.classList.toggle("filled", !!recipeKey && state.vials[recipeKey] > 0);
    slot.draggable = !!recipeKey && state.vials[recipeKey] > 0;
    if (recipeKey && state.vials[recipeKey] > 0) {
      const def = recipeDefs[recipeKey];
      content.textContent = `${def.icon} x${state.vials[recipeKey]}`;
      const help = `${recipeTooltipText(recipeKey)} Charges: ${state.vials[recipeKey]}. Press ${i + 1} to use.`;
      slot.title = help;
      slot.dataset.help = help;
    } else {
      content.textContent = "";
      const help = `Empty potion slot (${i + 1}). Brew a potion into a vial to assign it here.`;
      slot.title = help;
      slot.dataset.help = help;
    }
  }
}

ui.brewTinyBoost.addEventListener("click", () => craftAndUseRecipe("tinyBoost"));
ui.brewEntangle.addEventListener("click", () => craftAndUseRecipe("entangle"));
ui.brewThorny.addEventListener("click", () => craftAndUseRecipe("thorny"));
ui.brewDustWind.addEventListener("click", () => craftAndUseRecipe("dustWind"));
ui.brewFleet.addEventListener("click", () => craftAndUseRecipe("fleet"));
ui.brewFleet2.addEventListener("click", () => craftAndUseRecipe("fleet2"));
ui.brewFleet3.addEventListener("click", () => craftAndUseRecipe("fleet3"));
ui.brewArcane.addEventListener("click", () => craftAndUseRecipe("arcane"));
ui.brewGatherer.addEventListener("click", () => craftAndUseRecipe("gatherer"));
ui.brewGatherer2.addEventListener("click", () => craftAndUseRecipe("gatherer2"));
ui.brewGatherer3.addEventListener("click", () => craftAndUseRecipe("gatherer3"));
ui.healSmall.addEventListener("click", () => craftAndUseRecipe("smallHeal"));
ui.healLarge.addEventListener("click", () => craftAndUseRecipe("largeHeal"));
ui.healGreat.addEventListener("click", () => craftAndUseRecipe("greatHeal"));
ui.vialTinyBoost.addEventListener("click", () => craftVial("tinyBoost"));
ui.vialEntangle.addEventListener("click", () => craftVial("entangle"));
ui.vialThorny.addEventListener("click", () => craftVial("thorny"));
ui.vialDustWind.addEventListener("click", () => craftVial("dustWind"));
ui.vialFleet.addEventListener("click", () => craftVial("fleet"));
ui.vialFleet2.addEventListener("click", () => craftVial("fleet2"));
ui.vialFleet3.addEventListener("click", () => craftVial("fleet3"));
ui.vialArcane.addEventListener("click", () => craftVial("arcane"));
ui.vialGatherer.addEventListener("click", () => craftVial("gatherer"));
ui.vialGatherer2.addEventListener("click", () => craftVial("gatherer2"));
ui.vialGatherer3.addEventListener("click", () => craftVial("gatherer3"));
ui.vialSmall.addEventListener("click", () => craftVial("smallHeal"));
ui.vialLarge.addEventListener("click", () => craftVial("largeHeal"));
ui.vialGreat.addEventListener("click", () => craftVial("greatHeal"));

const recipeUiBindings = [
  { key: "tinyBoost", row: ui.rowTinyBoost, brew: ui.brewTinyBoost, vial: ui.vialTinyBoost },
  { key: "entangle", row: ui.rowEntangle, brew: ui.brewEntangle, vial: ui.vialEntangle },
  { key: "thorny", row: ui.rowThorny, brew: ui.brewThorny, vial: ui.vialThorny },
  { key: "dustWind", row: ui.rowDustWind, brew: ui.brewDustWind, vial: ui.vialDustWind },
  { key: "fleet", row: ui.rowFleet, brew: ui.brewFleet, vial: ui.vialFleet },
  { key: "fleet2", row: ui.rowFleet2, brew: ui.brewFleet2, vial: ui.vialFleet2 },
  { key: "fleet3", row: ui.rowFleet3, brew: ui.brewFleet3, vial: ui.vialFleet3 },
  { key: "arcane", row: ui.rowArcane, brew: ui.brewArcane, vial: ui.vialArcane },
  { key: "gatherer", row: ui.rowGatherer, brew: ui.brewGatherer, vial: ui.vialGatherer },
  { key: "gatherer2", row: ui.rowGatherer2, brew: ui.brewGatherer2, vial: ui.vialGatherer2 },
  { key: "gatherer3", row: ui.rowGatherer3, brew: ui.brewGatherer3, vial: ui.vialGatherer3 },
  { key: "smallHeal", row: ui.rowSmallHeal, brew: ui.healSmall, vial: ui.vialSmall },
  { key: "largeHeal", row: ui.rowLargeHeal, brew: ui.healLarge, vial: ui.vialLarge },
  { key: "greatHeal", row: ui.rowGreatHeal, brew: ui.healGreat, vial: ui.vialGreat },
];

for (const binding of recipeUiBindings) {
  const help = recipeTooltipText(binding.key);
  binding.brew.title = help;
  binding.vial.title = `Brew into vial. ${help}`;
  binding.row.dataset.help = help;
  binding.brew.dataset.help = help;
  binding.vial.dataset.help = `Brew into vial. ${help}`;
}

function updateActionUI() {
  const near = nearCauldron(150);
  const showPanel = near || world.cauldron.carried;
  ui.actionsPanel.classList.toggle("hidden", !showPanel);
  if (!showPanel) hideCauldronMenu();

  for (const binding of recipeUiBindings) {
    const unlocked = isRecipeUnlocked(binding.key);
    binding.row.classList.toggle("locked", !unlocked);
    const ready = unlocked && near && hasCost(recipeDefs[binding.key].cost);
    binding.brew.disabled = !ready;
    binding.vial.disabled = !ready;
  }

  if (world.cauldron.carried) {
    ui.conjureCauldron.style.display = "block";
    ui.conjureCauldron.disabled = !canConjureCauldron();
    const cd = formatCooldown(world.cauldron.summonCooldown);
    ui.conjureCauldron.textContent =
      world.cauldron.summonCooldown > 0
        ? `Conjure Cauldron (${cd})`
        : "Conjure Cauldron (Spell)";
    const help = "Conjure your cauldron to your position (Spell, key C).";
    ui.conjureCauldron.title = help;
    ui.conjureCauldron.dataset.help = help;
  } else {
    ui.conjureCauldron.style.display = "none";
  }
  updateVialBarUI();
  updatePotionBookUI();
  updateQuestLogUI();
  updateLegendUI();
}

function spawnIngredient(x, yHint = null) {
  const t = Math.random();
  let kind = "flower";
  if (t < 0.3) kind = "herb";
  else if (t < 0.58) kind = "root";

  const baseY = yHint ?? rand(state.cameraY - depthViewSpan * 0.5, state.cameraY + depthViewSpan * 0.5);
  const nearTrees = trees.filter((tr) => Math.abs(tr.x - x) < 180 && Math.abs(tr.y - baseY) < 180);
  const nearRocks = terrain.boulders.filter((b) => Math.abs(b.x - x) < 180 && Math.abs(b.y - baseY) < 160);
  let y = baseY;

  if (kind === "herb" && nearRocks.length > 0) {
    const rock = nearRocks[Math.floor(Math.random() * nearRocks.length)];
    y = rock.y + rand(-24, 24);
  } else if ((kind === "root" || kind === "flower") && nearTrees.length > 0 && Math.random() > 0.18) {
    const tr = nearTrees[Math.floor(Math.random() * nearTrees.length)];
    y = tr.y + rand(-26, 30);
  } else if (kind === "flower") {
    // Open-plain flowers: bias away from dense tree/rock footprints.
    for (let tries = 0; tries < 7; tries += 1) {
      const cand = baseY + rand(-90, 90);
      const treeNear = trees.some((tr) => Math.abs(tr.x - x) < 120 && Math.abs(tr.y - cand) < 42);
      const rockNear = terrain.boulders.some((b) => Math.abs(b.x - x) < 95 && Math.abs(b.y - cand) < 32);
      if (!treeNear && !rockNear) {
        y = cand;
        break;
      }
    }
  }

  ingredients.push({ x, y, r: 16, kind });
}

function spawnIngredientKind(kind, x, y = state.cameraY + rand(-depthViewSpan * 0.5, depthViewSpan * 0.5)) {
  ingredients.push({
    x,
    y,
    r: 16,
    kind,
  });
}

function resolveTerrainCollisionForEntity(entity, bodyR, inputX = 0, inputY = 0, pad = 0.9) {
  for (let pass = 0; pass < 3; pass += 1) {
    let adjusted = false;

    for (const b of terrain.boulders) {
      const dx = entity.x - b.x;
      const dy = entity.y - b.y;
      const d = Math.hypot(dx, dy);
      const rockCollider = b.collider ?? b.r * 0.42;
      const minD = bodyR + rockCollider + pad;
      if (d >= minD) continue;
      const push = minD - Math.max(d, 0.0001);
      if (d > 0.0001) {
        entity.x += (dx / d) * push;
        entity.y += (dy / d) * push;
      } else {
        const nx = Math.abs(inputX) + Math.abs(inputY) > 0.001 ? -inputX : rand(-1, 1);
        const ny = Math.abs(inputX) + Math.abs(inputY) > 0.001 ? -inputY : rand(-1, 1);
        const nLen = Math.hypot(nx, ny) || 1;
        entity.x += (nx / nLen) * push;
        entity.y += (ny / nLen) * push;
      }
      adjusted = true;
    }

    if (!adjusted) break;
  }
}

function enemyTemplate(type) {
  if (type === "bat") return { hp: 18, speed: 95, dmg: 7, size: 15, color: "#5a486b" };
  if (type === "rat") return { hp: 24, speed: 78, dmg: 8, size: 16, color: "#5f5551" };
  if (type === "goblin") return { hp: 42, speed: 66, dmg: 12, size: 22, color: "#67803f" };
  return { hp: 20, speed: 88, dmg: 7, size: 16, color: "#3d4f59" };
}

function spawnEnemy(x, yHint = null) {
  const types = ["bat", "rat", "goblin", "crow"];
  const type = types[Math.floor(Math.random() * types.length)];
  const t = enemyTemplate(type);
  const y = yHint ?? state.cameraY + rand(-depthViewSpan * 0.46, depthViewSpan * 0.46);
  enemies.push({
    type,
    x,
    y,
    homeX: x,
    homeY: y,
    hp: t.hp,
    maxHp: t.hp,
    speed: t.speed,
    dmg: t.dmg,
    size: t.size,
    color: t.color,
    atkCd: rand(0.5, 1.4),
    slow: 0,
    engaged: false,
    wanderTimer: rand(0.8, 2.3),
    wanderDirX: rand(-1, 1),
    wanderDirY: rand(-1, 1),
    rooted: 0,
  });
}

function chunkKey(cx, cy) {
  return `${cx},${cy}`;
}

function chunkBounds(cx, cy) {
  return {
    x0: cx * chunkSize,
    x1: (cx + 1) * chunkSize,
    y0: cy * chunkDepthSize,
    y1: (cy + 1) * chunkDepthSize,
  };
}

function hash2(x, y) {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return v - Math.floor(v);
}

function createTree(x, y) {
  const shapeRoll = Math.random();
  const shape = shapeRoll < 0.34 ? "oak" : shapeRoll < 0.68 ? "pine" : "broad";
  const hBase = shape === "pine" ? rand(165, 255) : rand(125, 230);
  const trunkScale = shape === "broad" ? rand(1.05, 1.35) : rand(0.82, 1.18);
  const canopyScaleX =
    shape === "pine" ? rand(0.7, 0.95) : shape === "broad" ? rand(1.15, 1.45) : rand(0.85, 1.2);
  const canopyScaleY = shape === "pine" ? rand(0.8, 1.08) : rand(0.9, 1.2);
  const leafTone = shape === "pine" ? rand(0.78, 0.92) : rand(0.9, 1.08);
  return {
    x,
    y,
    h: hBase,
    shape,
    trunkScale,
    canopyScaleX,
    canopyScaleY,
    leafTone,
    lean: rand(-0.05, 0.05),
    // Base-only interaction footprint: trunk touches the ground, canopy does not.
    baseCollider: 4.8 + trunkScale * 2.2,
    collider: 4.8 + trunkScale * 2.2,
    blockOffsetY: 3,
  };
}

function sceneryBlocked(x, y, r = 0) {
  for (const b of terrain.boulders) {
    if (Math.hypot(x - b.x, y - b.y) < b.r + r + 12) return true;
  }
  for (const t of trees) {
    if (t.fallen) continue;
    if (Math.hypot(x - t.x, y - t.y) < t.collider + r + 16) return true;
  }
  return false;
}

function ensureSceneryChunk(cx, cy) {
  const key = chunkKey(cx, cy);
  if (sceneryChunks.has(key)) return;
  sceneryChunks.add(key);
  const { x0, x1, y0, y1 } = chunkBounds(cx, cy);
  const biome = hash2(cx, cy); // lower => open, higher => dense forest
  const treeCount = 3 + Math.floor(biome * 10);
  const rockClusterCount = biome < 0.35 ? 2 : 3 + Math.floor(hash2(cx + 13, cy - 7) * 3);

  for (let c = 0; c < rockClusterCount; c += 1) {
    const rcx = rand(x0 + 110, x1 - 110);
    const rcy = rand(y0 + 85, y1 - 85);
    const members = 4 + Math.floor(Math.random() * 5);
    for (let m = 0; m < members; m += 1) {
      for (let tries = 0; tries < 14; tries += 1) {
        const x = rcx + rand(-54, 54);
        const y = rcy + rand(-46, 46);
        const r = rand(7, 17);
        const nearTree = trees.some((t) => Math.hypot(x - t.x, y - t.y) < t.collider + r + 12);
        if (nearTree) continue;
        const nearRock = terrain.boulders.some((b) => Math.hypot(x - b.x, y - b.y) < b.r + r + 4);
        if (nearRock) continue;
        terrain.boulders.push({
          x,
          y,
          r,
          collider: r * 0.42,
          tone: rand(0.84, 1.16),
          rot: rand(-0.45, 0.45),
        });
        break;
      }
    }
  }

  for (let i = 0; i < treeCount; i += 1) {
    for (let tries = 0; tries < 16; tries += 1) {
      const x = rand(x0 + 80, x1 - 80);
      const y = rand(y0 + 70, y1 - 70);
      if (Math.hypot(x - player.x, y - player.y) < 120) continue;
      if (Math.hypot(x - world.cauldron.x, y - world.cauldron.y) < 95) continue;
      if (sceneryBlocked(x, y, 14)) continue;
      trees.push(createTree(x, y));
      break;
    }
  }
}

function ensurePerchChunk(cx, cy) {
  const key = chunkKey(cx, cy);
  if (perchChunks.has(key)) return;
  perchChunks.add(key);
  const { x0, x1, y0, y1 } = chunkBounds(cx, cy);
  if (hash2(cx + 4.1, cy - 9.7) > 0.68) return;
  const count = 1 + (hash2(cx - 2.6, cy + 5.8) > 0.72 ? 1 : 0);
  for (let i = 0; i < count; i += 1) {
    perches.push({
      x: rand(x0 + 90, x1 - 90),
      y: rand(y0 + 70, y1 - 70),
    });
  }
}

function ensureIngredientChunk(cx, cy) {
  const key = chunkKey(cx, cy);
  if (ingredientChunks.has(key)) return;
  ingredientChunks.add(key);
  const { x0, x1, y0, y1 } = chunkBounds(cx, cy);
  const count = 4 + Math.floor(Math.random() * 4);
  for (let i = 0; i < count; i += 1) {
    spawnIngredient(rand(x0 + 30, x1 - 30), rand(y0 + 30, y1 - 30));
  }
}

function ensureEnemyChunk(cx, cy) {
  const key = chunkKey(cx, cy);
  if (enemyChunks.has(key)) return;
  enemyChunks.add(key);
  const { x0, x1, y0, y1 } = chunkBounds(cx, cy);
  const count = 1 + Math.floor(Math.random() * 2);
  for (let i = 0; i < count; i += 1) {
    spawnEnemy(rand(x0 + 60, x1 - 60), rand(y0 + 60, y1 - 60));
  }
}

function ensureWorldGeneration() {
  const pcx = Math.floor(player.x / chunkSize);
  const pcy = Math.floor(player.y / chunkDepthSize);
  for (let cx = pcx - 2; cx <= pcx + 2; cx += 1) {
    for (let cy = pcy - 2; cy <= pcy + 2; cy += 1) {
      ensureSceneryChunk(cx, cy);
      ensurePerchChunk(cx, cy);
      ensureIngredientChunk(cx, cy);
      ensureEnemyChunk(cx, cy);
    }
  }
}

function spawnZone(id) {
  if (zonesSpawned.has(id)) return;
  const zone = zoneDefs.find((z) => z.id === id);
  if (!zone) return;
  zonesSpawned.add(id);
  for (let i = 0; i < zone.count; i += 1) {
    spawnEnemy(rand(zone.start, zone.end));
  }
}

function initWorld() {
  trees.length = 0;
  terrain.boulders.length = 0;
  terrain.rubble.length = 0;
  perches.length = 0;
  owl = null;
  ingredients.length = 0;
  enemies.length = 0;
  ingredientChunks.clear();
  enemyChunks.clear();
  sceneryChunks.clear();
  perchChunks.clear();
  ensureWorldGeneration();
}

function nearestEnemy(from, radius = 260) {
  let best = null;
  let bestD = radius;
  for (const e of enemies) {
    const d = dist(from, e);
    if (d < bestD) {
      best = e;
      bestD = d;
    }
  }
  return best;
}

function applyDamage(enemy, amount) {
  enemy.hp -= amount;
  enemy.slow = Math.max(enemy.slow, 0.25);
  enemy.engaged = true;
  effects.push({ x: enemy.x, y: enemy.y - 16, ttl: 0.4, kind: "hit" });
}

function attackMelee() {
  if (player.meleeCooldown > 0) return;
  player.meleeCooldown = 0.35;
  const range = 96;
  const offsetX = 34 * player.face;
  let hit = false;
  for (const e of enemies) {
    const dx = e.x - (player.x + offsetX);
    const dy = e.y - player.y;
    if (Math.hypot(dx, dy) < range + e.size) {
      const dmg = player.buffs.arcane > 0 ? 24 : 16;
      applyDamage(e, dmg);
      hit = true;
    }
  }
  if (hit) state.lastCombatTime = state.time;
}

function attackRange() {
  if (!hasAbility("bolt")) {
    if (player.rangeCooldown <= 0) {
      player.rangeCooldown = 0.3;
      setMessage("Craft Forest Wand at Builder's Block to unlock Bolt.", 1.5);
    }
    return;
  }
  if (player.rangeCooldown > 0) return;
  if (player.resources.dust < 2) {
    player.rangeCooldown = 0.22;
    setMessage("Need 2 Forest Dust for Bolt.", 1.2);
    return;
  }
  const target = nearestEnemy(player, 280);
  if (!target) {
    player.rangeCooldown = 0.2;
    setMessage("Move closer to engage.", 1.3);
    return;
  }
  player.rangeCooldown = 0.65;
  player.resources.dust -= 2;
  const aimX = target.x - player.x;
  const aimY = target.y - player.y;
  const mag = Math.hypot(aimX, aimY) || 1;
  const speed = 430;
  projectiles.push({
    x: player.x + player.face * 14,
    y: player.y - 10,
    vx: (aimX / mag) * speed,
    vy: (aimY / mag) * speed,
    ttl: 1.8,
    r: 8,
    from: "player",
    dmg: player.buffs.arcane > 0 ? 11 : 7,
  });
  state.lastCombatTime = state.time;
}

function spawnOwl(perch) {
  owl = {
    x: perch.x,
    y: perch.y - 35,
    life: 30,
    shootCd: rand(0.6, 1.2),
    departing: false,
    flyVX: 0,
    flyVY: 0,
  };
  setMessage("An owl joins you.");
}

function resolvePlayerTreeCollisions(inputX = 0, inputY = 0) {
  const pad = 1.2;
  const footR = player.r * 0.47;
  const resolveCircle = (cx, cy, radius) => {
    const dx = player.x - cx;
    const dy = player.y - cy;
    const d = Math.hypot(dx, dy);
    const minD = footR + radius + pad;
    if (d >= minD) return false;

    const push = minD - Math.max(d, 0.0001);
    if (d > 0.0001) {
      player.x += (dx / d) * push;
      player.y += (dy / d) * push;
    } else {
      const nx = Math.abs(inputX) + Math.abs(inputY) > 0.001 ? -inputX : rand(-1, 1);
      const ny = Math.abs(inputX) + Math.abs(inputY) > 0.001 ? -inputY : rand(-1, 1);
      const nLen = Math.hypot(nx, ny) || 1;
      player.x += (nx / nLen) * push;
      player.y += (ny / nLen) * push;
    }
    return true;
  };

  for (let pass = 0; pass < 4; pass += 1) {
    let adjusted = false;
    for (const t of trees) {
      if (t.fallen) continue;
      const base = treeBaseCenter(t);
      if (resolveCircle(base.x, base.y, treeBaseRadius(t))) adjusted = true;
    }
    const tempPlayer = { x: player.x, y: player.y };
    resolveTerrainCollisionForEntity(tempPlayer, footR * 0.68, inputX, inputY, 0.2);
    if (tempPlayer.x !== player.x || tempPlayer.y !== player.y) {
      player.x = tempPlayer.x;
      player.y = tempPlayer.y;
      adjusted = true;
    }

    const c = world.cauldron;
    if (c.visible && !c.carried && c.flyState === "none") {
      // Approximate cauldron bowl footprint across full width to prevent side clipping.
      const cauldronY = c.y + 4;
      const rimOffset = 15.5;
      const centerR = 10.2;
      const sideR = 8.9;
      if (resolveCircle(c.x - rimOffset, cauldronY, sideR)) adjusted = true;
      if (resolveCircle(c.x, cauldronY, centerR)) adjusted = true;
      if (resolveCircle(c.x + rimOffset, cauldronY, sideR)) adjusted = true;
    }
    const b = world.builderBlock;
    if (b.visible) {
      const blockY = b.y + 2;
      if (resolveCircle(b.x, blockY, 13.5)) adjusted = true;
    }
    if (!adjusted) break;
  }
}

function handleInput(dt) {
  let mx = 0;
  let my = 0;
  if (keys.has("a") || keys.has("arrowleft")) mx -= 1;
  if (keys.has("d") || keys.has("arrowright")) mx += 1;
  if (keys.has("w") || keys.has("arrowup")) my -= 1;
  if (keys.has("s") || keys.has("arrowdown")) my += 1;

  const mounting =
    world.cauldron.flyState === "rise" ||
    world.cauldron.flyState === "hover" ||
    world.cauldron.flyState === "drop" ||
    world.cauldron.flyState === "exitRise" ||
    world.cauldron.flyState === "exitDrop";
  if (mounting) {
    mx = 0;
    my = 0;
  }

  if (mx > 0.2) player.face = 1;
  if (mx < -0.2) player.face = -1;

  // Match perceived screen speed across axes under perspective projection.
  const floor = groundBounds();
  const depthHeight = floor.bottom - floor.top;
  const yAxisScale = depthViewSpan / Math.max(1, depthHeight);
  let vx = mx;
  let vy = my * yAxisScale;
  const len = Math.hypot(vx, vy);
  if (len > 1) {
    vx /= len;
    vy /= len;
  }

  if (Math.hypot(vx, vy) > 0.06) {
    if (Math.abs(vy) > Math.abs(vx) * 0.82) {
      player.look = vy < 0 ? "north" : "south";
    } else {
      player.look = vx >= 0 ? "east" : "west";
    }
  }

  const speedBoost = player.buffs.fleet > 0 ? 1.45 : 1;
  const dustWindBoost = player.buffs.dustWind > 0 ? 2 : 1;
  const owlBoost = owl ? 1.12 : 1;
  const flyBoost = world.cauldron.flyState === "flying" ? 2 : 1;
  const move = player.speed * speedBoost * dustWindBoost * owlBoost * flyBoost;
  player.x += vx * move * dt;
  player.y += vy * move * dt;

  resolvePlayerTreeCollisions(vx, vy);

  if (keys.has("q")) attackMelee();
  if (keys.has("e")) attackRange();
  if (keys.has("c")) {
    keys.delete("c");
    tryConjureCauldron();
  }
}

function updatePlayerAnimation(dt) {
  const a = player.anim;
  const frameDt = Math.max(dt, 0.0001);
  const rawVX = (player.x - a.prevX) / frameDt;
  const rawVY = (player.y - a.prevY) / frameDt;
  const smooth = Math.min(1, dt * 9);
  a.velX += (rawVX - a.velX) * smooth;
  a.velY += (rawVY - a.velY) * smooth;
  const speed = Math.hypot(a.velX, a.velY);
  a.speedNorm = clamp(speed / (player.speed * 1.45), 0, 1);
  a.gait += dt * (1.8 + a.speedNorm * 6.2);
  const leanTarget = clamp(a.velX / (player.speed * 1.2), -1, 1) * 0.32;
  a.lean += (leanTarget - a.lean) * Math.min(1, dt * 6.8);
  a.bounce = Math.sin(a.gait * 2) * a.speedNorm * 1.1;
  a.staffLag += ((-a.lean * 0.22) - a.staffLag) * Math.min(1, dt * 6);
  a.prevX = player.x;
  a.prevY = player.y;
}

function updateAutoPickup() {
  if (world.cauldron.flyState !== "none") return;
  const pickupRange = player.buffs.gatherer > 0 ? 86 : 30;
  for (let i = ingredients.length - 1; i >= 0; i -= 1) {
    if (dist(player, ingredients[i]) > pickupRange) continue;
    const item = ingredients[i];
    pickupFx.push({
      x: item.x,
      y: item.y,
      kind: item.kind,
      t: 0,
      dur: 0.42,
    });
    if (item.kind === "herb") player.resources.herbs += 1;
    if (item.kind === "flower") player.resources.flowers += 1;
    if (item.kind === "root") player.resources.roots += 1;
    if (item.kind === "dust") player.resources.dust += 1;
    if (item.kind === "ore") player.resources.ores += 1;
    if (item.kind === "gem") player.resources.gems += 1;
    if (item.kind === "wood") player.resources.wood += 1;
    ingredients.splice(i, 1);
  }
}

function updateCauldron(dt) {
  const c = world.cauldron;
  c.summonCooldown = Math.max(0, c.summonCooldown - dt);
  if (c.flyState === "rise") {
    c.flyStateTime = Math.max(0, c.flyStateTime - dt);
    const progress = 1 - c.flyStateTime / 0.45;
    const targetX = c.x;
    const targetY = c.y - 55;
    player.x = c.mountFrom.x + (targetX - c.mountFrom.x) * clamp(progress, 0, 1);
    player.y = c.mountFrom.y + (targetY - c.mountFrom.y) * clamp(progress, 0, 1);
    if (c.flyStateTime <= 0) {
      c.flyState = "hover";
      c.flyStateTime = 0.2;
    }
    return;
  }
  if (c.flyState === "hover") {
    c.flyStateTime = Math.max(0, c.flyStateTime - dt);
    player.x = c.x;
    player.y = c.y - 55;
    if (c.flyStateTime <= 0) {
      c.flyState = "drop";
      c.flyStateTime = 0.35;
    }
    return;
  }
  if (c.flyState === "drop") {
    c.flyStateTime = Math.max(0, c.flyStateTime - dt);
    const progress = 1 - c.flyStateTime / 0.35;
    const topY = c.y - 55;
    const seatY = c.y - 8;
    player.x = c.x;
    player.y = topY + (seatY - topY) * clamp(progress, 0, 1);
    c.liftVisual = 12 * clamp(progress, 0, 1);
    if (c.flyStateTime <= 0) {
      c.flyState = "flying";
      setMessage("Flying Cauldron active for 20s.");
    }
    return;
  }

  if (c.flyState === "flying") {
    c.flyTimer = Math.max(0, c.flyTimer - dt);
    c.visible = true;
    c.carried = false;
    c.mode = "rest";
    c.liftVisual = 16 + Math.sin(state.time * 4.2) * 1.3;
    c.x = player.x;
    c.y = player.y + 20;
    if (c.flyTimer <= 0) {
      c.flyState = "exitRise";
      c.flyStateTime = 0.28;
      c.mountFrom.x = player.x;
      c.mountFrom.y = player.y;
      c.landingPending = false;
      setMessage("Flying Cauldron ending.");
    }
    return;
  }
  if (c.flyState === "exitRise") {
    c.flyStateTime = Math.max(0, c.flyStateTime - dt);
    const progress = 1 - c.flyStateTime / 0.28;
    const seatY = c.y - 20;
    const hoverY = c.y - 58;
    player.x = c.x;
    player.y = seatY + (hoverY - seatY) * clamp(progress, 0, 1);
    c.liftVisual = 16;
    if (c.flyStateTime <= 0) {
      c.flyState = "exitDrop";
      c.flyStateTime = 0.38;
      c.mountFrom.x = player.x;
      c.mountFrom.y = player.y;
    }
    return;
  }
  if (c.flyState === "exitDrop") {
    c.flyStateTime = Math.max(0, c.flyStateTime - dt);
    const progress = 1 - c.flyStateTime / 0.38;
    const standX = c.x + player.face * 24;
    const standY = c.y - 16;
    player.x = c.mountFrom.x + (standX - c.mountFrom.x) * clamp(progress, 0, 1);
    player.y = c.mountFrom.y + (standY - c.mountFrom.y) * clamp(progress, 0, 1);
    c.liftVisual = 16 * (1 - clamp(progress, 0, 1));
    if (c.flyStateTime <= 0) {
      c.flyState = "none";
      c.flyTimer = 0;
      c.liftVisual = 0;
      c.mode = "rest";
      c.restTimer = 28;
      player.x = standX;
      player.y = standY;
      setMessage("Flying Cauldron ended. Conjure cooldown: 5:00.");
    }
    return;
  }
  c.flyTimer = 0;
  c.liftVisual = 0;
  if (c.carried && !c.visible) return;

  c.bob += dt * 2.2;
  const d = Math.hypot(player.x - c.x, player.y - c.y);

  if (c.mode === "rest") {
    c.restTimer -= dt;
    if (c.restTimer <= 0 && d > 520) {
      c.mode = "follow";
      c.followTimer = rand(2.4, 3.6);
      setMessage("Cauldron slowly drifts closer.", 1.2);
    }
    return;
  }

  c.followTimer -= dt;
  const targetX = player.x - player.face * 125;
  const targetY = player.y + 36;
  const dx = targetX - c.x;
  const dy = targetY - c.y;
  const distance = Math.hypot(dx, dy) || 1;
  const step = Math.min(distance, 62 * dt);
  c.x += (dx / distance) * step;
  c.y += (dy / distance) * step;

  if (c.followTimer <= 0 || d < 180) {
    c.mode = "rest";
    c.restTimer = rand(44, 72);
  }
}

function updateEnemies(dt) {
  for (const e of enemies) {
    const d = dist(player, e);
    e.atkCd -= dt;
    e.slow = Math.max(0, e.slow - dt);
    e.rooted = Math.max(0, (e.rooted || 0) - dt);

    const entangleAffecting = player.buffs.entangle > 0 && d < 165;
    if (entangleAffecting) {
      e.slow = Math.max(e.slow, 0.2);
      if (d < e.size + player.r + 56) {
        e.rooted = Math.max(e.rooted, 0.22);
      }
    }

    if (!e.engaged && d < 145) e.engaged = true;
    if (e.engaged && d > 300) e.engaged = false;

    if (e.rooted <= 0) {
      if (e.engaged) {
        const dirX = d > 0.1 ? (player.x - e.x) / d : 0;
        const dirY = d > 0.1 ? (player.y - e.y) / d : 0;
        const entangleSlow = entangleAffecting ? 0.45 : 1;
        const speedNerf = (e.slow > 0 ? 0.62 : 1) * entangleSlow;
        e.x += dirX * e.speed * speedNerf * dt;
        e.y += dirY * e.speed * 0.75 * speedNerf * dt;

        if (d < e.size + player.r + 5 && e.atkCd <= 0 && player.hurtCooldown <= 0) {
          e.atkCd = rand(1.0, 1.6);
          const dmgMult = world.cauldron.flyState === "flying" ? 0.25 : 1;
          player.hp -= e.dmg * dmgMult;
          player.hurtCooldown = 0.22;
          state.lastCombatTime = state.time;
          effects.push({ x: player.x, y: player.y - 30, ttl: 0.4, kind: "hurt" });
        }
      } else {
        e.wanderTimer -= dt;
        if (e.wanderTimer <= 0) {
          e.wanderTimer = rand(1.2, 2.6);
          e.wanderDirX = rand(-1, 1);
          e.wanderDirY = rand(-1, 1);
        }
        e.x += e.wanderDirX * e.speed * 0.08 * dt;
        e.y += e.wanderDirY * e.speed * 0.06 * dt;

        const hdx = e.homeX - e.x;
        const hdy = e.homeY - e.y;
        e.x += hdx * Math.min(1, dt * 0.35);
        e.y += hdy * Math.min(1, dt * 0.35);
      }

      resolveTerrainCollisionForEntity(e, e.size * 0.48, e.wanderDirX || 0, e.wanderDirY || 0, 0.7);
    } else if (d < e.size + player.r + 5 && e.atkCd <= 0 && player.hurtCooldown <= 0) {
      e.atkCd = rand(1.0, 1.6);
      const dmgMult = world.cauldron.flyState === "flying" ? 0.25 : 1;
      player.hp -= e.dmg * dmgMult;
      player.hurtCooldown = 0.22;
      state.lastCombatTime = state.time;
      effects.push({ x: player.x, y: player.y - 30, ttl: 0.4, kind: "hurt" });
    }
    // Unbounded world: keep natural motion and terrain collisions without hard map edges.
  }

  for (let i = enemies.length - 1; i >= 0; i -= 1) {
    if (enemies[i].hp > 0) continue;
    const dead = enemies[i];
    state.lastCombatTime = state.time;
    const nearPerch = perches.find((p) => Math.hypot(p.x - dead.x, p.y - dead.y) < 135);
    if (nearPerch && !owl && Math.random() < 0.1375) {
      spawnOwl(nearPerch);
    }
    if (Math.random() > 0.55) spawnIngredient(dead.x + rand(-35, 35));
    const dustDrop = Math.floor(rand(0, 5));
    for (let n = 0; n < dustDrop; n += 1) {
      spawnIngredientKind("dust", dead.x + rand(-28, 28), dead.y + rand(-18, 18));
    }
    enemies.splice(i, 1);
  }
}

function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i -= 1) {
    const p = projectiles[i];
    p.ttl -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    for (const e of enemies) {
      if (Math.hypot(e.x - p.x, e.y - p.y) < e.size + p.r) {
        applyDamage(e, p.dmg);
        p.ttl = -1;
        break;
      }
    }

    if (p.ttl <= 0) projectiles.splice(i, 1);
  }
}

function updateOwls(dt) {
  if (!owl) return;
  if (!owl.departing) {
    owl.life -= dt;
    owl.shootCd -= dt;

    const targetX = player.x - 45 * player.face;
    const targetY = player.y - 68;
    owl.x += (targetX - owl.x) * Math.min(1, dt * 4.3);
    owl.y += (targetY - owl.y) * Math.min(1, dt * 4.3);

    if (owl.shootCd <= 0) {
      const target = nearestEnemy(owl, 250);
      if (target && target.engaged) {
        const dx = target.x - owl.x;
        const dy = target.y - owl.y;
        const mag = Math.hypot(dx, dy) || 1;
        projectiles.push({
          x: owl.x,
          y: owl.y,
          vx: (dx / mag) * 340,
          vy: (dy / mag) * 340,
          ttl: 1.8,
          r: 7,
          from: "player",
          dmg: 4,
        });
      }
      owl.shootCd = rand(0.9, 1.5);
    }
  } else {
    owl.x += owl.flyVX * dt;
    owl.y += owl.flyVY * dt;
  }

  if (!owl.departing && owl.life <= 0) {
    owl.departing = true;
    owl.flyVX = 180 + rand(30, 80);
    owl.flyVY = -(160 + rand(30, 90));
    setMessage("An owl returns to the canopy.", 1.8);
  }

  if (owl.departing) {
    const p = project(owl.x, owl.y);
    if (p.x < -140 || p.x > canvas.width + 140 || p.y < -140 || p.y > canvas.height + 140) {
      owl = null;
    }
  }
}

function resolveRockHold(target) {
  const idx = terrain.boulders.indexOf(target);
  if (idx < 0) return;
  terrain.boulders.splice(idx, 1);
  terrain.rubble.push({
    x: target.x,
    y: target.y,
    ttl: 90,
    r: target.r * 0.7,
    rot: rand(-0.2, 0.2),
  });

  const roll = Math.random();
  const gemChance = 0.05;
  const baseOreChance = 0.3;
  const oreChance = Math.min(1 - gemChance, baseOreChance * oreChanceMultiplier());
  if (roll < gemChance) {
    const count = 1 + (Math.random() < 0.25 ? 1 : 0);
    for (let i = 0; i < count; i += 1) {
      spawnIngredientKind("gem", target.x + rand(-12, 12), target.y + rand(-10, 10));
    }
    setMessage(`Rock cracked: +${count} gem${count > 1 ? "s" : ""}.`, 1.8);
    return;
  }
  if (roll < gemChance + oreChance) {
    const count = 1 + Math.floor(Math.random() * 2);
    for (let i = 0; i < count; i += 1) {
      spawnIngredientKind("ore", target.x + rand(-16, 16), target.y + rand(-12, 12));
    }
    setMessage(`Rock yielded ${count} ore.`, 1.8);
    return;
  }
  setMessage("Rock crumbled into rubble.", 1.6);
}

function resolveTreeHold(target) {
  if (target.fallen) return;
  target.fallen = true;
  target.rumble = 0;
  target.fallDir = player.x <= target.x ? 1 : -1;
  target.fallenTimer = 4.5;
  const count = 4 + Math.floor(Math.random() * 5);
  for (let i = 0; i < count; i += 1) {
    spawnIngredientKind("wood", target.x + target.fallDir * rand(24, 58), target.y + rand(-12, 12));
  }
  setMessage("Tree toppled.", 1.4);
}

function updateHoldActions(dt) {
  for (const b of terrain.boulders) b.rumble = Math.max(0, (b.rumble || 0) - dt);
  for (const t of trees) t.rumble = Math.max(0, (t.rumble || 0) - dt);

  const action = state.holdAction;
  if (!action) return;
  if (!mouse.down) {
    state.holdAction = null;
    return;
  }

  if (action.kind === "rock") {
    if (!terrain.boulders.includes(action.target) || !canReachRock(action.target)) {
      state.holdAction = null;
      return;
    }
  } else if (action.kind === "tree") {
    if (!trees.includes(action.target) || action.target.fallen || !canReachTreeBase(action.target)) {
      state.holdAction = null;
      return;
    }
  }

  action.elapsed += dt;
  action.rumbleTick += dt;
  if (action.rumbleTick >= 0.08) {
    action.rumbleTick = 0;
    action.target.rumble = Math.max(action.target.rumble || 0, 0.12);
  }

  if (action.elapsed < action.duration) return;

  if (action.kind === "rock") resolveRockHold(action.target);
  else resolveTreeHold(action.target);
  state.holdAction = null;
}

function updateAreas() {
  if (player.x > 3200 && state.unlockedAreas < 2) {
    state.unlockedAreas = 2;
    spawnZone(2);
    setMessage("Area 2 discovered.");
  }
  if (player.x > 7100 && state.unlockedAreas < 3) {
    state.unlockedAreas = 3;
    spawnZone(3);
    setMessage("Area 3 discovered.");
  }

  if (player.x < 3200) state.area = 1;
  else if (player.x < 7100) state.area = 2;
  else state.area = 3;
}

function update(dt) {
  if (state.gameOver) return;

  state.time += dt;
  state.messageTimer = Math.max(0, state.messageTimer - dt);
  player.meleeCooldown = Math.max(0, player.meleeCooldown - dt);
  player.rangeCooldown = Math.max(0, player.rangeCooldown - dt);
  player.hurtCooldown = Math.max(0, player.hurtCooldown - dt);
  player.buffs.entangle = Math.max(0, player.buffs.entangle - dt);
  player.buffs.dustWind = Math.max(0, player.buffs.dustWind - dt);
  player.buffs.fleet = Math.max(0, player.buffs.fleet - dt);
  player.buffs.arcane = Math.max(0, player.buffs.arcane - dt);
  player.buffs.gatherer = Math.max(0, player.buffs.gatherer - dt);

  if (player.effects.thornyTicks > 0) {
    player.effects.thornyTickTimer += dt;
    while (player.effects.thornyTickTimer >= 1 && player.effects.thornyTicks > 0) {
      player.effects.thornyTickTimer -= 1;
      player.effects.thornyTicks -= 1;
      player.hp = clamp(player.hp + 1, 0, player.maxHp);
    }
  } else {
    player.effects.thornyTickTimer = 0;
  }

  handleInput(dt);
  updatePlayerAnimation(dt);
  ensureWorldGeneration();
  updateAutoPickup();
  updateCauldron(dt);
  updateEnemies(dt);
  updateProjectiles(dt);
  updateOwls(dt);
  updateHoldActions(dt);
  updateAreas();
  updateActionUI();

  if (state.time - state.lastCombatTime > 3 && player.hp > 0) {
    const heal = (1.2 + (owl ? 0.75 : 0)) * dt;
    player.hp = clamp(player.hp + heal, 0, player.maxHp);
  }

  if (player.hp <= 0) {
    player.hp = 0;
    state.gameOver = true;
    setMessage("Forester has fallen. Reload to try again.", 999);
  }

  for (let i = effects.length - 1; i >= 0; i -= 1) {
    effects[i].ttl -= dt;
    if (effects[i].ttl <= 0) effects.splice(i, 1);
  }
  for (let i = pickupFx.length - 1; i >= 0; i -= 1) {
    pickupFx[i].t += dt;
    if (pickupFx[i].t >= pickupFx[i].dur) pickupFx.splice(i, 1);
  }
  for (let i = trees.length - 1; i >= 0; i -= 1) {
    const t = trees[i];
    if (!t.fallen) continue;
    t.fallenTimer = (t.fallenTimer ?? 4.5) - dt;
    if (t.fallenTimer <= 0) trees.splice(i, 1);
  }
  for (let i = terrain.rubble.length - 1; i >= 0; i -= 1) {
    terrain.rubble[i].ttl -= dt;
    if (terrain.rubble[i].ttl <= 0) terrain.rubble.splice(i, 1);
  }

  state.cameraLiftPx = 0;
  state.cameraX += (player.x - state.cameraX) * Math.min(1, dt * 5);
  state.cameraY += (player.y - state.cameraY) * Math.min(1, dt * 5);
}

function drawGradientSky() {
  const floor = groundBounds();
  const skyBottom = floor.top;
  const g = ctx.createLinearGradient(0, 0, 0, skyBottom);
  g.addColorStop(0, "#6eb8e7");
  g.addColorStop(0.52, "#89c9eb");
  g.addColorStop(1, "#b4deef");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, skyBottom);

  // Sun glow gives world scale without requiring extreme geometric curvature.
  const sunX = canvas.width * 0.78;
  const sunY = skyBottom * 0.24;
  const sun = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, skyBottom * 0.62);
  sun.addColorStop(0, "rgba(255,244,202,0.65)");
  sun.addColorStop(0.4, "rgba(255,238,180,0.22)");
  sun.addColorStop(1, "rgba(255,238,180,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, canvas.width, skyBottom);

  // High cloud bands (screen-space) to keep background feeling alive and expansive.
  for (let layer = 0; layer < 2; layer += 1) {
    const speed = 0.015 + layer * 0.012;
    const baseY = skyBottom * (0.2 + layer * 0.18);
    const alpha = 0.09 - layer * 0.02;
    ctx.fillStyle = `rgba(236,248,255,${alpha.toFixed(3)})`;
    for (let i = -2; i < 11; i += 1) {
      const x = ((i * 260 - state.cameraX * speed) % (canvas.width + 360)) - 360;
      const w = 180 + ((i + layer * 2) % 4) * 36;
      const h = 24 + ((i + layer) % 3) * 8;
      ctx.beginPath();
      ctx.ellipse(x + w * 0.5, baseY, w * 0.52, h, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Horizon haze for depth cue.
  const haze = ctx.createLinearGradient(0, skyBottom - 42, 0, skyBottom + 12);
  haze.addColorStop(0, "rgba(205,234,244,0)");
  haze.addColorStop(1, "rgba(205,234,244,0.4)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, skyBottom - 42, canvas.width, 54);
}

function drawDistantMountains() {
  const floor = groundBounds();
  const horizon = floor.top;
  const mountainBase = horizon - 4;

  const mg = ctx.createLinearGradient(0, horizon - 130, 0, horizon + 10);
  mg.addColorStop(0, "rgba(86, 124, 138, 0.75)");
  mg.addColorStop(1, "rgba(62, 93, 86, 0.7)");
  ctx.fillStyle = mg;

  const peaks = [
    { x: canvas.width * 0.08, w: 240, h: 90 },
    { x: canvas.width * 0.26, w: 300, h: 130 },
    { x: canvas.width * 0.48, w: 260, h: 110 },
    { x: canvas.width * 0.7, w: 330, h: 145 },
    { x: canvas.width * 0.9, w: 260, h: 105 },
  ];
  for (const p of peaks) {
    ctx.beginPath();
    ctx.moveTo(p.x - p.w * 0.5, mountainBase);
    ctx.lineTo(p.x, mountainBase - p.h);
    ctx.lineTo(p.x + p.w * 0.5, mountainBase);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = "rgba(34, 68, 42, 0.45)";
  ctx.fillRect(0, horizon - 2, canvas.width, 20);
}

function drawForestParallax() {
  const floor = groundBounds();
  const horizon = floor.top;
  for (let layer = 0; layer < 3; layer += 1) {
    const speed = 0.05 + layer * 0.06;
    const alpha = 0.2 + layer * 0.11;
    const baseY = horizon - 28 + layer * 9;
    ctx.fillStyle = `rgba(${22 + layer * 8},${64 + layer * 8},${38 + layer * 6},${alpha.toFixed(2)})`;
    for (let i = -2; i < 16; i += 1) {
      const x = ((i * 132 - state.cameraX * speed) % (canvas.width + 260)) - 260;
      const w = 94 + ((i + layer * 2) % 4) * 16;
      const h = 22 + ((i + layer * 3) % 5) * 8;
      ctx.beginPath();
      ctx.ellipse(x + w * 0.5, baseY, w * 0.7, h, 0, Math.PI, 0, true);
      ctx.lineTo(x + w, baseY + h * 0.52);
      ctx.lineTo(x, baseY + h * 0.52);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawFloor() {
  const floor = groundBounds();
  const floorTop = floor.top;
  const floorBottom = floor.bottom;
  const groundGrad = ctx.createLinearGradient(0, floorTop, 0, floorBottom);
  groundGrad.addColorStop(0, "#2f5531");
  groundGrad.addColorStop(0.5, "#355f35");
  groundGrad.addColorStop(1, "#3d6b3d");
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, floorTop, canvas.width, floorBottom - floorTop);

  ctx.strokeStyle = "rgba(185, 219, 170, 0.2)";
  ctx.lineWidth = 1;
  for (let i = 1; i <= 12; i += 1) {
    const t = i / 14;
    const y = floorTop + Math.pow(t, 1.65) * (floorBottom - floorTop);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Fixed-perspective guides: stable screen-space grid reduces "generated land" illusion.
  const centerX = canvas.width * 0.5;
  for (let i = -7; i <= 7; i += 1) {
    const bottomX = centerX + i * 155;
    const topX = centerX + i * 34;
    ctx.beginPath();
    ctx.moveTo(bottomX, floorBottom);
    ctx.lineTo(topX, floorTop);
    ctx.stroke();
  }
}

function drawTree(t) {
  if (Math.abs(t.x - state.cameraX) > 1700) return;
  const p = project(t.x, t.y);
  const s = p.scale;
  const choppingThisTree =
    state.holdAction &&
    state.holdAction.kind === "tree" &&
    state.holdAction.target === t;
  const rumbleAmp = choppingThisTree ? 8.8 : 3.2;
  const rumble = t.rumble > 0 ? (Math.random() - 0.5) * rumbleAmp * s : 0;
  if (t.fallen) {
    const trunkW = 11 * s * (t.trunkScale || 1);
    const len = t.h * s * 0.85;
    const dir = t.fallDir || 1;
    ctx.save();
    ctx.translate(p.x + rumble, p.y);
    ctx.fillStyle = "rgba(8,16,10,0.17)";
    ctx.beginPath();
    ctx.ellipse(dir * len * 0.45, 8 * s, len * 0.52, trunkW * 0.86, 0.07 * dir, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6a4a30";
    ctx.save();
    ctx.rotate(dir * 0.08);
    ctx.fillRect(0, -trunkW * 0.5, len, trunkW);
    ctx.restore();
    ctx.fillStyle = "#2f7a3f";
    ctx.beginPath();
    ctx.ellipse(dir * (len + 14 * s), -2 * s, 28 * s, 18 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(dir * (len + 32 * s), 2 * s, 19 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  const h = t.h * s;
  const trunkW = 12 * s * (t.trunkScale || 1);
  const canopyW = 42 * s * (t.canopyScaleX || 1);
  const canopyH = canopyW * 0.62 * (t.canopyScaleY || 1);
  const lean = t.lean || 0;
  const trunkTopX = p.x + rumble + lean * h * 0.28;
  const leafTone = t.leafTone || 1;
  const leafPrimary = `hsl(133 38% ${Math.round(30 * leafTone)}%)`;
  const leafSecondary = `hsl(131 34% ${Math.round(35 * leafTone)}%)`;

  // Visual occlusion: fade tree when canopy overlaps the player's rendered body.
  const pp = project(player.x, player.y);
  const pScale = pp.scale;
  // Occlusion is based on character body/head silhouette only (not UI above player).
  const playerRect = {
    minX: pp.x - 24 * pScale,
    maxX: pp.x + 24 * pScale,
    minY: pp.y - 98 * pScale,
    maxY: pp.y + 8 * pScale,
  };
  const canopyRect = {
    minX: trunkTopX - canopyW * 1.3,
    maxX: trunkTopX + canopyW * 1.3,
    minY: p.y - h - canopyH * 1.35,
    maxY: p.y - h + canopyH * 0.95,
  };
  const overlapX = playerRect.maxX > canopyRect.minX && playerRect.minX < canopyRect.maxX;
  const overlapY = playerRect.maxY > canopyRect.minY && playerRect.minY < canopyRect.maxY;
  const playerBehind = player.y < t.y;
  const occluded = playerBehind && overlapX && overlapY;
  const treeAlpha = choppingThisTree ? 1 : occluded ? 0.42 : 1;

  ctx.save();
  ctx.globalAlpha = treeAlpha;

  // Grounded shadow: layered and slightly directional from trunk base.
  const shadowX = p.x + rumble + 14 * s;
  const shadowY = p.y + 7 * s;
  ctx.fillStyle = "rgba(8,16,10,0.2)";
  ctx.beginPath();
  ctx.ellipse(shadowX, shadowY, trunkW * 1.7, trunkW * 0.72, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(8,16,10,0.12)";
  ctx.beginPath();
  ctx.ellipse(shadowX + 12 * s, shadowY + 1 * s, trunkW * 2.7, trunkW * 1.02, 0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#6a4a30";
  ctx.save();
  ctx.translate(p.x + rumble, p.y);
  ctx.rotate(lean);
  ctx.fillRect(-trunkW * 0.5, -h, trunkW, h);
  ctx.restore();

  ctx.fillStyle = leafPrimary;
  if (t.shape === "pine") {
    ctx.beginPath();
    ctx.moveTo(trunkTopX, p.y - h - canopyH * 1.55);
    ctx.lineTo(trunkTopX - canopyW * 0.72, p.y - h + canopyH * 0.18);
    ctx.lineTo(trunkTopX + canopyW * 0.72, p.y - h + canopyH * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = leafSecondary;
    ctx.beginPath();
    ctx.moveTo(trunkTopX, p.y - h - canopyH * 1.0);
    ctx.lineTo(trunkTopX - canopyW * 0.84, p.y - h + canopyH * 0.62);
    ctx.lineTo(trunkTopX + canopyW * 0.84, p.y - h + canopyH * 0.62);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(trunkTopX, p.y - h - canopyH * 0.25, canopyW, canopyH, 0, 0, Math.PI * 2);
    ctx.ellipse(
      trunkTopX - canopyW * 0.55,
      p.y - h + canopyH * 0.2,
      canopyW * 0.62,
      canopyH * 0.58,
      0,
      0,
      Math.PI * 2
    );
    ctx.ellipse(
      trunkTopX + canopyW * 0.55,
      p.y - h + canopyH * 0.2,
      canopyW * 0.62,
      canopyH * 0.58,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    if (t.shape === "broad") {
      ctx.fillStyle = leafSecondary;
      ctx.beginPath();
      ctx.ellipse(trunkTopX, p.y - h - canopyH * 0.7, canopyW * 0.75, canopyH * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawBoulder(b) {
  const p = project(b.x, b.y);
  const s = p.scale;
  const rumble = b.rumble > 0 ? (Math.random() - 0.5) * 2.8 * s : 0;
  const rx = b.r * s * 1.14;
  const ry = b.r * s * 0.9;
  ctx.save();
  ctx.translate(p.x + rumble, p.y);
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.beginPath();
  ctx.ellipse(10 * s, 9 * s, rx * 1.05, ry * 0.68, 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate((b.rot || 0) * 0.8);
  const tone = Math.round(110 * b.tone);
  ctx.fillStyle = `rgb(${tone - 6},${tone},${tone + 5})`;
  const pts = 8;
  ctx.beginPath();
  for (let i = 0; i < pts; i += 1) {
    const a = (i / pts) * Math.PI * 2;
    const k = 0.82 + ((i % 2) ? 0.18 : 0.05);
    const x = Math.cos(a) * rx * k;
    const y = Math.sin(a) * ry * (0.84 + ((i % 3) * 0.08)) - 3 * s;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(36,40,44,0.38)";
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath();
  ctx.moveTo(-rx * 0.38, -ry * 0.18);
  ctx.lineTo(-rx * 0.05, -ry * 0.34);
  ctx.lineTo(rx * 0.31, -ry * 0.14);
  ctx.stroke();
  ctx.fillStyle = "rgba(178,184,192,0.2)";
  ctx.beginPath();
  ctx.ellipse(-rx * 0.16, -ry * 0.3, rx * 0.23, ry * 0.16, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRubble(r) {
  const p = project(r.x, r.y);
  const s = p.scale;
  const fade = clamp(r.ttl / 90, 0, 1);
  const alpha = 0.35 + fade * 0.55;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(r.rot || 0);
  ctx.fillStyle = `rgba(94,101,108,${alpha})`;
  for (let i = 0; i < 4; i += 1) {
    const dx = (i - 1.5) * 5.5 * s;
    const rr = (r.r || 7) * s * (0.27 + i * 0.09);
    ctx.beginPath();
    ctx.ellipse(dx, -2 * s + ((i % 2) ? 1.4 : 0), rr, rr * 0.7, 0.2 * i, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function activePotionStatus() {
  const entries = [
    { key: "entangle", label: "🌱", time: player.buffs.entangle, max: player.buffMax.entangle || 10, color: "#8fd671" },
    { key: "dustWind", label: "💨", time: player.buffs.dustWind, max: player.buffMax.dustWind || 3, color: "#c2dbff" },
    { key: "fleet", label: "⚡", time: player.buffs.fleet, max: player.buffMax.fleet || 35, color: "#8ac8ff" },
    { key: "arcane", label: "✦", time: player.buffs.arcane, max: player.buffMax.arcane || 35, color: "#ffb16f" },
    { key: "gatherer", label: "🌿", time: player.buffs.gatherer, max: player.buffMax.gatherer || 45, color: "#86de88" },
  ];
  let best = null;
  for (const e of entries) {
    if (e.time <= 0) continue;
    if (!best || e.time > best.time) best = e;
  }
  return best;
}

function drawPlayer() {
  const mounted = world.cauldron.flyState === "flying";
  const c = world.cauldron;
  const p = mounted
    ? (() => {
        const cp = project(c.x, c.y);
        const ly = cp.y - c.liftVisual * cp.scale - 4 * cp.scale;
        return { ...cp, y: ly };
      })()
    : project(player.x, player.y);
  const scale = p.scale;
  const bodyH = 86 * scale;
  const bodyW = 20 * scale;
  const bodyAnchorLift = bodyH * 0.26;
  const backView = player.look === "north";
  const sideView = player.look === "east" || player.look === "west";
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.globalAlpha = player.hurtCooldown > 0 ? 0.65 : 1;

  if (!mounted) {
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 10 * scale, 16 * scale, 6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const a = player.anim;
  ctx.translate(0, -a.bounce * scale - bodyAnchorLift);
  if (player.look === "west" || (player.look !== "east" && player.face < 0)) ctx.scale(-1, 1);

  const inCauldron = world.cauldron.flyState === "flying";
  const torsoTop = inCauldron ? -bodyH * 0.44 : -bodyH * 0.55;
  const torsoBottom = inCauldron ? -bodyH * 0.04 : bodyH * 0.08;
  const torsoScaleX = sideView ? 0.78 : 1;
  const shoulderY = inCauldron ? -bodyH * 0.35 : -bodyH * 0.42;
  const gaitSwing = Math.sin(a.gait * 1.2) * (1.8 + a.speedNorm * 2.6) * scale;
  const nearArmX = 8.5 * scale;
  const farArmX = -8.5 * scale;
  const staffNearX = sideView ? 7.5 * scale : backView ? -9 * scale : 10 * scale;
  const staffFarX = sideView ? -12 * scale : -10 * scale;
  const staffBehind = backView || sideView;

  // Far arm (and optional far-side staff) first so body occludes it for depth.
  ctx.strokeStyle = "#25415f";
  ctx.lineWidth = 3.2 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(farArmX, shoulderY);
  ctx.lineTo(farArmX - gaitSwing * 0.35, shoulderY + 18 * scale);
  ctx.stroke();
  if (staffBehind) {
    ctx.strokeStyle = "#6f4b28";
    ctx.lineWidth = 2.8 * scale;
    ctx.beginPath();
    ctx.moveTo(staffFarX, shoulderY + 4 * scale);
    ctx.lineTo(staffFarX, shoulderY + 44 * scale);
    ctx.stroke();
    ctx.fillStyle = "rgba(141,201,255,0.72)";
    ctx.beginPath();
    ctx.arc(staffFarX, shoulderY + 1 * scale, 3.8 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Directional sorceress silhouette: back-view when moving away (W).
  ctx.fillStyle = backView ? "#284266" : "#2f4a73";
  ctx.beginPath();
  ctx.roundRect(
    -bodyW * 0.75 * torsoScaleX,
    torsoTop,
    bodyW * 1.5 * torsoScaleX,
    torsoBottom - torsoTop,
    8 * scale
  );
  ctx.fill();

  if (!inCauldron) {
    ctx.fillStyle = "#31583f";
    ctx.beginPath();
    ctx.moveTo(0, -bodyH * 0.32);
    ctx.lineTo(-bodyW * 1.05 * torsoScaleX, bodyH * 0.08);
    ctx.lineTo(bodyW * 1.05 * torsoScaleX, bodyH * 0.08);
    ctx.closePath();
    ctx.fill();

    const legShift = Math.sin(a.gait) * a.speedNorm * 3 * scale;
    ctx.strokeStyle = "#2f2f3e";
    ctx.lineWidth = 4 * scale;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-5 * scale, bodyH * 0.08);
    ctx.lineTo(-5 * scale - legShift, bodyH * 0.32);
    ctx.moveTo(5 * scale, bodyH * 0.08);
    ctx.lineTo(5 * scale + legShift, bodyH * 0.32);
    ctx.stroke();
  }

  if (backView) {
    ctx.fillStyle = "#f0d6bf";
    ctx.beginPath();
    ctx.ellipse(0, -bodyH * 0.68, 7 * scale, 8.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a1413";
    ctx.beginPath();
    ctx.ellipse(0, -bodyH * 0.72, 10.5 * scale, 11.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#203248";
    ctx.beginPath();
    ctx.ellipse(0, -bodyH * 0.56, 4.2 * scale, 3.4 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (sideView) {
    ctx.fillStyle = "#1a1413";
    ctx.beginPath();
    ctx.ellipse(2.4 * scale, -bodyH * 0.71, 9.6 * scale, 10.8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f0d6bf";
    ctx.beginPath();
    ctx.ellipse(3.5 * scale, -bodyH * 0.68, 6.4 * scale, 8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2fb85a";
    ctx.beginPath();
    ctx.arc(5.8 * scale, -bodyH * 0.69, 1.2 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "#1a1413";
    ctx.beginPath();
    ctx.ellipse(0, -bodyH * 0.71, 10 * scale, 11 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f0d6bf";
    ctx.beginPath();
    ctx.ellipse(0, -bodyH * 0.68, 7 * scale, 8.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2fb85a";
    ctx.beginPath();
    ctx.arc(-2.3 * scale, -bodyH * 0.69, 1.2 * scale, 0, Math.PI * 2);
    ctx.arc(2.3 * scale, -bodyH * 0.69, 1.2 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Near arm on top of body for readability.
  ctx.strokeStyle = "#335b82";
  ctx.lineWidth = 3.4 * scale;
  ctx.beginPath();
  ctx.moveTo(nearArmX, shoulderY);
  ctx.lineTo(nearArmX + gaitSwing * 0.42, shoulderY + 19 * scale);
  ctx.stroke();

  if (!staffBehind) {
    const handY = shoulderY + a.staffLag * 4 * scale + (sideView ? -1.5 * scale : 0);
    ctx.strokeStyle = "#7d542e";
    ctx.lineWidth = 3.2 * scale;
    ctx.beginPath();
    ctx.moveTo(staffNearX, handY + 6 * scale);
    ctx.lineTo(staffNearX, handY + 46 * scale);
    ctx.stroke();
    ctx.fillStyle = "#8dc9ff";
    ctx.beginPath();
    ctx.arc(staffNearX, handY + 2 * scale, 4.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(141,201,255,0.35)";
    ctx.beginPath();
    ctx.arc(staffNearX, handY + 2 * scale, 8 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Keep far-side staff readable in side/back views without breaking depth.
    ctx.strokeStyle = "rgba(125,84,46,0.85)";
    ctx.lineWidth = 2.1 * scale;
    ctx.beginPath();
    ctx.moveTo(staffFarX + 1.2 * scale, shoulderY - 2 * scale);
    ctx.lineTo(staffFarX + 1.2 * scale, shoulderY + 11 * scale);
    ctx.stroke();
    ctx.fillStyle = "rgba(141,201,255,0.82)";
    ctx.beginPath();
    ctx.arc(staffFarX + 1.2 * scale, shoulderY - 5 * scale, 2.7 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  const hpW = 74 * scale;
  const hpX = p.x - hpW * 0.5;
  const hpY = p.y - bodyH - bodyAnchorLift - 24 * scale;
  const hpRatio = clamp(player.hp / player.maxHp, 0, 1);
  ctx.fillStyle = "rgba(18,22,18,0.8)";
  ctx.fillRect(hpX, hpY, hpW, 7 * scale);
  ctx.fillStyle = "#6adf7f";
  ctx.fillRect(hpX, hpY, hpW * hpRatio, 7 * scale);

  const pot = activePotionStatus();
  if (pot) {
    const iconY = hpY + 11 * scale;
    const barY = iconY + 4 * scale;
    const pw = 56 * scale;
    const px = p.x - pw * 0.5;
    const ratio = clamp(pot.time / pot.max, 0, 1);
    ctx.fillStyle = "#eaf6ef";
    ctx.font = `${Math.max(10, 12 * scale)}px Trebuchet MS`;
    ctx.textAlign = "center";
    ctx.fillText(pot.label, p.x, iconY);
    ctx.fillStyle = "rgba(18,22,18,0.8)";
    ctx.fillRect(px, barY, pw, 5 * scale);
    ctx.fillStyle = pot.color;
    ctx.fillRect(px, barY, pw * ratio, 5 * scale);
  }
}

function drawEnemy(e) {
  const p = project(e.x, e.y);
  const s = p.scale;
  const size = e.size * s;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.beginPath();
  ctx.ellipse(0, 8 * s, size * 0.9, size * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = e.color;

  if (e.type === "goblin") {
    ctx.fillRect(-size * 0.75, -size * 1.6, size * 1.5, size * 1.9);
    ctx.fillStyle = "#95b35e";
    ctx.fillRect(-size * 0.45, -size * 1.35, size * 0.9, size * 0.7);
  } else if (e.type === "bat") {
    ctx.beginPath();
    ctx.moveTo(-size * 1.2, -size * 0.4);
    ctx.quadraticCurveTo(0, -size * 1.6, size * 1.2, -size * 0.4);
    ctx.lineTo(0, size * 0.7);
    ctx.closePath();
    ctx.fill();
  } else if (e.type === "crow") {
    ctx.beginPath();
    ctx.arc(0, -size * 0.3, size * 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#dd9f3f";
    ctx.beginPath();
    ctx.moveTo(size * 0.6, -size * 0.35);
    ctx.lineTo(size * 1.2, -size * 0.2);
    ctx.lineTo(size * 0.6, -size * 0.05);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.15, size, size * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (e.engaged) {
    ctx.strokeStyle = "rgba(255, 210, 140, 0.9)";
    ctx.lineWidth = 2 * s;
    ctx.strokeRect(-size * 1.1, -size * 2.2, size * 2.2, size * 2.2);
  }

  const hpW = size * 1.45;
  const hpP = clamp(e.hp / e.maxHp, 0, 1);
  ctx.fillStyle = "rgba(20,20,20,0.65)";
  ctx.fillRect(-hpW / 2, -size * 2.35, hpW, 5);
  ctx.fillStyle = "#e26969";
  ctx.fillRect(-hpW / 2, -size * 2.35, hpW * hpP, 5);
  ctx.restore();
}

function drawIngredient(i) {
  const p = project(i.x, i.y);
  ctx.save();
  ctx.translate(p.x, p.y);
  const s = p.scale;
  if (i.kind === "herb") {
    ctx.fillStyle = "#4cb55c";
    ctx.beginPath();
    ctx.ellipse(-5 * s, -10 * s, 4 * s, 8 * s, -0.4, 0, Math.PI * 2);
    ctx.ellipse(0, -12 * s, 4 * s, 8 * s, 0.1, 0, Math.PI * 2);
    ctx.ellipse(5 * s, -10 * s, 4 * s, 8 * s, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (i.kind === "flower") {
    ctx.fillStyle = "#d98ad7";
    for (let n = 0; n < 5; n += 1) {
      const a = (n / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 6 * s, -10 * s + Math.sin(a) * 6 * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#f4d65a";
    ctx.beginPath();
    ctx.arc(0, -10 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (i.kind === "ore") {
    ctx.fillStyle = "#8f959f";
    ctx.beginPath();
    ctx.moveTo(-8 * s, -6 * s);
    ctx.lineTo(-2 * s, -13 * s);
    ctx.lineTo(7 * s, -10 * s);
    ctx.lineTo(9 * s, -4 * s);
    ctx.lineTo(4 * s, 0);
    ctx.lineTo(-5 * s, -1 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#b3b9c3";
    ctx.beginPath();
    ctx.ellipse(-1 * s, -7 * s, 3 * s, 2 * s, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (i.kind === "gem") {
    ctx.fillStyle = "#8a62db";
    ctx.beginPath();
    ctx.moveTo(0, -16 * s);
    ctx.lineTo(8 * s, -10 * s);
    ctx.lineTo(5 * s, -2 * s);
    ctx.lineTo(0, 2 * s);
    ctx.lineTo(-5 * s, -2 * s);
    ctx.lineTo(-8 * s, -10 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(225,206,255,0.65)";
    ctx.beginPath();
    ctx.ellipse(-2 * s, -10 * s, 2 * s, 1.6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (i.kind === "wood") {
    ctx.fillStyle = "#81532e";
    ctx.beginPath();
    ctx.roundRect(-9 * s, -10 * s, 18 * s, 8 * s, 3 * s);
    ctx.fill();
    ctx.fillStyle = "#9a6a3f";
    ctx.beginPath();
    ctx.ellipse(-8 * s, -6 * s, 2.2 * s, 3 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(8 * s, -6 * s, 2.2 * s, 3 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    if (i.kind === "dust") {
      ctx.fillStyle = "#d1ccff";
      for (let n = 0; n < 4; n += 1) {
        const a = (n / 4) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 4 * s, -10 * s + Math.sin(a) * 4 * s, 2 * s, 5 * s, a * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#f7f3ff";
      ctx.beginPath();
      ctx.arc(0, -10 * s, 2.3 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    ctx.fillStyle = "#8f6b4a";
    ctx.beginPath();
    ctx.ellipse(0, -8 * s, 8 * s, 5 * s, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCauldron() {
  const c = world.cauldron;
  if (!c.visible) return;
  const p = project(c.x, c.y);
  const bobY = c.mode === "follow" ? Math.sin(c.bob) * 6 * p.scale : 0;
  const flyLift = c.liftVisual * p.scale;
  const s = p.scale;

  ctx.save();
  ctx.translate(p.x, p.y + bobY - flyLift);
  ctx.fillStyle = "rgba(0,0,0,0.23)";
  ctx.beginPath();
  ctx.ellipse(0, 8 * s, 42 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#343b43";
  ctx.beginPath();
  ctx.ellipse(0, -2 * s, 28 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2a2f36";
  ctx.beginPath();
  ctx.ellipse(0, -15 * s, 30 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = nearCauldron(145) ? "#7ee29a" : "#63d681";
  ctx.beginPath();
  ctx.ellipse(0, -18 * s, 22 * s, 8 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#21252b";
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.arc(0, -14 * s, 30 * s, 0, Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawBuilderBlock() {
  const b = world.builderBlock;
  if (!b.visible) return;
  const p = project(b.x, b.y);
  const s = p.scale;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.beginPath();
  ctx.ellipse(0, 8 * s, 26 * s, 9 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#6f7c5f";
  ctx.beginPath();
  ctx.roundRect(-18 * s, -24 * s, 36 * s, 30 * s, 6 * s);
  ctx.fill();
  ctx.fillStyle = "#96aa7f";
  ctx.beginPath();
  ctx.roundRect(-12 * s, -18 * s, 24 * s, 8 * s, 4 * s);
  ctx.fill();
  ctx.fillStyle = "#e8f3e4";
  ctx.font = `${Math.max(9, 10 * s)}px Trebuchet MS`;
  ctx.textAlign = "center";
  ctx.fillText("🧱", 0, -2 * s);
  ctx.restore();
}

function drawPerch(perch) {
  const p = project(perch.x, perch.y);
  const s = p.scale;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = "#6c5134";
  ctx.fillRect(-2 * s, -66 * s, 4 * s, 62 * s);
  ctx.fillRect(-17 * s, -66 * s, 34 * s, 4 * s);
  ctx.restore();
}

function drawOwl(owl) {
  const p = project(owl.x, owl.y);
  const s = p.scale;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = "#d6c7aa";
  ctx.beginPath();
  ctx.ellipse(0, -10 * s, 12 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3d2f22";
  ctx.beginPath();
  ctx.arc(-4 * s, -14 * s, 2.2 * s, 0, Math.PI * 2);
  ctx.arc(4 * s, -14 * s, 2.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawProjectile(pj) {
  const p = project(pj.x, pj.y);
  const s = p.scale;
  ctx.fillStyle = "#8bc8ff";
  ctx.beginPath();
  ctx.arc(p.x, p.y - 7 * s, pj.r * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawEffects() {
  for (const e of effects) {
    const p = project(e.x, e.y);
    const a = clamp(e.ttl / 0.45, 0, 1);
    ctx.fillStyle =
      e.kind === "hurt" ? `rgba(255,120,120,${a})` : `rgba(255,245,200,${a})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 8 * p.scale * (1 + (1 - a) * 0.6), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawIngredientIconAt(kind, x, y, s, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  if (kind === "herb") {
    ctx.fillStyle = "#4cb55c";
    ctx.beginPath();
    ctx.ellipse(-5 * s, -10 * s, 4 * s, 8 * s, -0.4, 0, Math.PI * 2);
    ctx.ellipse(0, -12 * s, 4 * s, 8 * s, 0.1, 0, Math.PI * 2);
    ctx.ellipse(5 * s, -10 * s, 4 * s, 8 * s, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "flower") {
    ctx.fillStyle = "#d98ad7";
    for (let n = 0; n < 5; n += 1) {
      const a = (n / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 6 * s, -10 * s + Math.sin(a) * 6 * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#f4d65a";
    ctx.beginPath();
    ctx.arc(0, -10 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "dust") {
    ctx.fillStyle = "#d1ccff";
    for (let n = 0; n < 4; n += 1) {
      const a = (n / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(
        Math.cos(a) * 4 * s,
        -10 * s + Math.sin(a) * 4 * s,
        2 * s,
        5 * s,
        a * 0.2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.fillStyle = "#f7f3ff";
    ctx.beginPath();
    ctx.arc(0, -10 * s, 2.3 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "ore") {
    ctx.fillStyle = "#8f959f";
    ctx.beginPath();
    ctx.moveTo(-8 * s, -6 * s);
    ctx.lineTo(-2 * s, -13 * s);
    ctx.lineTo(7 * s, -10 * s);
    ctx.lineTo(9 * s, -4 * s);
    ctx.lineTo(4 * s, 0);
    ctx.lineTo(-5 * s, -1 * s);
    ctx.closePath();
    ctx.fill();
  } else if (kind === "gem") {
    ctx.fillStyle = "#8a62db";
    ctx.beginPath();
    ctx.moveTo(0, -16 * s);
    ctx.lineTo(8 * s, -10 * s);
    ctx.lineTo(5 * s, -2 * s);
    ctx.lineTo(0, 2 * s);
    ctx.lineTo(-5 * s, -2 * s);
    ctx.lineTo(-8 * s, -10 * s);
    ctx.closePath();
    ctx.fill();
  } else if (kind === "wood") {
    ctx.fillStyle = "#81532e";
    ctx.beginPath();
    ctx.roundRect(-9 * s, -10 * s, 18 * s, 8 * s, 3 * s);
    ctx.fill();
  } else {
    ctx.fillStyle = "#8f6b4a";
    ctx.beginPath();
    ctx.ellipse(0, -8 * s, 8 * s, 5 * s, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPickupFx() {
  for (const fx of pickupFx) {
    const start = project(fx.x, fx.y);
    const target = project(player.x, player.y - 16);
    const t = clamp(fx.t / fx.dur, 0, 1);
    const eased = 1 - (1 - t) * (1 - t) * (1 - t);
    const arc = Math.sin(eased * Math.PI) * 18;
    const x = start.x + (target.x - start.x) * eased;
    const y = start.y + (target.y - start.y) * eased - arc;
    const scale = start.scale * (1 - eased * 0.78);
    const alpha = 1 - eased * 0.18;
    drawIngredientIconAt(fx.kind, x, y, scale, alpha);
  }
}

function drawOverlay() {
  ui.herbs.textContent = player.resources.herbs;
  ui.flowers.textContent = player.resources.flowers;
  ui.roots.textContent = player.resources.roots;
  ui.dust.textContent = player.resources.dust;
  ui.ores.textContent = player.resources.ores;
  ui.gems.textContent = player.resources.gems;
  ui.wood.textContent = player.resources.wood;

  if (state.messageTimer > 0) {
    const mounted = world.cauldron.flyState === "flying";
    const c = world.cauldron;
    const pp = mounted
      ? (() => {
          const cp = project(c.x, c.y);
          const ly = cp.y - c.liftVisual * cp.scale - 4 * cp.scale;
          return { ...cp, y: ly };
        })()
      : project(player.x, player.y);
    const bodyH = 86 * pp.scale;
    const hpY = pp.y - bodyH - 24 * pp.scale;
    const bubbleY = hpY - 34;

    ctx.font = "16px Trebuchet MS";
    const textW = ctx.measureText(state.message).width;
    const w = clamp(textW + 22, 170, 520);
    const h = 30;
    const x = clamp(pp.x - w * 0.5, 12, canvas.width - w - 12);
    const y = clamp(bubbleY, 12, canvas.height - h - 12);

    ctx.fillStyle = "rgba(10,18,12,0.74)";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#e9f6ea";
    ctx.textAlign = "center";
    ctx.fillText(state.message, x + w * 0.5, y + 20);
  }
}

function render() {
  // Intentionally forest-only world plane (no explicit sky/mountain skyline layers).
  drawFloor();

  const entities = [];
  for (const rubble of terrain.rubble) {
    if (shouldRenderWorldPoint(rubble.x, rubble.y)) entities.push({ y: rubble.y, draw: () => drawRubble(rubble) });
  }
  for (const boulder of terrain.boulders) {
    if (shouldRenderWorldPoint(boulder.x, boulder.y)) entities.push({ y: boulder.y, draw: () => drawBoulder(boulder) });
  }
  for (const t of trees) {
    if (shouldRenderWorldPoint(t.x, t.y)) entities.push({ y: t.y, draw: () => drawTree(t) });
  }
  for (const perch of perches) {
    if (shouldRenderWorldPoint(perch.x, perch.y)) entities.push({ y: perch.y, draw: () => drawPerch(perch) });
  }
  entities.push({ y: world.cauldron.y, draw: drawCauldron });
  if (world.builderBlock.visible) entities.push({ y: world.builderBlock.y, draw: drawBuilderBlock });
  for (const i of ingredients) {
    if (shouldRenderWorldPoint(i.x, i.y)) entities.push({ y: i.y, draw: () => drawIngredient(i) });
  }
  entities.push({ y: player.y, draw: drawPlayer });
  for (const e of enemies) {
    if (shouldRenderWorldPoint(e.x, e.y)) entities.push({ y: e.y, draw: () => drawEnemy(e) });
  }
  if (owl && shouldRenderWorldPoint(owl.x, owl.y)) {
    entities.push({ y: owl.y, draw: () => drawOwl(owl) });
  }
  entities.sort((a, b) => a.y - b.y);
  for (const ent of entities) ent.draw();

  for (const p of projectiles) drawProjectile(p);
  drawEffects();
  drawPickupFx();
  drawOverlay();
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.04, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

initWorld();
requestAnimationFrame(loop);

const levels = [
  [
    "#############",
    "#S....#.....#",
    "###.#.#.###.#",
    "#...#.#...#.#",
    "#.###.###.#.#",
    "#.#.....#.#.#",
    "#.#.###.#.#.#",
    "#...#...#...#",
    "#.###.#####.#",
    "#.....#.....#",
    "#####.#.###.#",
    "#.......#..D#",
    "#############"
  ],
  [
    "#############",
    "#S....#######",
    "#####.#######",
    "#####.....###",
    "#########.###",
    "#########.###",
    "#########.###",
    "#########...#",
    "###########.#",
    "###########.#",
    "###########.#",
    "###########D#",
    "#############"
  ],
  [
    "#############",
    "#S....#.....#",
    "#####.#.###.#",
    "#.....#...#.#",
    "#.#######.#.#",
    "#.#.....#.#.#",
    "#.#.###.#.#.#",
    "#...#.#...#.#",
    "###.#.#####.#",
    "#...#.....#.#",
    "#.#######.#.#",
    "#.........#D#",
    "#############"
  ]
];

const rewards = [
  {
    "1,3": { icon: "🍗", text: "+1 jollibee vào cuối tuần" },
    "7,3": { icon: "🧋", text: "+1 trà sữa vào cuối tuần" }
  },
  {
    "3,5": { icon: "🎁", text: "cuối tuần dẫn Châu đi chơi nha" },
    "7,9": { icon: "💫", text: "nắm tay Châu nữa" }
  },
  {
    "5,5": { icon: "💗", text: "+2 thơm má vào cuối tuần" },
    "11,5": { icon: "💕", text: "+1 voucher gấp đôi các phần thưởng trên" }
  }
];

const board = document.querySelector("#board");
const levelLabel = document.querySelector("#levelLabel");
const movesLabel = document.querySelector("#movesLabel");
const message = document.querySelector("#message");
const messageTitle = document.querySelector("#messageTitle");
const messageText = document.querySelector("#messageText");
const finalWish = document.querySelector("#finalWish");
const rewardPopup = document.querySelector("#rewardPopup");
const rewardText = document.querySelector("#rewardText");
const closeReward = document.querySelector("#closeReward");
const inventoryPanel = document.querySelector("#inventoryPanel");
const inventoryList = document.querySelector("#inventoryList");
const nextButton = document.querySelector("#nextButton");
const arrowButtons = document.querySelectorAll("[data-dir]");
const backgroundMusic = new Audio("nền.mp3");
const endingMusic = new Audio("music.mp3");

backgroundMusic.loop = true;
backgroundMusic.volume = 0.62;
endingMusic.loop = false;
endingMusic.volume = 0.82;

const directions = {
  ArrowUp: { row: -1, col: 0 },
  ArrowDown: { row: 1, col: 0 },
  ArrowLeft: { row: 0, col: -1 },
  ArrowRight: { row: 0, col: 1 },
  up: { row: -1, col: 0 },
  down: { row: 1, col: 0 },
  left: { row: 0, col: -1 },
  right: { row: 0, col: 1 }
};

let levelIndex = 0;
let player = { row: 0, col: 0 };
let moves = 0;
let locked = false;
let rewardOpen = false;
let hasStartedBackgroundMusic = false;
const collectedRewardKeys = levels.map(() => new Set());
const collectedRewards = [];

function findStart(map) {
  for (let row = 0; row < map.length; row += 1) {
    const col = map[row].indexOf("S");
    if (col !== -1) {
      return { row, col };
    }
  }

  return { row: 1, col: 1 };
}

function drawBoard() {
  const map = levels[levelIndex];
  board.style.gridTemplateColumns = `repeat(${map[0].length}, 1fr)`;
  board.style.gridTemplateRows = `repeat(${map.length}, 1fr)`;
  board.innerHTML = "";
  levelLabel.textContent = `Màn ${levelIndex + 1} / ${levels.length}`;
  movesLabel.textContent = `${moves} bước`;

  map.forEach((line, row) => {
    [...line].forEach((tile, col) => {
      const cell = document.createElement("div");
      const isWall = tile === "#";
      const isDoor = tile === "D";

      cell.className = `cell ${isWall ? "wall" : "path"}`;
      if (isDoor) {
        cell.classList.add("door");
      }
      if (player.row === row && player.col === col) {
        cell.classList.add("player");
        cell.innerHTML = '<img class="player-gif" src="1.gif" alt="Nhân vật">';
      }
      const rewardKey = `${row},${col}`;
      const reward = rewards[levelIndex][rewardKey];
      const isCollected = collectedRewardKeys[levelIndex].has(rewardKey);
      if (reward && !isCollected && !(player.row === row && player.col === col)) {
        const treat = document.createElement("span");
        treat.className = "treat";
        treat.textContent = reward.icon;
        cell.appendChild(treat);
      }

      board.appendChild(cell);
    });
  });
}

function renderInventory() {
  inventoryList.innerHTML = "";
  inventoryPanel.hidden = collectedRewards.length === 0;

  collectedRewards.forEach((reward) => {
    const item = document.createElement("div");
    item.className = "inventory-item";
    item.innerHTML = `<span class="inventory-icon">${reward.icon}</span><span>${reward.text}</span>`;
    inventoryList.appendChild(item);
  });
}

function loadLevel(index) {
  levelIndex = index;
  player = findStart(levels[levelIndex]);
  moves = 0;
  locked = false;
  closeRewardPopup();
  message.hidden = true;
  message.classList.remove("final");
  messageTitle.hidden = false;
  messageText.hidden = false;
  finalWish.hidden = true;
  nextButton.hidden = false;
  drawBoard();
  renderInventory();
  board.focus();
}

function showRewardPopup(text) {
  rewardText.textContent = text;
  rewardPopup.hidden = false;
  rewardOpen = true;
  closeReward.focus();
}

function closeRewardPopup() {
  rewardPopup.hidden = true;
  rewardOpen = false;
}

function startBackgroundMusic() {
  if (hasStartedBackgroundMusic) {
    return;
  }

  hasStartedBackgroundMusic = true;
  backgroundMusic.play().catch(() => {
    hasStartedBackgroundMusic = false;
  });
}

function playEndingMusic() {
  backgroundMusic.pause();
  backgroundMusic.currentTime = 0;
  endingMusic.currentTime = 0;
  endingMusic.play().catch(() => {});
}

function showLevelDone() {
  locked = true;

  if (levelIndex === levels.length - 1) {
    playEndingMusic();
    messageTitle.hidden = true;
    messageText.hidden = true;
    finalWish.hidden = false;
    message.classList.add("final");
    nextButton.hidden = true;
    inventoryPanel.hidden = true;
  } else {
    messageTitle.textContent = "Qua màn!";
    messageText.textContent = "Mèo con đã mở được cánh cửa tiếp theo.";
    messageTitle.hidden = false;
    messageText.hidden = false;
    finalWish.hidden = true;
    message.classList.remove("final");
    nextButton.textContent = "Màn tiếp theo";
    nextButton.hidden = false;
  }

  message.hidden = false;
}

function movePlayer(direction) {
  if (locked || rewardOpen || !directions[direction]) {
    return;
  }

  const map = levels[levelIndex];
  const next = {
    row: player.row + directions[direction].row,
    col: player.col + directions[direction].col
  };
  const tile = map[next.row]?.[next.col];

  if (!tile || tile === "#") {
    return;
  }

  if (levelIndex === 0) {
    startBackgroundMusic();
  }

  player = next;
  moves += 1;

  const rewardKey = `${player.row},${player.col}`;
  const reward = rewards[levelIndex][rewardKey];
  if (reward && !collectedRewardKeys[levelIndex].has(rewardKey)) {
    collectedRewardKeys[levelIndex].add(rewardKey);
    collectedRewards.push(reward);
    renderInventory();
    showRewardPopup(reward.text);
  }

  drawBoard();

  if (tile === "D") {
    showLevelDone();
  }
}

document.addEventListener("keydown", (event) => {
  if (rewardOpen) {
    event.preventDefault();
    closeRewardPopup();
    board.focus();
    return;
  }

  if (event.key in directions) {
    event.preventDefault();
    movePlayer(event.key);
  }
});

closeReward.addEventListener("click", () => {
  closeRewardPopup();
  board.focus();
});

arrowButtons.forEach((button) => {
  button.addEventListener("click", () => {
    movePlayer(button.dataset.dir);
  });
});

nextButton.addEventListener("click", () => {
  const nextLevel = levelIndex === levels.length - 1 ? 0 : levelIndex + 1;
  loadLevel(nextLevel);
});

board.tabIndex = 0;
loadLevel(0);

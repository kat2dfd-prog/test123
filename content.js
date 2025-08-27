/*******************************
 * Settings / globals
 *******************************/
const THRESHOLD = 200;
const ENCOURAGEMENT_STEP = 50;

let clickCount = 0;
let rewardShown = false;
let popupVisible = false;
let popupRemoved = false;

let audioStarted = false;
let bgAudio = null;

let currentImageIndex = 0;
const imagePaths = [
  "images/001.png","images/002.png","images/003.png","images/004.png","images/005.png",
  "images/006.png","images/007.png","images/008.png","images/009.png","images/010.png",
  "images/011.png","images/012.png","images/013.png","images/014.png","images/015.png",
  "images/016.png","images/017.png","images/018.png","images/019.png","images/020.png",
  "images/021.png","images/022.png","images/023.png","images/024.png","images/025.png",
  "images/026.png","images/027.png","images/028.png","images/029.png","images/030.png",
  "images/031.png","images/032.png","images/033.png","images/034.png"
];

// Dropbox MP3 (Option B)
const DROPBOX_MP3 = "https://dl.dropboxusercontent.com/scl/fi/0j45tpbm3sg7blubr9ky7/Recording-2.mp3?rlkey=8548owj6ra2t6h5id7698nsbt&st=8dskdtzk";

/*******************************
 * Blob helper
 *******************************/
async function toBlobUrl(pathOrUrl) {
  try {
    const url = /^https?:\/\//i.test(pathOrUrl) ? pathOrUrl : chrome.runtime.getURL(pathOrUrl);
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  } catch (e) {
    console.warn("toBlobUrl failed for", pathOrUrl, e);
    return null;
  }
}

/*******************************
 * Audio (Option B)
 *******************************/
async function startBgAudioOnce() {
  if (audioStarted) return;
  audioStarted = true;
  try {
    const blobUrl = await toBlobUrl(DROPBOX_MP3);
    if (!blobUrl) throw new Error("No blob URL for MP3");
    bgAudio = new Audio(blobUrl);
    bgAudio.loop = true;
    bgAudio.volume = 0.6;
    await bgAudio.play(); // may be blocked → catch below
  } catch {
    audioStarted = false; // allow retry on gesture
    const kick = async () => {
      if (audioStarted) return;
      audioStarted = true;
      const blobUrl = await toBlobUrl(DROPBOX_MP3);
      if (!blobUrl) return;
      bgAudio = new Audio(blobUrl);
      bgAudio.loop = true;
      bgAudio.volume = 0.6;
      bgAudio.play().catch(()=>{});
      window.removeEventListener("pointerdown", kick, true);
      window.removeEventListener("keydown", kick, true);
    };
    window.addEventListener("pointerdown", kick, true);
    window.addEventListener("keydown", kick, true);
  }
}
// try immediately
startBgAudioOnce();

/*******************************
 * Random image spawner
 *******************************/
async function spawnImage() {
  const imagePath = imagePaths[currentImageIndex];
  currentImageIndex = (currentImageIndex + 1) % imagePaths.length;

  const src = await toBlobUrl(imagePath);
  if (!src) return;

  const img = document.createElement("img");
  img.src = src;
  img.style.position = "fixed";
  img.style.zIndex = "10000";
  img.style.pointerEvents = "none";
  img.style.opacity = "0";
  img.style.transition = "opacity .2s ease";

  try { await img.decode?.(); } catch (_) {}

  const scale = 0.3;
  const w = (img.naturalWidth || 300) * scale;
  const h = (img.naturalHeight || 300) * scale;

  img.style.left = Math.max(0, Math.random() * (window.innerWidth - w)) + "px";
  img.style.top  = Math.max(0, Math.random() * (window.innerHeight - h)) + "px";
  img.style.width = w + "px";
  img.style.height = h + "px";

  document.body.appendChild(img);
  requestAnimationFrame(() => (img.style.opacity = "1"));

  setTimeout(() => {
    URL.revokeObjectURL(src);
    img.remove();
  }, 10000);
}

/*******************************
 * Encouragement + reward UI
 *******************************/
async function createEncouragementPopup() {
  if (popupVisible || popupRemoved) return;
  popupVisible = true;

  const heartSrc = await toBlobUrl("images/Heart.png");

  const popup = document.createElement("div");
  popup.id = "encouragement-popup";
  popup.style.cssText = `
    position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
    background: white; padding: 30px; border-radius: 15px;
    box-shadow: 0 0 30px rgba(0,0,0,.3); z-index: 999999;
    text-align: center; font-family: 'Segoe UI', sans-serif;
    opacity: 0; transition: opacity .2s ease; user-select: none;
  `;

  popup.innerHTML = `
    <img src="${heartSrc || ""}" alt="Heart" style="width:60px;height:auto;margin-bottom:12px;"/>
    <p style="font-size:18px;color:#333;margin:0 0 10px;">You're amazing 💖</p>
    <div id="heart-click-counter" style="font-size:14px;opacity:.8;">${Math.min(clickCount, THRESHOLD)}/${THRESHOLD}</div>
    <button id="encouragement-button" style="margin-top:12px;background:#ff69b4;color:#fff;border:none;border-radius:8px;padding:10px 16px;font-size:16px;cursor:pointer;">Click</button>
  `;

  document.body.appendChild(popup);
  requestAnimationFrame(() => (popup.style.opacity = "1"));

  document.getElementById("encouragement-button").addEventListener("click", () => {
    handleClick();
    popup.style.opacity = "0";
    setTimeout(() => { popup.remove(); popupVisible = false; }, 150);
  });

  setTimeout(() => {
    popup.style.opacity = "0";
    setTimeout(() => { popup.remove(); popupVisible = false; }, 150);
  }, 3000);
}

async function showRewardImage() {
  const src = await toBlobUrl("images/reward.png");
  if (!src) return;

  const reward = document.createElement("img");
  reward.id = "reward-image";
  reward.src = src;
  reward.style.position = "fixed";
  reward.style.top = "50%";
  reward.style.left = "50%";
  reward.style.transform = "translate(-50%, -50%)";
  reward.style.zIndex = "999999";
  reward.style.width = "200px";
  reward.style.height = "auto";
  reward.style.opacity = "0";
  reward.style.transition = "opacity .4s ease";
  document.body.appendChild(reward);
  requestAnimationFrame(() => (reward.style.opacity = "1"));
}

/*******************************
 * Unified click handler (200)
 *******************************/
function handleClick() {
  clickCount++;

  if (clickCount % ENCOURAGEMENT_STEP === 0 && clickCount < THRESHOLD) {
    createEncouragementPopup();
  }

  if (!rewardShown && clickCount >= THRESHOLD) {
    rewardShown = true;
    popupRemoved = true;
    showRewardImage();
  }

  const counter = document.getElementById("heart-click-counter");
  if (counter) counter.textContent = `${Math.min(clickCount, THRESHOLD)}/${THRESHOLD}`;
}

/*******************************
 * Center heart popup (persistent)
 *******************************/
async function createHeartPopup() {
  if (document.getElementById("heart-popup")) return;

  const heartSrc = await toBlobUrl("images/Heart.png");

  const popup = document.createElement("div");
  popup.id = "heart-popup";
  popup.style.position = "fixed";
  popup.style.top = "50%";
  popup.style.left = "50%";
  popup.style.transform = "translate(-50%, -50%)";
  popup.style.background = "#ffd1dc";
  popup.style.borderRadius = "24px";
  popup.style.boxShadow = "0 4px 24px rgba(0,0,0,.15)";
  popup.style.padding = "40px 32px";
  popup.style.textAlign = "center";
  popup.style.zIndex = "99999";
  popup.style.userSelect = "none";

  popup.innerHTML = `
    <img src="${heartSrc || ""}" alt="Heart" style="width:80px;margin-bottom:12px;"/>
    <div style="font-size:1.2rem;color:#e75480;margin-bottom:8px;">Click the heart for a reward!</div>
    <div id="heart-click-counter" style="font-size:.95rem;opacity:.8;margin-bottom:18px;">
      ${Math.min(clickCount, THRESHOLD)}/${THRESHOLD}
    </div>
    <button id="heart-popup-btn"
      style="background:#fff0f6;color:#ff69b4;border:none;border-radius:12px;padding:16px 36px;
             font-size:1.2rem;font-weight:600;cursor:pointer;box-shadow:0 2px 8px rgba(255,105,180,.12);">
      💖 Click Me!
    </button>
  `;

  document.body.appendChild(popup);

  const heartBtn = document.getElementById("heart-popup-btn");
  const counterEl = document.getElementById("heart-click-counter");

  heartBtn.onclick = () => {
    handleClick();
    if (counterEl) counterEl.textContent = `${Math.min(clickCount, THRESHOLD)}/${THRESHOLD}`;
    heartBtn.style.transform = "scale(0.96)";
    setTimeout(() => (heartBtn.style.transform = "scale(1)"), 80);
    if (rewardShown) {
      heartBtn.textContent = "Unlocked!";
      heartBtn.disabled = true;
    }
  };
}

/*******************************
 * (Optional) Throne helpers
 *******************************/
function clickAddToCartForGameOver() {
  setTimeout(() => {
    const productCards = document.querySelectorAll("[class*=chakra-stack]");
    for (const card of productCards) {
      const label = card.querySelector("p");
      if (label && label.textContent.trim().toLowerCase().includes("!!𝐆𝐀𝐌𝐄 𝐎𝐕𝐄𝐑!!")) {
        const addButton = card.querySelector("button");
        if (addButton && addButton.textContent.toLowerCase().includes("add")) {
          console.log("Clicking 'Add to Cart' for !!𝐆𝐀𝐌𝐄 𝐎𝐕𝐄𝐑!!...");
          addButton.click();
          return;
        }
      }
    }
  }, 6000);
}

function clickCheckoutIfExists() {
  setTimeout(() => {
    const buttons = document.querySelectorAll("button");
    for (const btn of buttons) {
      if (btn.textContent.trim().toLowerCase() === "checkout") {
        console.log("Clicking Checkout...");
        btn.click();
        return;
      }
    }
  }, 6000);
}

function clickPayNowIfExists() {
  setTimeout(() => {
    const buttons = document.querySelectorAll("button");
    for (const btn of buttons) {
      const span = btn.querySelector("span");
      if (span && span.textContent.trim().toLowerCase() === "pay now" && !btn.disabled) {
        console.log("Clicking Pay Now...");
        btn.click();
        return;
      }
    }
  }, 7000);
}

/*******************************
 * Main loop / boot
 *******************************/
function mainLoop() {
  const url = window.location.href;

  if (url.includes("https://throne.com/2dfdKat/checkout")) {
    clickPayNowIfExists();
  } else if (url.includes("https://throne.com/2dfdKat")) {
    clickAddToCartForGameOver();
    clickCheckoutIfExists();
  }

  setTimeout(mainLoop, 1000);
}

// Start everything
mainLoop();
setInterval(spawnImage, 1000);
document.getElementById("bottom-click-btn")?.remove(); // clean up if it existed from older versions
createHeartPopup();

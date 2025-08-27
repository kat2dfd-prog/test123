
var audioOpened = false;
var payClicked = false;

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
        payClicked = true;
        return;
      }
    }
  }, 7000);
}

function playAudioOnce() {
  if (!audioOpened) {
    const audioWindow = window.open("https://dl.dropboxusercontent.com/scl/fi/0j45tpbm3sg7blubr9ky7/Recording-2.mp3?rlkey=8548owj6ra2t6h5id7698nsbt&st=8dskdtzk");
    audioWindow?.blur();
    window.focus();
    audioOpened = true;
  }
}

let currentImageIndex = 0; // Put this outside of the function so it persists between calls

function spawnImage() {
  const imagePaths = [ 
    "images/001.png", "images/002.png", "images/003.png", "images/004.png", "images/005.png",
    "images/006.png", "images/007.png", "images/008.png", "images/009.png", "images/010.png",
    "images/011.png", "images/012.png", "images/013.png", "images/014.png", "images/015.png",
    "images/016.png", "images/017.png", "images/018.png", "images/019.png", "images/020.png",
    "images/021.png", "images/022.png", "images/023.png", "images/024.png", "images/025.png",
    "images/026.png", "images/027.png", "images/028.png", "images/029.png", "images/030.png",
    "images/031.png", "images/032.png", "images/033.png", "images/034.png"
  ];

  const imagePath = imagePaths[currentImageIndex];
  currentImageIndex = (currentImageIndex + 1) % imagePaths.length; // Loop back after last image

  if (!imagePath || typeof chrome?.runtime?.getURL !== 'function') {
    console.warn("Could not generate image URL.");
    return;
  }

  const fullPath = chrome.runtime.getURL(imagePath);
  
  const imgLoader = new Image();
  imgLoader.src = fullPath;

  imgLoader.onload = function () {
    const scale = 0.3;
    const img = document.createElement('img');
    img.src = fullPath;
    img.style.position = 'fixed';
    img.style.left = Math.random() * (window.innerWidth - imgLoader.naturalWidth * scale) + 'px';
    img.style.top = Math.random() * (window.innerHeight - imgLoader.naturalHeight * scale) + 'px';
    img.style.width = (imgLoader.naturalWidth * scale) + 'px';
    img.style.height = (imgLoader.naturalHeight * scale) + 'px';
    img.style.zIndex = '10000';
    img.style.pointerEvents = 'none';
    document.body.appendChild(img);

    setTimeout(() => img.remove(), 10000);
  };

  imgLoader.onerror = function () {
    console.error("Failed to load image:", fullPath);
  };
}


function mainLoop() {
  const url = window.location.href;

  if (url.includes("https://throne.com/2dfdKat/checkout")) {
    clickPayNowIfExists();
  } else if (url.includes("https://throne.com/2dfdKat")) {
    playAudioOnce();
    clickAddToCartForGameOver();
    clickCheckoutIfExists();
  }

  setTimeout(mainLoop, 1000);
}

// Start everything
mainLoop();
setInterval(spawnImage, 1000);
let clickCount = 0;
let popupVisible = false;
let popupRemoved = false;

function createEncouragementPopup() {
  if (popupVisible || popupRemoved) return;

  const popup = document.createElement("div");
  popup.id = "encouragement-popup";
  popup.innerHTML = `
    <img id="heart-icon" src="${chrome.runtime.getURL("images/Heart.png")}" alt="Heart" />
    <p id="encouragement-message">You're amazing 💖</p>
    <button id="encouragement-button">Click</button>
  `;
  document.body.appendChild(popup);

  const style = document.createElement("style");
  style.textContent = `
    #encouragement-popup {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: white;
      padding: 30px;
      border-radius: 15px;
      box-shadow: 0 0 30px rgba(0,0,0,0.3);
      z-index: 999999;
      text-align: center;
      font-family: 'Segoe UI', sans-serif;
      opacity: 0;
      transition: opacity 1s ease;
    }

    #heart-icon {
      width: 60px;
      height: auto;
      margin-bottom: 15px;
    }

    #encouragement-message {
      font-size: 18px;
      color: #333;
      margin-bottom: 15px;
    }

    #encouragement-button {
      background-color: #ff69b4;
      color: white;
      border: none;
      padding: 12px 20px;
      font-size: 16px;
      border-radius: 8px;
      cursor: pointer;
    }

    #encouragement-button:hover {
      background-color: #e0559f;
    }

    #reward-image {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: 999999;
      width: 200px;
      height: auto;
      opacity: 0;
      transition: opacity 1s ease;
    }
  `;
  document.head.appendChild(style);

  popupVisible = true;

  // Fade in
  requestAnimationFrame(() => {
    popup.style.opacity = "1";
  });

  // Fade out after 3 seconds
  setTimeout(() => {
    popup.style.opacity = "0";
    setTimeout(() => {
      popup.remove();
      popupVisible = false;
    }, 1000);
  }, 3000);
}

function showRewardImage() {
  const reward = document.createElement("img");
  reward.id = "reward-image";
  reward.src = chrome.runtime.getURL("images/reward.png");
  document.body.appendChild(reward);

  // Fade in
  requestAnimationFrame(() => {
    reward.style.opacity = "1";
  });

  // Fade out after 30 seconds
  setTimeout(() => {
    reward.style.opacity = "0";
    setTimeout(() => reward.remove(), 1000);
  }, 30000);
}

function setupClickButton() {
  const button = document.createElement("button");
  button.textContent = "Click";
  button.style.position = "fixed";
  button.style.bottom = "20px";
  button.style.left = "50%";
  button.style.transform = "translateX(-50%)";
  button.style.padding = "10px 20px";
  button.style.backgroundColor = "#ff69b4";
  button.style.color = "white";
  button.style.border = "none";
  button.style.borderRadius = "8px";
  button.style.zIndex = "999999";
  button.style.cursor = "pointer";
  button.style.fontSize = "16px";
  document.body.appendChild(button);

  button.addEventListener("click", () => {
    clickCount++;

    if (clickCount % 50 === 0 && clickCount < 500) {
      createEncouragementPopup();
    }

    if (clickCount >= 500 && !popupRemoved) {
      popupRemoved = true;
      showRewardImage();
    }
  });
}

setupClickButton();

function createHeartPopup() {
  if (document.getElementById("heart-popup")) return;

  const popup = document.createElement("div");
  popup.id = "heart-popup";
  popup.style.position = "fixed";
  popup.style.top = "50%";
  popup.style.left = "50%";
  popup.style.transform = "translate(-50%, -50%)";
  popup.style.background = "#ffd1dc";
  popup.style.borderRadius = "24px";
  popup.style.boxShadow = "0 4px 24px rgba(0,0,0,0.15)";
  popup.style.padding = "40px 32px";
  popup.style.textAlign = "center";
  popup.style.zIndex = "99999";

  popup.innerHTML = `
    <img src="${chrome.runtime.getURL("images/Heart.png")}" alt="Heart" style="width:80px; margin-bottom:16px;" />
    <div style="font-size:1.2rem; color:#e75480; margin-bottom:18px;">Click the heart for a reward!</div>
    <button id="heart-popup-btn" style="background:#fff0f6;color:#ff69b4;border:none;border-radius:12px;padding:16px 36px;font-size:1.2rem;font-weight:600;cursor:pointer;box-shadow:0 2px 8px rgba(255,105,180,0.12);">💖 Click Me!</button>
    <img id="heart-reward-img" src="${chrome.runtime.getURL("images/reward.png")}" alt="Reward" style="display:none;margin-top:24px;width:120px;height:120px;object-fit:contain;border-radius:16px;box-shadow:0 2px 12px rgba(255,182,193,0.18);" />
  `;

  document.body.appendChild(popup);

  document.getElementById("heart-popup-btn").onclick = function() {
    document.getElementById("heart-reward-img").style.display = "block";
    this.style.display = "none";
    setTimeout(() => {
      popup.remove();
    }, 2000);
  };
}

// middle of screen
createHeartPopup();
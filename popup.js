const popupHtml = `
  <div id="popup-container" style="
    position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
    background: #fff; border-radius: 16px; box-shadow: 0 4px 24px rgba(0,0,0,0.2);
    padding: 32px; text-align: center; z-index: 9999; min-width: 300px;
  ">
    <div style="font-size: 48px; color: #e25555;">❤️</div>
    <div style="font-size: 24px; margin: 12px 0;">Click me!</div>
    <div id="countdown" style="font-size: 32px; margin-bottom: 16px;">200</div>
    <button id="click-btn" style="
      background: #e25555; color: #fff; border: none; border-radius: 8px;
      padding: 12px 24px; font-size: 18px; cursor: pointer;
    ">Click</button>
    <div id="encouragement" style="margin-top: 16px; font-size: 18px; color: #555;"></div>
    <img id="reward-img" src="" alt="" style="display:none; margin-top:16px; width:64px;"/>
  </div>
`;

document.body.insertAdjacentHTML('beforeend', popupHtml);

const countdownEl = document.getElementById('countdown');
const encouragementEl = document.getElementById('encouragement');
const clickBtn = document.getElementById('click-btn');
const rewardImg = document.getElementById('reward-img');
const popupContainer = document.getElementById('popup-container');

let count = 200;
let clickMilestones = [150, 100, 50, 0];
const encouragements = [
  "You're doing amazing! 🌟",
  "Keep going, superstar! ✨",
  "So cute! You're almost there! 🐾",
  "You did it! Here's a reward! 🎁"
];
const rewardPng = "https://cdn.pixabay.com/photo/2017/01/31/13/14/heart-2028278_1280.png"; // Example PNG

clickBtn.addEventListener('click', () => {
  if (count > 0) {
    count--;
    countdownEl.textContent = count;
    if (clickMilestones.includes(count)) {
      const idx = clickMilestones.indexOf(count);
      encouragementEl.textContent = encouragements[idx];
      encouragementEl.style.opacity = 1;
      setTimeout(() => encouragementEl.style.opacity = 0.7, 1200);
    }
    if (count === 0) {
      rewardImg.src = rewardPng;
      rewardImg.style.display = 'inline-block';
      setTimeout(() => {
        popupContainer.style.transition = 'opacity 1s';
        popupContainer.style.opacity = 0;
        setTimeout(() => popupContainer.remove(), 1200);
      }, 2000);
    }
  }
});
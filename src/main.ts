import './style.css';
import { Config } from './Config';
import { Game } from './Game';

async function init() {
  await Config.load();

  const menu = document.getElementById('menu')!;
  const btnPlay = document.getElementById('btn-play')!;
  const btnObserve = document.getElementById('btn-observe')!;
  const app = document.querySelector<HTMLDivElement>('#app')!;

  let game: Game | null = null;

  const startGame = (mode: 'play' | 'observe') => {
    // Hide menu
    menu.style.opacity = '0';
    setTimeout(() => {
      menu.style.display = 'none';
      document.getElementById('hud')!.style.display = 'block';
    }, 500);

    // Init game
    if (game) {
      // restart?
    } else {
      game = new Game(app);
      game.mode = mode; // Set mode
      game.start();
    }
  };

  btnPlay.addEventListener('click', () => startGame('play'));
  btnObserve.addEventListener('click', () => startGame('observe'));
}

init();

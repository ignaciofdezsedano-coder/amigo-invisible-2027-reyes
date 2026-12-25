import './style.css';
import { configured } from './api';
import { crowns, star } from './art';
import { copy } from './copy';
import { h, svg } from './dom';
import { renderAdmin } from './screens/admin';
import { renderPlayer } from './screens/player';
import { renderSetup } from './screens/setup';

const app = document.getElementById('app')!;

function route(): void {
  // A fresh container per navigation, so late responses cannot touch the new screen.
  const screen = h('div', { class: 'screen' });
  app.replaceChildren(svg(star), screen, svg(crowns));
  window.scrollTo(0, 0);

  if (!configured) {
    screen.append(h('p', { class: 'card', role: 'alert' }, copy.notConfigured));
    return;
  }

  // Tokens travel in the fragment so they never reach the host's logs.
  const params = new URLSearchParams(location.hash.slice(1));
  const admin = params.get('admin');
  const player = params.get('t');
  if (player !== null) void renderPlayer(screen, player);
  else if (admin !== null) void renderAdmin(screen, admin);
  else renderSetup(screen);
}

window.addEventListener('hashchange', route);
route();

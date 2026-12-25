import { getPlayer, reveal, type PlayerInfo } from '../api';
import { stage } from '../art';
import { confetti } from '../confetti';
import { copy } from '../copy';
import { errorPanel, formatDate, h, svg } from '../dom';

const t = copy.player;

// Matches the CSS timeline in style.css.
const NAME_AT_MS = 1900;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function invalid(root: HTMLElement): void {
  root.replaceChildren(h('h1', {}, t.invalidHeading), h('p', { class: 'card' }, t.invalid));
}

function showResult(
  root: HTMLElement,
  player: PlayerInfo,
  recipient: string,
  revealedAt: string,
  animate: boolean,
): void {
  const moving = animate && !reducedMotion();
  const scene = h('div', { class: moving ? 'scene playing' : 'scene' });
  if (moving) scene.append(svg(stage));
  const note = h(
    'div',
    { class: 'note', 'aria-live': 'polite' },
    h('p', {}, t.yourPerson),
    h('p', { class: 'recipient' }, recipient),
    h('p', {}, t.secret),
  );
  scene.append(note);

  const after = h(
    'div',
    { class: moving ? 'after playing' : 'after' },
    h('p', {}, t.drawnOn(formatDate(revealedAt))),
    h(
      'button',
      {
        type: 'button',
        class: 'button secondary',
        click: () => showResult(root, player, recipient, revealedAt, true),
      },
      t.replay,
    ),
  );

  root.replaceChildren(h('p', { class: 'kicker' }, player.title), h('h1', {}, t.hello(player.name)), scene, after);
  if (moving) setTimeout(() => scene.isConnected && confetti(scene), NAME_AT_MS);
}

export async function renderPlayer(root: HTMLElement, token: string): Promise<void> {
  root.replaceChildren(h('p', {}, copy.loading));
  let player: PlayerInfo | null;
  try {
    // Read only: nothing is revealed until the button is tapped.
    player = await getPlayer(token);
  } catch {
    root.replaceChildren(errorPanel(() => void renderPlayer(root, token)));
    return;
  }
  if (!player) return invalid(root);
  if (player.recipient_name && player.revealed_at) {
    return showResult(root, player, player.recipient_name, player.revealed_at, false);
  }

  const info = player;
  const error = h('p', { class: 'error', role: 'alert' });
  const button = h('button', { type: 'button', class: 'button big' }, t.draw);
  button.addEventListener('click', async () => {
    button.disabled = true;
    button.textContent = t.drawing;
    error.textContent = '';
    try {
      const recipient = await reveal(token);
      if (!recipient) return invalid(root);
      // The server's timestamp, with the local clock as a fallback.
      const fresh = await getPlayer(token).catch(() => null);
      showResult(root, info, recipient, fresh?.revealed_at ?? new Date().toISOString(), true);
    } catch {
      error.textContent = copy.networkError;
      button.disabled = false;
      button.textContent = t.draw;
    }
  });

  const scene = h('div', { class: 'scene' }, svg(stage));
  root.replaceChildren(
    h('p', { class: 'kicker' }, info.title),
    h('h1', {}, t.hello(info.name)),
    scene,
    button,
    error,
  );
}

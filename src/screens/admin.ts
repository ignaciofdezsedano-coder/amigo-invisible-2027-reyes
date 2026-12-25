import { adminStatus, deleteGame, type AdminInfo } from '../api';
import { copy } from '../copy';
import { errorPanel, formatDate, h } from '../dom';

const t = copy.admin;

const newGameLink = () => h('a', { class: 'button', href: '#' }, t.newGame);

export async function renderAdmin(root: HTMLElement, token: string): Promise<void> {
  root.replaceChildren(h('p', {}, copy.loading));
  let info: AdminInfo | null;
  try {
    info = await adminStatus(token);
  } catch {
    root.replaceChildren(errorPanel(() => void renderAdmin(root, token)));
    return;
  }
  if (!info) {
    root.replaceChildren(h('div', { class: 'card' }, h('p', {}, t.invalid), newGameLink()));
    return;
  }

  const { title, players } = info;
  const opened = players.filter((p) => p.revealed_at).length;

  const rows = players.map((player) => {
    const link = `${location.origin}${import.meta.env.BASE_URL}#t=${player.token}`;
    const copyButton = h('button', { type: 'button', class: 'button secondary' }, t.copyLink);
    copyButton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(link);
        copyButton.textContent = t.copied;
        setTimeout(() => (copyButton.textContent = t.copyLink), 2000);
      } catch {
        window.prompt(t.copyManually, link);
      }
    });
    const share = `https://wa.me/?text=${encodeURIComponent(t.shareMessage(player.name, title, link))}`;
    return h(
      'li',
      { class: 'card player-row' },
      h('h2', {}, player.name),
      h(
        'p',
        { class: player.revealed_at ? 'status opened' : 'status' },
        player.revealed_at ? t.opened(formatDate(player.revealed_at)) : t.notOpened,
      ),
      copyButton,
      h('a', { class: 'button whatsapp', href: share, target: '_blank', rel: 'noopener noreferrer' }, t.whatsapp),
    );
  });

  const error = h('p', { class: 'error', role: 'alert' });
  const remove = h('button', { type: 'button', class: 'button danger' }, t.delete);
  remove.addEventListener('click', async () => {
    if (!window.confirm(t.deleteConfirm)) return;
    remove.disabled = true;
    try {
      await deleteGame(token);
      root.replaceChildren(h('div', { class: 'card' }, h('p', {}, t.deleted), newGameLink()));
    } catch {
      error.textContent = copy.networkError;
      remove.disabled = false;
    }
  });

  root.replaceChildren(
    h('p', { class: 'kicker' }, t.kicker),
    h('h1', {}, title),
    h('p', { class: 'notice' }, t.warning),
    h('p', {}, t.progress(opened, players.length)),
    h('button', { type: 'button', class: 'button secondary', click: () => void renderAdmin(root, token) }, t.refresh),
    h('ul', { class: 'players' }, ...rows),
    error,
    remove,
  );
}

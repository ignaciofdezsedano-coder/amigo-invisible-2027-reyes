import { createGame } from '../api';
import { copy } from '../copy';
import { h } from '../dom';

const t = copy.setup;

export function renderSetup(root: HTMLElement): void {
  const list = h('ol', { class: 'names' });
  const error = h('p', { class: 'error', role: 'alert' });
  const submit = h('button', { class: 'button', type: 'submit' }, t.submit);

  const code = h('input', {
    type: 'password',
    required: true,
    autocomplete: 'off',
    autocapitalize: 'none',
  });
  const title = h('input', {
    type: 'text',
    required: true,
    maxlength: '80',
    placeholder: t.titlePlaceholder,
  });

  const inputs = () => Array.from(list.querySelectorAll('input'));

  function renumber(): void {
    inputs().forEach((input, i) => {
      input.placeholder = t.namePlaceholder(i + 1);
      input.setAttribute('aria-label', input.placeholder);
      input.nextElementSibling!.setAttribute('aria-label', t.remove(input.value || input.placeholder));
    });
  }

  function addName(focus = false): void {
    const input = h('input', {
      type: 'text',
      maxlength: '40',
      autocomplete: 'off',
      autocapitalize: 'words',
      enterkeyhint: 'next',
      input: () => renumber(),
      keydown: ((e: KeyboardEvent) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const all = inputs();
        const next = all[all.indexOf(input) + 1];
        if (next) next.focus();
        else addName(true);
      }) as EventListener,
    });
    const remove = h(
      'button',
      {
        type: 'button',
        class: 'remove',
        click: () => {
          row.remove();
          renumber();
        },
      },
      '×',
    );
    const row = h('li', {}, input, remove);
    list.append(row);
    renumber();
    if (focus) input.focus();
  }

  for (let i = 0; i < 3; i++) addName();

  async function onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    error.textContent = '';
    const names = inputs()
      .map((i) => i.value.trim())
      .filter(Boolean);
    if (names.length < 3) {
      error.textContent = t.errors.too_few_names;
      return;
    }
    if (new Set(names.map((n) => n.normalize('NFC').toLowerCase())).size !== names.length) {
      error.textContent = t.errors.duplicate_names;
      return;
    }
    submit.disabled = true;
    submit.textContent = t.submitting;
    try {
      const token = await createGame(code.value, title.value, names);
      location.hash = `admin=${token}`;
    } catch (e) {
      error.textContent = t.errors[(e as Error).message] ?? copy.networkError;
      submit.disabled = false;
      submit.textContent = t.submit;
    }
  }

  root.append(
    h('h1', {}, t.heading),
    h('p', {}, t.intro),
    h(
      'form',
      { class: 'card', submit: onSubmit },
      h('label', {}, t.code, code),
      h('label', {}, t.title, title),
      h('fieldset', {}, h('legend', {}, t.names), list,
        h('button', { type: 'button', class: 'button secondary', click: () => addName(true) }, t.add),
      ),
      error,
      submit,
    ),
  );
}

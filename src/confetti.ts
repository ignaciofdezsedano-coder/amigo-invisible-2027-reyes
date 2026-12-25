const colours = ['#f5c451', '#fff1c2', '#c8385a', '#2f7de1', '#2e9e6b'];

export function confetti(container: HTMLElement, pieces = 36): void {
  const layer = document.createElement('div');
  layer.className = 'confetti';
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < pieces; i++) {
    const bit = document.createElement('i');
    bit.style.setProperty('--x', `${(Math.random() - 0.5) * 320}px`);
    bit.style.setProperty('--y', `${-60 - Math.random() * 180}px`);
    bit.style.setProperty('--r', `${Math.random() * 900 - 450}deg`);
    bit.style.background = colours[i % colours.length];
    bit.style.animationDelay = `${Math.random() * 0.15}s`;
    layer.append(bit);
  }
  container.append(layer);
  setTimeout(() => layer.remove(), 2000);
}

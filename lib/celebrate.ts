import confetti from 'canvas-confetti';
/** Understated celebration: brand colours, short burst, small particles. */
export function celebrate() {
  const opts = { particleCount: 46, spread: 62, startVelocity: 32, scalar: 0.75, ticks: 140, gravity: 1.1, colors: ['#10B981', '#E2BE70', '#CBD5E1', '#047857'], disableForReducedMotion: true };
  confetti({ ...opts, origin: { x: 0.35, y: 0.55 }, angle: 60 });
  confetti({ ...opts, origin: { x: 0.65, y: 0.55 }, angle: 120 });
}

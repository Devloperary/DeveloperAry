export function scramble(el: HTMLElement, text: string, ms: number) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*";
  const previous = el.dataset.scrambleFrame;
  if (previous) cancelAnimationFrame(Number(previous));

  const start = performance.now();
  el.setAttribute("aria-label", text);

  const tick = (now: number) => {
    const progress = Math.min(1, (now - start) / ms);
    const resolved = Math.floor(progress * text.length);
    const next = Array.from(text)
      .map((char, index) =>
        char === " " ? " " : index < resolved ? char : chars[Math.floor(Math.random() * chars.length)],
      )
      .join("");
    el.textContent = next;
    if (progress < 1) {
      el.dataset.scrambleFrame = String(requestAnimationFrame(tick));
    } else {
      el.textContent = text;
      delete el.dataset.scrambleFrame;
    }
  };
  el.dataset.scrambleFrame = String(requestAnimationFrame(tick));
}

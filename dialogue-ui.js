(() => {
  const states = new WeakMap();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function getTextElement(root) {
    if (!root) return null;
    if (root.matches?.("[data-dialogue-text]")) return root;
    return root.querySelector?.("[data-dialogue-text]") || null;
  }

  function cancel(root) {
    const textElement = getTextElement(root);
    if (!textElement) return;
    const state = states.get(textElement);
    if (state?.frame) cancelAnimationFrame(state.frame);
    states.delete(textElement);
  }

  function type(textElement, nextElement, text, speed = 38) {
    if (!textElement) return null;
    cancel(textElement);
    const characters = Array.from(String(text ?? ""));
    const state = {
      characters,
      index: 0,
      elapsed: 0,
      lastTime: 0,
      frame: 0,
      typing: true,
      finish() {
        if (!state.typing) return;
        state.typing = false;
        if (state.frame) cancelAnimationFrame(state.frame);
        state.frame = 0;
        state.index = characters.length;
        textElement.textContent = characters.join("");
        if (nextElement) nextElement.hidden = false;
      },
    };

    states.set(textElement, state);
    textElement.textContent = "";
    if (nextElement) nextElement.hidden = true;

    if (!characters.length || reduceMotion || speed <= 0) {
      state.finish();
      return state;
    }

    const step = (now) => {
      if (!state.typing) return;
      if (state.lastTime) state.elapsed += now - state.lastTime;
      state.lastTime = now;
      const count = Math.floor(state.elapsed / speed);
      if (count > 0) {
        state.index = Math.min(characters.length, state.index + count);
        state.elapsed %= speed;
        textElement.textContent = characters.slice(0, state.index).join("");
      }
      if (state.index >= characters.length) {
        state.finish();
      } else {
        state.frame = requestAnimationFrame(step);
      }
    };

    state.frame = requestAnimationFrame(step);
    return state;
  }

  function finishIfTyping(root) {
    const textElement = getTextElement(root);
    const state = textElement && states.get(textElement);
    if (!state?.typing) return false;
    state.finish();
    return true;
  }

  window.HerbDialogue = { type, finishIfTyping, cancel };
})();

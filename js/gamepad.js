export function initGamepad(handlers) {
  let prevButtons = [];
  let lastMove = 0;

  function poll(ts) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads && (pads[0] || pads[1] || pads[2] || pads[3]);
    if (gp) {
      const btns = gp.buttons.map(b => b.pressed);
      const justPressed = (i) => btns[i] && !prevButtons[i];
      const axX = gp.axes[0] || 0;
      const axY = gp.axes[1] || 0;

      if (ts - lastMove > 140) {
        if (btns[14] || axX < -0.5) { handlers.left && handlers.left(); lastMove = ts; }
        else if (btns[15] || axX > 0.5) { handlers.right && handlers.right(); lastMove = ts; }
        else if (btns[13] || axY > 0.5) { handlers.down && handlers.down(); lastMove = ts; }
        else if (btns[12] || axY < -0.5) { handlers.up && handlers.up(); lastMove = ts; }
      }

      if (justPressed(0) || justPressed(2)) handlers.actionA && handlers.actionA();
      if (justPressed(1) || justPressed(3) || justPressed(5)) handlers.actionB && handlers.actionB();
      if (justPressed(9)) handlers.start && handlers.start();

      prevButtons = btns;
    }
    requestAnimationFrame(poll);
  }
  requestAnimationFrame(poll);
}

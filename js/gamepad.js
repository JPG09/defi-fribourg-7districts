export function initGamepad(handlers) {
  let prevButtons = [];
  let lastMove = 0;

  function poll(ts) {
    const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
    const gp = pads[0];
    if (gp) {
      const btns = gp.buttons.map(b => b.pressed || b.value > 0.5);
      const justPressed = (i) => btns[i] && !prevButtons[i];
      const axX = gp.axes[0] || 0;
      const axY = gp.axes[1] || 0;
      const hat = gp.axes[9];
      const hatUp = hat !== undefined && hat >= -1.0 && hat <= -0.7;
      const hatRight = hat !== undefined && hat >= -0.6 && hat <= -0.2;
      const hatDown = hat !== undefined && hat >= -0.15 && hat <= 0.3;
      const hatLeft = hat !== undefined && hat >= 0.35 && hat <= 0.85;

      if (ts - lastMove > 130) {
        if (btns[14] || axX < -0.5 || hatLeft) { handlers.left && handlers.left(); lastMove = ts; }
        else if (btns[15] || axX > 0.5 || hatRight) { handlers.right && handlers.right(); lastMove = ts; }
        else if (btns[13] || axY > 0.5 || hatDown) { handlers.down && handlers.down(); lastMove = ts; }
        else if (btns[12] || axY < -0.5 || hatUp) { handlers.up && handlers.up(); lastMove = ts; }
      }

      if (justPressed(0) || justPressed(2) || justPressed(3)) handlers.actionA && handlers.actionA();
      if (justPressed(1) || justPressed(4) || justPressed(5) || justPressed(7)) handlers.actionB && handlers.actionB();
      if (justPressed(8) || justPressed(9)) handlers.start && handlers.start();

      prevButtons = btns;
    }
    requestAnimationFrame(poll);
  }
  requestAnimationFrame(poll);
}

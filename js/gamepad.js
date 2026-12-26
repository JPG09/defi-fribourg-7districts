export function initGamepad(handlers) {
  let prevButtons = {};
  let lastMove = 0;

  window.addEventListener("gamepadconnected", (e) => {
    console.log("🎮 Manette détectée :", e.gamepad.id, "mapping:", e.gamepad.mapping);
  });

  function poll(ts) {
    const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
    for (const gp of pads) {
      const id = gp.index;
      if (!prevButtons[id]) prevButtons[id] = [];
      const btns = gp.buttons.map(b => b.pressed || b.value > 0.5);
      const justPressed = (i) => btns[i] && !prevButtons[id][i];

      const axX = gp.axes[0] || 0;
      const axY = gp.axes[1] || 0;
      const ax2 = gp.axes[2] || 0;
      const ax5 = gp.axes[5] || 0;
      const hat = gp.axes[9];

      // Cartographie Speedlink / GreenAsia (repos = 3.28571 ou > 1.1)
      const activeHat = hat !== undefined && Math.abs(hat) <= 1.05;
      const hatUp    = activeHat && hat >= -1.05 && hat <= -0.75;
      const hatRight = activeHat && hat >= -0.60 && hat <= -0.25;
      const hatDown  = activeHat && hat >= -0.05 && hat <=  0.30;
      const hatLeft  = activeHat && hat >=  0.50 && hat <=  0.85;

      const left  = btns[14] || axX < -0.5 || ax2 < -0.5 || hatLeft;
      const right = btns[15] || axX >  0.5 || ax2 >  0.5 || hatRight;
      const down  = btns[13] || axY >  0.5 || ax5 >  0.5 || hatDown;
      const up    = btns[12] || axY < -0.5 || ax5 < -0.5 || hatUp;

      if (ts - lastMove > 130) {
        if (left)       { handlers.left && handlers.left(); lastMove = ts; }
        else if (right) { handlers.right && handlers.right(); lastMove = ts; }
        else if (down)  { handlers.down && handlers.down(); lastMove = ts; }
        else if (up)    { handlers.up && handlers.up(); lastMove = ts; }
      }

      if (justPressed(0) || justPressed(2) || justPressed(3)) handlers.actionA && handlers.actionA();
      if (justPressed(1) || justPressed(4) || justPressed(5) || justPressed(6) || justPressed(7)) handlers.actionB && handlers.actionB();
      if (justPressed(8) || justPressed(9)) handlers.start && handlers.start();

      prevButtons[id] = btns;
    }
    requestAnimationFrame(poll);
  }
  requestAnimationFrame(poll);
}

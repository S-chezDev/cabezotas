const InputManager = {
  keys: {},
  touch: {
    left: { left: false, right: false, jump: false, shoot: false },
    right: { left: false, right: false, jump: false, shoot: false },
  },
  isMobile: false,

  init() {
    this.isMobile =
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Digit0'].includes(
          e.code
        )
      ) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    document.querySelectorAll('[data-player][data-action]').forEach((btn) => {
      const player = btn.dataset.player;
      const action = btn.dataset.action;
      const set = (v) => {
        this.touch[player][action] = v;
      };
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        set(true);
      });
      btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        set(false);
      });
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        set(true);
      });
      btn.addEventListener('mouseup', () => set(false));
      btn.addEventListener('mouseleave', () => set(false));
    });

    const touchPanel = document.getElementById('touch-controls');
    if (touchPanel) touchPanel.hidden = !this.isMobile;

    const kbHint = document.getElementById('keyboard-hint');
    if (kbHint) kbHint.hidden = this.isMobile;
  },

  isDown(player, action) {
    if (player === 'left') {
      const map = {
        left: 'KeyA',
        right: 'KeyD',
        jump: 'KeyW',
        shoot: 'Space',
      };
      if (this.keys[map[action]]) return true;
      return this.touch.left[action];
    }
    const map = {
      left: 'ArrowLeft',
      right: 'ArrowRight',
      jump: 'ArrowUp',
      shoot: 'Digit0',
    };
    if (this.keys[map[action]]) return true;
    return this.touch.right[action];
  },
};

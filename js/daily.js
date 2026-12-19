export const DailyChallenge = {
  getTodayCode(len = 4) {
    const now = new Date();
    const seed = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}-FR180KM-L${len}`;
    let h = 0x811c9dc5;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    const code = [];
    for (let i = 0; i < len; i++) {
      h = (Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) + 0x297a2d39) >>> 0;
      code.push((h % 4) + 1);
    }
    return code;
  },
  getRandomCode(len = 4) {
    return Array.from({ length: len }, () => Math.floor(Math.random() * 4) + 1);
  }
};

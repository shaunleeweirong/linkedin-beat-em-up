const gameTimeMock = {
  now: 0,
  advance(ms) {
    this.now += ms;
  },
  reset() {
    this.now = 0;
  }
};

module.exports = gameTimeMock;
module.exports.default = gameTimeMock;
module.exports.__esModule = true;

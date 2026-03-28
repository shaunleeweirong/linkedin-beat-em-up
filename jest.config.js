module.exports = {
  roots: ['<rootDir>/test'],
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.js$': 'babel-jest'
  },
  setupFiles: ['<rootDir>/test/__mocks__/phaser-ce.js'],
  moduleNameMapper: {
    '^phaser$': '<rootDir>/test/__mocks__/phaser-ce.js',
    '^phaser-ce$': '<rootDir>/test/__mocks__/phaser-ce.js'
  }
};

const { test, expect } = require('@playwright/test');

// Helper: load game, wait for canvas, start gameplay
async function loadAndStartGame(page) {
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible({ timeout: 15000 });
  // Wait for menu animation to finish (title tweens take ~2s)
  await page.waitForTimeout(3500);
  // Press H to start (selects PLAY menu option)
  await page.keyboard.press('h');
  // Wait for loading → intro → gameplay transition
  await page.waitForTimeout(6000);
  return { canvas, errors };
}

test.describe('Deep QA: Title Screen', () => {

  test('title screen renders canvas with correct dimensions', async ({ page }) => {
    await page.goto('/');
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 15000 });
    const box = await canvas.boundingBox();
    // Game is 320x180 resolution (may be scaled)
    expect(box.width).toBeGreaterThan(0);
    expect(box.height).toBeGreaterThan(0);
    // Canvas should have reasonable aspect ratio (close to 16:9)
    const ratio = box.width / box.height;
    expect(ratio).toBeGreaterThan(1.0);
    expect(ratio).toBeLessThan(3.0);
  });

  test('title screen has no JS errors during full load sequence', async ({ page }) => {
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.goto('/');
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 15000 });
    // Wait for title animation to complete
    await page.waitForTimeout(4000);
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });

  test('canvas element is the only main content element', async ({ page }) => {
    await page.goto('/');
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 15000 });
    // Phaser creates a single canvas - verify it exists
    const canvasCount = await page.locator('canvas').count();
    expect(canvasCount).toBe(1);
  });
});

test.describe('Deep QA: Game Start via Keyboard', () => {

  test('pressing H starts the game without errors', async ({ page }) => {
    const { canvas, errors } = await loadAndStartGame(page);
    await expect(canvas).toBeVisible();
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });

  test('game state transitions through loading correctly', async ({ page }) => {
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.goto('/');
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(3500);
    
    // Press H to start game
    await page.keyboard.press('h');
    
    // Canvas should remain visible through loading transition
    await page.waitForTimeout(1000);
    await expect(canvas).toBeVisible();
    
    // After full load, canvas still present
    await page.waitForTimeout(5000);
    await expect(canvas).toBeVisible();
    
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });
});

test.describe('Deep QA: Movement', () => {

  test('all four arrow key directions work without crash', async ({ page }) => {
    const { canvas, errors } = await loadAndStartGame(page);
    
    // Test all four directions
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(150);
    }
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('ArrowLeft');
      await page.waitForTimeout(150);
    }
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('ArrowUp');
      await page.waitForTimeout(150);
    }
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(150);
    }
    
    await expect(canvas).toBeVisible();
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });

  test('diagonal movement (simultaneous keys) does not crash', async ({ page }) => {
    const { canvas, errors } = await loadAndStartGame(page);
    
    // Simulate diagonal movement by holding keys
    await page.keyboard.down('ArrowRight');
    await page.keyboard.down('ArrowDown');
    await page.waitForTimeout(500);
    await page.keyboard.up('ArrowRight');
    await page.keyboard.up('ArrowDown');
    
    await page.keyboard.down('ArrowLeft');
    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(500);
    await page.keyboard.up('ArrowLeft');
    await page.keyboard.up('ArrowUp');
    
    await expect(canvas).toBeVisible();
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });

  test('rapid direction changes do not crash', async ({ page }) => {
    const { canvas, errors } = await loadAndStartGame(page);
    
    // Rapid direction switching
    for (let i = 0; i < 20; i++) {
      const dir = ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'][i % 4];
      await page.keyboard.press(dir);
      await page.waitForTimeout(50);
    }
    
    await page.waitForTimeout(500);
    await expect(canvas).toBeVisible();
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });
});

test.describe('Deep QA: Combo System', () => {

  test('triple punch combo (3 rapid H presses) executes without error', async ({ page }) => {
    const { canvas, errors } = await loadAndStartGame(page);
    
    // Execute 3-hit combo: jab1 → jab2 → uppercut
    await page.keyboard.press('h');
    await page.waitForTimeout(250);
    await page.keyboard.press('h');
    await page.waitForTimeout(250);
    await page.keyboard.press('h');
    await page.waitForTimeout(1500); // Wait for recovery
    
    await expect(canvas).toBeVisible();
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });

  test('multiple consecutive combos work correctly', async ({ page }) => {
    const { canvas, errors } = await loadAndStartGame(page);
    
    // Execute two full combos back-to-back
    for (let combo = 0; combo < 2; combo++) {
      await page.keyboard.press('h');
      await page.waitForTimeout(250);
      await page.keyboard.press('h');
      await page.waitForTimeout(250);
      await page.keyboard.press('h');
      await page.waitForTimeout(1500); // Wait for recovery before next combo
    }
    
    await expect(canvas).toBeVisible();
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });

  test('kick input does not interfere with combo chain', async ({ page }) => {
    const { canvas, errors } = await loadAndStartGame(page);
    
    // Start combo, insert kick, continue combo
    await page.keyboard.press('h'); // jab1
    await page.waitForTimeout(250);
    await page.keyboard.press('j'); // kick - should not break combo
    await page.waitForTimeout(250);
    await page.keyboard.press('h'); // should continue combo
    await page.waitForTimeout(250);
    await page.keyboard.press('h'); // should be part of combo
    await page.waitForTimeout(1000);
    
    await expect(canvas).toBeVisible();
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });

  test('spam punching rapidly does not crash', async ({ page }) => {
    const { canvas, errors } = await loadAndStartGame(page);
    
    // Spam punch as fast as possible
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('h');
      await page.waitForTimeout(100);
    }
    
    await page.waitForTimeout(2000);
    await expect(canvas).toBeVisible();
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });
});

test.describe('Deep QA: Combat Registration', () => {

  test('point-blank punches reduce enemy health', async ({ page }) => {
    test.setTimeout(90000);

    await page.goto('/?debug=true&state=act1');
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 15000 });

    await page.waitForFunction(() => {
      const game = window.__GAME__;
      const act1 = game && game.state && game.state.getCurrentState && game.state.getCurrentState();
      return Boolean(game && game.state && game.state.current === 'act1' && act1 && act1.player && act1.player.sprite);
    });

    await page.evaluate(() => {
      const act1 = window.__GAME__.state.getCurrentState();
      act1.player.sprite.x = 400;
      act1.player.sprite.y = 120;
    });

    await page.waitForTimeout(250);

    await page.evaluate(() => {
      const act1 = window.__GAME__.state.getCurrentState();
      act1.update();
    });

    await page.waitForFunction(() => {
      const act1 = window.__GAME__.state.getCurrentState();
      return Boolean(
        act1 &&
        act1.enemies &&
        act1.enemies.find((actor) => actor && !actor.dead && actor.sprite && actor.sprite.alive)
      );
    });

    const initialHealth = await page.evaluate(() => {
      const act1 = window.__GAME__.state.getCurrentState();
      const enemy = act1.enemies.find((actor) => !actor.dead && actor.sprite.alive);
      window.__TEST_ENEMY_INDEX__ = act1.enemies.indexOf(enemy);
      return enemy.sprite.health;
    });

    await page.evaluate(() => {
      const act1 = window.__GAME__.state.getCurrentState();
      const enemy = act1.enemies[window.__TEST_ENEMY_INDEX__];
      act1.player.sprite.x = enemy.sprite.x - 12;
      act1.player.sprite.y = enemy.sprite.y;
      act1.player.faceRight();
      act1.player.stop(null);
    });

    await page.evaluate(() => {
      const act1 = window.__GAME__.state.getCurrentState();
      const enemy = act1.enemies[window.__TEST_ENEMY_INDEX__];
      act1.player.state.isHit = false;
      act1.player._executeComboStep('jab1');
      act1.player.update([enemy]);
    });

    await page.waitForFunction((startingHealth) => {
      const act1 = window.__GAME__.state.getCurrentState();
      const enemy = act1.enemies && act1.enemies[window.__TEST_ENEMY_INDEX__];
      return enemy && enemy.sprite.health < startingHealth;
    }, initialHealth);

    const finalHealth = await page.evaluate(() => {
      const act1 = window.__GAME__.state.getCurrentState();
      const enemy = act1.enemies[window.__TEST_ENEMY_INDEX__];
      return enemy.sprite.health;
    });

    expect(finalHealth).toBeLessThan(initialHealth);
  });
});

test.describe('Deep QA: Extended Gameplay Session', () => {

  test('survive 30+ seconds with movement and attacks', async ({ page }) => {
    test.setTimeout(90000); // Extended timeout for long test
    
    const { canvas, errors } = await loadAndStartGame(page);
    
    const startTime = Date.now();
    
    // Active gameplay loop for 30+ seconds
    while (Date.now() - startTime < 32000) {
      // Move right toward enemies
      for (let i = 0; i < 3; i++) {
        await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(100);
      }
      
      // Execute combo
      await page.keyboard.press('h');
      await page.waitForTimeout(200);
      await page.keyboard.press('h');
      await page.waitForTimeout(200);
      await page.keyboard.press('h');
      await page.waitForTimeout(300);
      
      // Move up/down to dodge
      await page.keyboard.press('ArrowUp');
      await page.waitForTimeout(100);
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(100);
      
      // Kick
      await page.keyboard.press('j');
      await page.waitForTimeout(400);
      
      // Move some more
      for (let i = 0; i < 2; i++) {
        await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(100);
      }
      
      // Brief pause
      await page.waitForTimeout(300);
    }
    
    const elapsed = Date.now() - startTime;
    expect(elapsed).toBeGreaterThan(30000);
    
    // Canvas should still be visible (game not crashed)
    await expect(canvas).toBeVisible();
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });
});

test.describe('Deep QA: No Console Errors During Full Session', () => {

  test('no JS errors during complete gameplay interaction', async ({ page }) => {
    test.setTimeout(60000);
    
    const errors = [];
    const warnings = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
      if (msg.type() === 'warning') warnings.push(msg.text());
    });
    
    // Load
    await page.goto('/');
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(3500);
    
    // Start game
    await page.keyboard.press('h');
    await page.waitForTimeout(6000);
    
    // Play actively for 15 seconds
    for (let cycle = 0; cycle < 10; cycle++) {
      // Move
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(100);
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(100);
      
      // Attack
      await page.keyboard.press('h');
      await page.waitForTimeout(200);
      await page.keyboard.press('h');
      await page.waitForTimeout(200);
      await page.keyboard.press('h');
      await page.waitForTimeout(400);
      
      // Move vertically
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(100);
      await page.keyboard.press('ArrowUp');
      await page.waitForTimeout(100);
    }
    
    // Filter non-critical errors
    const criticalErrors = errors.filter(e => 
      !e.includes('favicon') && 
      !e.includes('404')
    );
    
    expect(criticalErrors).toHaveLength(0);
  });
});

test.describe('Deep QA: Screen Boundary Edge Cases', () => {

  test('walking into left screen boundary during gameplay', async ({ page }) => {
    const { canvas, errors } = await loadAndStartGame(page);
    
    // Try to walk far left (off screen)
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('ArrowLeft');
      await page.waitForTimeout(100);
    }
    
    await expect(canvas).toBeVisible();
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });

  test('walking into top/bottom boundaries', async ({ page }) => {
    const { canvas, errors } = await loadAndStartGame(page);
    
    // Walk far up
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('ArrowUp');
      await page.waitForTimeout(100);
    }
    
    // Walk far down
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(100);
    }
    
    await expect(canvas).toBeVisible();
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });

  test('attacking while at screen boundary does not crash', async ({ page }) => {
    const { canvas, errors } = await loadAndStartGame(page);
    
    // Walk to left boundary then attack
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('ArrowLeft');
      await page.waitForTimeout(100);
    }
    
    // Combo at boundary
    await page.keyboard.press('h');
    await page.waitForTimeout(250);
    await page.keyboard.press('h');
    await page.waitForTimeout(250);
    await page.keyboard.press('h');
    await page.waitForTimeout(1000);
    
    // Kick at boundary
    await page.keyboard.press('j');
    await page.waitForTimeout(500);
    
    await expect(canvas).toBeVisible();
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });
});

test.describe('Deep QA: Combined Actions Stress Test', () => {

  test('rapid mixed inputs (move + attack + direction changes)', async ({ page }) => {
    test.setTimeout(60000);
    const { canvas, errors } = await loadAndStartGame(page);
    
    // Simulate chaotic gameplay: mixed input spam
    const keys = ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'h', 'h', 'h', 'j'];
    
    for (let i = 0; i < 50; i++) {
      const key = keys[Math.floor(Math.random() * keys.length)];
      await page.keyboard.press(key);
      await page.waitForTimeout(50 + Math.random() * 100);
    }
    
    await page.waitForTimeout(2000);
    await expect(canvas).toBeVisible();
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });

  test('movement during attack animation does not crash', async ({ page }) => {
    const { canvas, errors } = await loadAndStartGame(page);
    
    // Start attack and move simultaneously
    await page.keyboard.press('h');
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(200);
    await page.keyboard.press('h');
    await page.waitForTimeout(200);
    await page.keyboard.up('ArrowRight');
    await page.keyboard.press('h');
    await page.waitForTimeout(200);
    
    // Move during kick
    await page.keyboard.down('ArrowLeft');
    await page.keyboard.press('j');
    await page.waitForTimeout(500);
    await page.keyboard.up('ArrowLeft');
    
    await page.waitForTimeout(1000);
    await expect(canvas).toBeVisible();
    const criticalErrors = errors.filter(e => !e.includes('favicon'));
    expect(criticalErrors).toHaveLength(0);
  });
});

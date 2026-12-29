const { test, expect } = require('./outils.js');
const JEUX = ['tarot', 'belote', 'coinche', 'skyjo', 'yams', 'uno', 'rami', 'sixqp', 'molkky'];
const numero = p => p.locator('.pa-num').textContent().then(t => t.split('/').map(Number));

for (const [w, h] of [[390, 844], [320, 568], [820, 1180], [844, 390]])
  test(`les parties guidées se jouent jusqu'au bout en ${w} × ${h}`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/');
    await page.evaluate(() => document.getElementById('splash')?.remove());
    for (const k of JEUX) {
      await page.evaluate(k => ouvrirRegles(k), k);
      await page.getByRole('button', { name: 'Apprendre en jouant' }).click();
      await expect(page.locator('.pa-num')).toBeVisible();
      for (let i = 0; i < 40; i++) {
        const [a, b] = await numero(page);
        const s = await page.evaluate(() => {
          const r = document.querySelector('.pa-suiv').getBoundingClientRect(), p = document.querySelector('.partie');
          return { bas: r.bottom <= innerHeight + 1, large: p.scrollWidth <= p.clientWidth, table: document.querySelector('.pa-table').clientHeight, texte: p.textContent };
        });
        expect(s.large, `${k} ${a} largeur`).toBe(true);
        if (w < 700 || h > 600) expect(s.bas, `${k} ${a} bouton visible`).toBe(true);
        expect(s.table, `${k} ${a} hauteur de table`).toBeGreaterThan(200);
        expect(s.texte).not.toMatch(/\b(vous|votre|vos)\b(?! d.accord)/i);
        if (a === b) break;
        await page.locator('.pa-suiv').click();
      }
      await page.getByRole('button', { name: 'C’est compris' }).click();
      await expect(page.locator('.overlay')).toHaveCount(0);
    }
  });

test('une mauvaise réponse est expliquée, et la croix ramène aux règles', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { document.getElementById('splash')?.remove(); ouvrirRegles('rami'); });
  await page.getByRole('button', { name: 'Apprendre en jouant' }).click();
  await page.locator('.pa-suiv').click();
  await page.getByRole('button', { name: 'La pioche' }).dispatchEvent('click');
  await expect(page.locator('.avis')).toBeVisible();
  await page.getByRole('button', { name: 'Fermer la partie' }).click();
  await expect(page.locator('.overlay[data-k=regles]')).toBeVisible();
  await expect(page.locator('.overlay[data-k=partie]')).toHaveCount(0);
});

test('un jeu sans partie guidée garde ses règles résumées', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { document.getElementById('splash')?.remove(); ouvrirRegles('petanque'); });
  await expect(page.locator('.regles li').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Apprendre en jouant' })).toHaveCount(0);
});

test('hors connexion, une partie guidée s’ouvre même la première fois', async ({ browser, baseURL }) => {
  const c = await browser.newContext({ baseURL, serviceWorkers: 'allow' }),
    p = await c.newPage();
  await p.goto('/');
  await p.evaluate(() => navigator.serviceWorker.ready.then(r => r.active.state === 'activated' || new Promise(o => (r.active.onstatechange = o))));
  await c.setOffline(true);
  await p.reload();
  await p.evaluate(() => { document.getElementById('splash')?.remove(); ouvrirRegles('belote'); });
  await p.getByRole('button', { name: 'Apprendre en jouant' }).click();
  await expect(p.locator('.pa-num')).toHaveText(/1 \/ 21/);
  await c.close();
});

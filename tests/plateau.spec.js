const { test, expect } = require('./outils.js');

test.beforeEach(async ({ page }) => { await page.goto('/'); await page.locator('#splash').click({ timeout: 1000 }).catch(() => {}); });

// Nombre de suites de coups possibles, comparé aux valeurs de référence connues : la moindre règle fausse change le compte
const compter = (page, jeu, fen, n) =>
  page.evaluate(([jeu, fen, n]) => {
    const J = jeu === 'echecs' ? ECHECS : DAMES,
      f = (s, n) => (n ? J.coups(s).reduce((a, m) => a + f(J.jouer(s, m), n - 1), 0) : 1);
    return f(fen ? J.lire(fen) : J.debut(), n);
  }, [jeu, fen, n]);
const ouvrir = async (page, nom) => {
  await page.evaluate(nom => launch(nom === 'echecs' ? jeuEchecs : jeuDames), nom);
  if (await page.locator('.avant-plateau').count()) await page.getByRole('button', { name: 'C’est parti' }).click();
};
const E = c => (8 - c[1]) * 8 + c.charCodeAt(0) - 97;
const toucher = async (page, ...cases) => { for (const i of cases) await page.click(`.cases [data-i="${i}"]`); };
const jouer = async (page, ...coups) => { for (const c of coups) await toucher(page, E(c.slice(0, 2)), E(c.slice(2))); };
const garde = (page, k) => page.evaluate(k => localStorage.getItem(k), k);

test('échecs : le compte des coups possibles est juste', async ({ page }) => {
  for (const [fen, n, v] of [
    [null, 3, 8902],
    ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0', 3, 97862],
    ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0', 4, 43238],
    ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0', 3, 9467],
    ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1', 3, 62379],
  ]) expect(await compter(page, 'echecs', fen, n), String(fen)).toBe(v);
});
test('dames : le compte des coups possibles est juste', async ({ page }) => {
  expect(await compter(page, 'dames', null, 6)).toBe(167140);
});
test('dames : prise au plus grand nombre, pion qui ne fait que passer sur la dernière rangée', async ({ page }) => {
  const r = await page.evaluate(() => {
    const b = Array(100).fill(''), pos = (o, t = 0) => { const x = b.slice(); for (const k in o) x[k] = o[k]; return { b: x, t, demi: 0, finale: 0 }; };
    const deux = DAMES.coups(pos({ 72: 'P', 63: 'p', 45: 'p', 89: 'P', 78: 'p' })),
      passe = DAMES.coups(pos({ 23: 'P', 14: 'p', 16: 'p' })), s = DAMES.jouer(pos({ 23: 'P', 14: 'p', 16: 'p' }), passe[0]);
    return { n: deux.map(m => [m.de, m.pris.length]), passe: passe.map(m => m.par), apres: s.b[27], bloque: DAMES.fin([pos({ 72: 'P' }, 1)]) };
  });
  expect(r.n).toEqual([[72, 2]]);
  expect(r.passe).toEqual([[5, 27]]);
  expect(r.apres).toBe('P');
  expect(r.bloque.g).toBe(0);
});
test('échecs : fins de partie nulles', async ({ page }) => {
  const f = fen => page.evaluate(f => ECHECS.fin([ECHECS.lire(f)]), fen);
  expect((await f('7k/5Q2/6K1/8/8/8/8/8 b - - 0')).motif).toContain('Pat');
  expect((await f('7k/8/6K1/8/8/8/8/6N1 w - - 0')).g).toBe(-1);
  expect((await f('7k/8/6K1/8/8/8/8/R7 w - - 100')).motif).toContain('50');
  expect(await f('7k/8/6K1/8/8/8/8/R7 w - - 0')).toBe(null);
  const trois = await page.evaluate(() => { const h = [ECHECS.debut()]; for (let k = 0; k < 2; k++) for (const [de, a] of [[62, 45], [6, 21], [45, 62], [21, 6]]) h.push(ECHECS.jouer(h[h.length - 1], { de, a })); return [ECHECS.fin(h.slice(0, 5)), ECHECS.fin(h)]; });
  expect(trois[0]).toBe(null);
  expect(trois[1].motif).toContain('Trois fois');
});

test('échecs : on ouvre depuis la salle, un mat termine la partie, puis revanche', async ({ page }) => {

  await page.click('[data-porte=salle]');
  await page.locator('.acard', { hasText: 'Échecs' }).click();
  await page.getByRole('button', { name: 'C’est parti' }).click();
  await toucher(page, E('b1'));
  await expect(page.locator('.cases .va')).toHaveCount(2);
  await toucher(page, E('b1'));
  await jouer(page, 'f2f3', 'e7e5', 'g2g4', 'd8h4');
  await expect(page.locator('.head span')).toHaveText('Échec et mat');
  await expect(page.locator('.end')).toContainText('Les Noirs gagnent !');
  await expect(page.locator('.end')).toContainText('Échec et mat');
  expect(await garde(page, 'scores-echecs')).toBe(null);
  await page.waitForTimeout(1000); // la fête ignore les touchers de la première seconde
  await page.locator('.fete').click({ timeout: 4000 });
  await page.locator('.end button').first().click({ timeout: 4000 });
  await expect(page.locator('.pieces i')).toHaveCount(32);
  await expect(page.locator('.head span')).toHaveText('Aux Blancs de jouer');
});
test('échecs : prise en passant, roque, promotion, annulation et reprise', async ({ page }) => {
  await ouvrir(page, 'echecs');
  await jouer(page, 'e2e4', 'a7a6', 'e4e5', 'd7d5', 'e5d6');
  await expect(page.locator('.pieces i')).toHaveCount(31);
  await jouer(page, 'a6a5', 'g1f3', 'a5a4', 'f1e2', 'a4a3', 'e1g1');
  const place = i => page.evaluate(i => [...document.querySelectorAll('.pieces i')].some(e => e.style.transform === `translate(${(i % 8) * 100}%, ${(i >> 3) * 100}%)`), i);
  expect(await place(E('f1'))).toBe(true);
  expect(await place(E('h1'))).toBe(false);
  await jouer(page, 'h7h6', 'd6c7', 'h6h5', 'c7b8');
  await page.click('.promo [data-k=n]');
  expect((await garde(page, 'scores-echecs')).endsWith('n')).toBe(true);
  const avant = await garde(page, 'scores-echecs');
  await page.click('.quit');
  await ouvrir(page, 'echecs');
  await expect(page.locator('.head span')).toHaveText('Partie reprise. Aux Noirs de jouer');
  expect(await garde(page, 'scores-echecs')).toBe(avant);
  await page.click('[data-o=annuler]');
  await expect(page.locator('.head span')).toHaveText('Aux Blancs de jouer');
  await page.click('[data-o=neuf]');
  expect(await garde(page, 'scores-echecs')).not.toBe(null);
  await page.click('[data-o=neuf]');
  expect(await garde(page, 'scores-echecs')).toBe(null);
});
test('échecs : une pièce se déplace aussi en la faisant glisser', async ({ page }) => {
  await ouvrir(page, 'echecs');
  const centre = async c => { const b = await page.locator(`.cases [data-i="${E(c)}"]`).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const glisser = async (a, b) => { await page.mouse.move(...(await centre(a))); await page.mouse.down(); await page.mouse.move(...(await centre(b)), { steps: 4 }); await page.mouse.up(); };
  await glisser('e2', 'e5');
  await expect(page.locator('.head span')).toHaveText('Aux Blancs de jouer');
  await glisser('e2', 'e4');
  await expect(page.locator('.head span')).toHaveText('Aux Noirs de jouer');
  await toucher(page, E('e7'), E('e5'));
  await expect(page.locator('.head span')).toHaveText('Aux Blancs de jouer');
});
test('dames : prise obligatoire signalée, rafle, pièces prises comptées', async ({ page }) => {
  await ouvrir(page, 'dames');
  await toucher(page, 63, 54);
  await expect(page.locator('.head span')).toHaveText('Aux Noirs de jouer');
  await toucher(page, 36, 45);
  await expect(page.locator('.head span')).toHaveText('Prise obligatoire. Aux Blancs de jouer');
  await toucher(page, 61);
  await expect(page.locator('.head span')).toHaveText('Il faut prendre avec une pièce entourée');
  const libre = await page.locator('.cases .oblige').first().getAttribute('data-i');
  await toucher(page, +libre);
  await page.locator('.cases .va').first().click();
  await expect(page.locator('.score2 em').first()).toHaveText('1');
  await expect(page.locator('.pieces i')).toHaveCount(39);
});
// Parties entières jouées au hasard : l'écran doit rester fidèle à la position jusqu'au bout
for (const nom of ['echecs', 'dames'])
  test(`${nom} : une partie au hasard, l'écran suit la position`, async ({ page }) => {
    test.setTimeout(90000);
    await ouvrir(page, nom);
    for (let k = 0; k < 40; k++) {
      const suite = await page.evaluate(nom => {
        const J = nom === 'echecs' ? ECHECS : DAMES, code = m => (nom === 'dames' ? [m.de, ...m.par].join('.') + (m.pris.length ? 'x' + m.pris.join('.') : '') : m.de + '.' + m.a + (m.promo || ''));
        let s = J.debut(); for (const c of (localStorage.getItem('scores-' + nom) || '').split(' ').filter(Boolean)) s = J.jouer(s, J.coups(s).find(m => code(m) === c));
        const pieces = s.b.filter(Boolean).length, vus = [...document.querySelectorAll('.pieces i')].map(e => e.style.transform).sort(), attendus = s.b.flatMap((p, i) => (p ? [`translate(${(i % J.N) * 100}%, ${((i / J.N) | 0) * 100}%)`] : [])).sort();
        if (!localStorage.getItem('scores-' + nom) && document.querySelector('.head span').textContent.indexOf('de jouer') < 0) return { fini: true };
        if (vus.length !== pieces || vus.join() !== attendus.join()) return { faux: vus.length + '/' + pieces };
        const L = J.coups(s), m = L[(L.length * 0.618 * (s.t + 1)) % L.length | 0]; return { de: m.de, a: m.par || [m.a], promo: m.promo };
      }, nom);
      if (suite.fini) { expect(k).toBeGreaterThan(20); break; }
      expect(suite.faux, 'coup ' + k).toBeUndefined();
      const avant = await garde(page, 'scores-' + nom);
      await toucher(page, suite.de);
      for (const a of suite.a) { if ((await garde(page, 'scores-' + nom)) !== avant) break; await toucher(page, a); await page.waitForTimeout(nom === 'dames' ? 260 : 0); }
      if (suite.promo) await page.click('.promo [data-k=q]');
      await expect.poll(() => garde(page, 'scores-' + nom)).not.toBe(avant);
    }
  });

test('robot : il répond, le conseil montre un coup, annuler reprend le sien aussi, la partie est gardée', async ({ page }) => {
  await page.evaluate(() => launch(jeuEchecs));
  await page.click('[data-m=robot]');
  await page.click('[data-c="1"]');
  await page.getByRole('button', { name: 'C’est parti' }).click();
  const dit = page.locator('.head span'), nb = async () => ((await garde(page, 'scores-echecs')) || '').split(' ').filter(Boolean).length;
  await expect(dit).toHaveText('À vous de jouer');
  expect(await nb()).toBe(1);
  await expect(page.locator('[data-o=annuler]')).toBeDisabled();
  // les Noirs sont en bas quand on les joue
  expect((await page.locator(`.cases [data-i="${E('e8')}"]`).boundingBox()).y).toBeGreaterThan((await page.locator(`.cases [data-i="${E('e1')}"]`).boundingBox()).y);
  await page.click('[data-o=conseil]');
  await expect(page.locator('.cases .montre')).toHaveCount(2, { timeout: 6000 });
  await jouer(page, 'a7a6');
  await expect.poll(nb).toBe(3);
  await page.click('[data-o=annuler]');
  expect(await nb()).toBe(1);
  await page.click('.quit');
  await page.evaluate(() => launch(jeuEchecs));
  await expect(dit).toHaveText('Partie reprise. À vous de jouer');
});
test('robot : son moteur rapide suit les mêmes règles que le jeu', async ({ page }) => {
  // le moteur ne promeut qu'en dame : on retire les autres promotions du compte de référence
  const r = await page.evaluate(() => {
    const f = (s, n) => (n ? ECHECS.coups(s).filter(m => !m.promo || m.promo === 'q').reduce((a, m) => a + f(ECHECS.jouer(s, m), n - 1), 0) : 1);
    return ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0'].map(x => [choisirCoup.compter(ECHECS.lire(x), 3), f(ECHECS.lire(x), 3)]);
  });
  for (const [robot, jeu] of r) expect(robot).toBe(jeu);
});
test('robot : il voit le mat en un, prend une dame offerte, et joue sans Worker', async ({ page }) => {
  const r = await page.evaluate(() => { const c = (f, n) => choisirCoup('echecs', [ECHECS.lire(f)], n); return [c('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0', 3), c('4k3/8/8/3q4/4P3/8/5PPP/6K1 w - - 0', 2)].map(m => m.a); });
  expect(r).toEqual([E('d8'), E('d5')]);
  await page.evaluate(() => { window.Worker = undefined; launch(t => plateau(t, DAMES, { type: 'robot', niveau: 0, camp: 0 })); });
  await toucher(page, 63, 54);
  await expect.poll(async () => ((await garde(page, 'scores-dames')) || '').split(' ').length).toBe(2);
});
for (const jeu of ['echecs', 'dames'])
  test(`${jeu} : chaque leçon se joue jusqu'au bout`, async ({ page }) => {
    test.setTimeout(90000);
    const n = await page.evaluate(jeu => LECONS[jeu].length, jeu);
    await page.evaluate(jeu => launch(t => plateau(t, jeu === 'dames' ? DAMES : ECHECS, { type: 'lecon', n: 0 })), jeu);
    for (let l = 0; l < n; l++) {
      const etapes = await page.evaluate(([jeu, l]) => LECONS[jeu][l].etapes, [jeu, l]);
      for (const [k, e] of etapes.entries()) {
        await expect(page.locator('.lecon p')).toHaveText(e.dit);
        await page.getByRole('button', { name: 'Montrer le coup' }).click();
        await expect(page.locator('.lecon p')).toHaveText(e.aide);
        const cases = await page.locator('.cases .montre').evaluateAll(x => x.map(b => +b.dataset.i));
        const premier = [].concat(e.coup)[0], de = jeu === 'dames' ? +premier.split('-')[0] : E(premier.slice(0, 2));
        await toucher(page, de, cases.find(i => i !== de));
        if (premier === 'e7e8') await page.click('.promo [data-k=q]');
        const fin = k === etapes.length - 1;
        if (e.bien) await page.getByRole('button', { name: fin ? (l === n - 1 ? 'Jouer contre le robot' : 'Leçon suivante') : 'Continuer' }).click();
      }
    }
    await expect(page.locator('.avant-plateau [data-m=robot]')).toHaveAttribute('aria-pressed', 'true');
    expect((await garde(page, 'scores-lecons')).split(' ')).toHaveLength(n);
  });
test('leçon : un autre coup est refusé et la pièce revient', async ({ page }) => {
  await page.evaluate(() => launch(t => plateau(t, ECHECS, { type: 'lecon', n: 2 })));
  await jouer(page, 'e4g5');
  await expect(page.locator('.lecon p')).toContainText('Pas celui-ci');
  await jouer(page, 'e4d6');
  await expect(page.locator('.lecon p')).toContainText('Échec !');
});
for (const [fn, jeu, coup] of [['four', 'Quatre à la suite', '.p4 button'], ['boxes', 'Les petits carrés', '.dots .e:not(.f)']])
  test(`${jeu} : une partie contre le robot va jusqu'au bout, et à deux aussi`, async ({ page }) => {
    await page.evaluate(fn => launch(window[fn]), fn);
    await page.click('[data-m=robot]');
    await page.click('[data-c="1"]');
    await page.getByRole('button', { name: 'C’est parti' }).click();
    const dit = page.locator('.head span'), poses = () => page.locator('#arena .f:not(.q)').count();
    await expect(page.locator('.score2')).toContainText('Le robot');
    await expect(dit).toHaveText('À vous de jouer');
    expect(await poses()).toBe(1);
    const joue = () => page.evaluate(coup => { if (/À vous|rejouez/.test(document.querySelector('.head span').textContent)) { const l = [...document.querySelectorAll(coup)]; l[(Math.random() * l.length) | 0].click(); } return !!document.querySelector('.end'); }, coup);
    await expect.poll(joue, { timeout: 28000, intervals: [100] }).toBe(true);
    await expect(page.locator('.end')).toContainText(/Vous gagnez|Le robot gagne|Match nul/);
    await page.evaluate(() => document.querySelector('.end .go').click());
    await expect(page.locator('.score2')).toContainText('Le robot');
    await page.evaluate(fn => launch(window[fn]), fn);
    await page.click('[data-m=duo]');
    await page.getByRole('button', { name: 'C’est parti' }).click();
    await page.locator(coup).first().click();
    await expect(dit).toHaveText('Au tour de Bleu');
  });

const { test, expect, connecter } = require('./outils.js');

// Lance une partie directement, sans passer par la table
const partie = (page, game, noms, extra = {}) =>
  page.evaluate(
    ([game, noms, extra]) => {
      DB.players = noms.map((name, i) => ({ id: 'j' + i, name, color: COLORS[i], upd: 1 }));
      const G = GAMES[game];
      DB.current = { id: 'p1', game, mode: G.mode, opts: { cible: G.cible, bas: G.bas }, players: DB.players.map(q => ({ ...q })), teams: G.equipes === 'oui' ? [[0, 2], [1, 3]] : null, rounds: G.mode === 'manches' ? [] : undefined, throws: G.mode === 'molkky' ? [] : undefined, started: 1, ...extra };
      UI.screen = 'game'; save(); render();
    },
    [game, noms, extra],
  );
const manches = page => page.evaluate(() => DB.current.rounds);
const choisir = (page, champ, texte) => page.locator(`[data-ch=${champ}]`).getByRole('button', { name: texte, exact: true }).click();
const QUATRE = ['Ana', 'Bob', 'Cléo', 'Dan'];

test.beforeEach(async ({ page }) => { await page.goto('/'); await page.locator('#splash').click({ timeout: 1000 }).catch(() => {}); });

test('la saisie ne se perd pas quand on touche à côté, ni avec la touche retour', async ({ page }) => {
  await partie(page, 'skyjo', ['Ana', 'Bob']);
  await page.click('[data-act=manche]');
  await page.fill('input[data-s="0"]', '12');
  await page.mouse.click(5, 5);
  await expect(page.locator('.overlay')).toHaveCount(1);
  await expect(page.locator('input[data-s="0"]')).toHaveValue('12');
  await page.waitForTimeout(150);
  await page.goBack();
  await expect(page.locator('.overlay')).toHaveCount(0);
  await expect(page.locator('.ledger')).toBeVisible();
  await page.click('[data-act=manche]');
  await expect(page.locator('input[data-s="0"]')).toHaveValue('12');
  await page.click('[data-e=non]');
  await expect(page.locator('.overlay')).toHaveCount(0);
  await page.click('[data-act=manche]');
  await expect(page.locator('input[data-s="0"]')).toHaveValue('');
});

test('une manche vide est refusée, une manche à zéro acceptée', async ({ page }) => {
  await partie(page, 'skyjo', ['Ana', 'Bob']);
  await page.click('[data-act=manche]');
  await page.click('[data-e=ok]');
  await expect(page.locator('#e-somme')).toContainText('au moins un joueur');
  expect(await manches(page)).toEqual([]);
  await page.fill('input[data-s="0"]', '0');
  await page.click('[data-e=ok]');
  await expect.poll(() => manches(page)).toEqual([[0, 0]]);
});

test('corriger puis supprimer une ancienne manche', async ({ page }) => {
  await partie(page, 'skyjo', ['Ana', 'Bob'], { rounds: [[12, 5], [8, 15]] });
  await page.getByRole('button', { name: 'Corriger la manche 1' }).click();
  await expect(page.locator('input[data-s="0"]')).toHaveValue('12');
  await page.fill('input[data-s="0"]', '-2');
  await page.click('[data-e=ok]');
  await expect(page.locator('.ledger tfoot')).toContainText('620');
  expect(await manches(page)).toEqual([[-2, 5], [8, 15]]);
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: 'Corriger la manche 1' }).click();
  await page.click('[data-e=suppr]');
  await page.click('[data-e=suppr]');
  await expect.poll(() => manches(page)).toEqual([[8, 15]]);
});

test('tarot : calcul, primes et répartition', async ({ page }) => {
  const c = d => page.evaluate(d => calculTarot({ players: Array(d.n).fill({}) }, { preneur: 0, appele: null, contrat: 'garde', petit: 'non', poignee: 'non', chelem: 'non', ...d }).pts, d);
  expect(await c({ n: 4, bouts: 2, pts: 46 })).toEqual([180, -60, -60, -60]);
  expect(await c({ n: 4, bouts: 1, pts: 48, contrat: 'petite' })).toEqual([-84, 28, 28, 28]);
  expect(await c({ n: 3, bouts: 2, pts: 40.5 })).toEqual([-104, 52, 52]);
  // Exemple classique : garde réussie de 8 avec petit au bout et poignée simple
  expect(await c({ n: 4, bouts: 2, pts: 49, petit: 'attaque', poignee: 'simple' })).toEqual([318, -106, -106, -106]);
  expect(await c({ n: 5, bouts: 3, pts: 36, appele: 2 })).toEqual([100, -50, 50, -50, -50]);
  expect(await c({ n: 5, bouts: 3, pts: 36, appele: -1 })).toEqual([200, -50, -50, -50, -50]);
  expect(await c({ n: 5, bouts: 3, pts: 36, appele: 0 })).toEqual([200, -50, -50, -50, -50]);
  expect(await c({ n: 4, bouts: 0, pts: 50, contrat: 'sans', petit: 'defense' })).toEqual([-492, 164, 164, 164]);
});

test('tarot : la donne se note par le formulaire', async ({ page }) => {
  await partie(page, 'tarot', QUATRE);
  await page.click('[data-act=manche]');
  await page.click('[data-e=ok]');
  expect(await manches(page)).toEqual([]);
  await choisir(page, 'preneur', 'Bob');
  await choisir(page, 'bouts', '2');
  await expect(page.locator('#c-lab')).toContainText('il en faut 41');
  await page.fill('#c-pts', '46');
  await expect(page.locator('#c-bilan')).toContainText('Contrat réussi de 5');
  await page.click('[data-e=ok]');
  await expect.poll(() => manches(page)).toEqual([[-60, 180, -60, -60]]);
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: 'Corriger la manche 1' }).click();
  await expect(page.locator('#c-pts')).toHaveValue('46');
  await choisir(page, 'preneur', 'Dan');
  await page.click('[data-e=ok]');
  await expect.poll(() => manches(page)).toEqual([[-60, -60, -60, 180]]);
});

test('belote : réussi, dedans, capot et litige', async ({ page }) => {
  const c = (d, r) => page.evaluate(([d, r]) => { const x = calculBelote({}, { preneur: 0, belote: -1, capot: -1, ...d }, r); return [x.pts, x.reserve]; }, [d, r]);
  expect(await c({ pts: 100 })).toEqual([[100, 62], 0]);
  expect(await c({ pts: 100, belote: 1 })).toEqual([[100, 82], 0]);
  expect(await c({ pts: 70 })).toEqual([[0, 162], 0]);
  expect(await c({ pts: 60, belote: 0 })).toEqual([[20, 162], 0]);
  expect(await c({ capot: 0, belote: 0 })).toEqual([[272, 0], 0]);
  expect(await c({ capot: 1 })).toEqual([[0, 252], 0]);
  expect(await c({ pts: 81 })).toEqual([[0, 81], 81]);
  expect(await c({ pts: 100 }, 81)).toEqual([[181, 62], 0]);
});

test('belote : corriger un litige met à jour la donne suivante', async ({ page }) => {
  await partie(page, 'belote', QUATRE, { det: [{ preneur: 0, pts: 81, belote: -1, capot: -1 }, { preneur: 1, pts: 100, belote: -1, capot: -1 }], rounds: [[0, 81], [62, 181]] });
  await page.getByRole('button', { name: 'Corriger la manche 1' }).click();
  await page.fill('#c-pts', '90');
  await page.click('[data-e=ok]');
  await expect.poll(() => manches(page)).toEqual([[90, 72], [62, 100]]);
});

test('coinche : contrat, coinché, capot et arrondi', async ({ page }) => {
  const c = d => page.evaluate(d => calculCoinche({}, { preneur: 0, coinche: 'non', belote: -1, capot: -1, ...d }).pts, d);
  expect(await c({ contrat: 100, pts: 110 })).toEqual([210, 52]);
  expect(await c({ contrat: 100, pts: 90 })).toEqual([0, 260]);
  expect(await c({ contrat: 100, pts: 85, belote: 0 })).toEqual([205, 77]);
  expect(await c({ contrat: 100, pts: 70, belote: 0 })).toEqual([20, 260]);
  expect(await c({ contrat: 100, pts: 110, coinche: 'coinche' })).toEqual([420, 0]);
  expect(await c({ contrat: 100, pts: 90, coinche: 'surcoinche' })).toEqual([0, 1040]);
  expect(await c({ contrat: 250, capot: 0 })).toEqual([500, 0]);
  expect(await c({ contrat: 250, pts: 150 })).toEqual([0, 410]);
  expect(await c({ contrat: 100, pts: 115, arrondi: true })).toEqual([220, 50]);
});

test('la touche retour remonte écran par écran', async ({ page }) => {
  await page.click('[data-porte=ludo]');
  await expect(page.locator('#boxes')).toBeVisible();
  await page.locator('.box[data-n=skyjo]').click();
  await page.locator('#veil .go').first().click();
  await expect(page.locator('#s2')).toBeVisible();
  await page.waitForTimeout(150);
  await page.goBack();
  await expect(page.locator('#boxes')).toBeVisible();
  await page.waitForTimeout(150);
  await page.goBack();
  await expect(page.locator('.doors')).toBeVisible();
  await page.click('[data-act=tab][data-k=reglages]');
  await page.waitForTimeout(150);
  await page.goBack();
  await expect(page.locator('.doors')).toBeVisible();
});

test("l'écran reste allumé pendant la partie seulement", async ({ page }) => {
  await page.evaluate(() => {
    window.allume = 0;
    Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => (window.allume++, { addEventListener() {}, release: async () => window.allume-- }) } });
  });
  await partie(page, 'skyjo', ['Ana', 'Bob']);
  await expect.poll(() => page.evaluate(() => allume)).toBe(1);
  await page.click('[data-act=pause]');
  await expect.poll(() => page.evaluate(() => allume)).toBe(0);
});

test('favoris et tournoi : le changement le plus récent gagne, rien ne se perd au premier passage', async ({ page }) => {
  await connecter(page);
  await page.addInitScript(() => localStorage.getItem('scores.v1') || localStorage.setItem('scores.v1', JSON.stringify({ players: [{ id: 'j0', name: 'Ana', color: '#e63946', upd: 1, moi: true }], settings: { favoris: ['uno'], sync: { last: 0 } } })));
  await page.evaluate(() => {
    const t = { id: 't1', game: 'skyjo', opts: {}, entrants: [{ ids: ['a'], name: 'A', color: '#111111' }, { ids: ['b'], name: 'B', color: '#222222' }], tree: [[{ a: 0, b: 1, w: null }]], sacre: false };
    localStorage.setItem('scores.v1', JSON.stringify({ players: [{ id: 'j0', name: 'Ana', color: '#e63946', upd: 1, moi: true }], settings: { favoris: ['uno'], sync: { last: 0 } } }));
    localStorage.setItem('faux-sb', JSON.stringify({ session: { user: { id: 'u1', email: 'essai@exemple.fr' } }, lignes: [{ table: 'scores_donnees', user_id: 'u1', kind: 'joueur', id: '_reglages', deleted: false, data: { rangeLe: 5, favoris: ['tarot'], ordre: [], tournoiLe: 5, tournoi: t } }] }));
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => DB.settings.favoris)).toEqual(['tarot', 'uno']);
  expect(await page.evaluate(() => DB.tournoi.id)).toBe('t1');
  const enLigne = () => page.evaluate(() => JSON.parse(localStorage.getItem('faux-sb')).lignes.find(l => l.id === '_reglages').data);
  expect((await enLigne()).favoris).toEqual(['tarot', 'uno']);
  expect(await page.evaluate(() => DB.players.length)).toBe(1);
  await page.evaluate(async () => { DB.tournoi = null; tournoiChange(); while (syncing) await new Promise(r => setTimeout(r, 50)); await syncNow(false); });
  expect((await enLigne()).tournoi).toBe(null);
});

test('supprimer son compte prévient pour les autres applis et garde les parties locales', async ({ page }) => {
  await connecter(page);
  await page.evaluate(() => localStorage.setItem('scores.v1', JSON.stringify({ players: [{ id: 'j0', name: 'Ana', color: '#e63946', upd: 1, moi: true }] })));
  await page.reload();
  await page.click('[data-act=compte]');
  await page.click('[data-act=acc-suppr]');
  await expect(page.locator('.sheet')).toContainText('Séances poids du corps et Fléchettes');
  await page.click('[data-s=oui]');
  await expect(page.locator('#acc-mail')).toBeVisible();
  const [supprime, joueurs] = await page.evaluate(() => [JSON.parse(localStorage.getItem('faux-sb')).supprime, DB.players.length]);
  expect([supprime, joueurs]).toEqual([true, 1]);
});

// Suit les effets d'appui : on note chaque animation lancée, avec l'élément et ce qu'elle change
const suivreAppuis = page => page.evaluate(() => {
  window.appuis = [];
  const d = Element.prototype.animate;
  Element.prototype.animate = function (k, o) { window.appuis.push({ el: this, act: this.dataset.act, n: k.length, k }); return d.call(this, k, o); };
});
const milieu = async l => { const b = await l.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };

test('un bouton s’enfonce, puis rebondit même si l’écran est redessiné', async ({ page }) => {
  await expect(page.locator('#splash')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await suivreAppuis(page);
  const onglet = page.locator('[data-act=tab]').nth(1);
  await page.mouse.move(...(await milieu(onglet)));
  await page.mouse.down();
  await expect.poll(() => onglet.evaluate(e => Number(getComputedStyle(e).scale))).toBeLessThan(0.95);
  await page.mouse.up();
  expect(await page.evaluate(() => { const a = window.appuis.filter(x => x.act === 'tab').pop(); return [a.n, a.el.isConnected]; })).toEqual([3, true]);
  await expect.poll(() => onglet.evaluate(e => e.getAnimations().filter(a => !a.animationName).length)).toBe(0);
});

test('faire défiler relâche l’appui sans rebond', async ({ page }) => {
  await suivreAppuis(page);
  const onglet = page.locator('[data-act=tab]').nth(1), [x, y] = await milieu(onglet);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 60, { steps: 3 });
  expect(await page.evaluate(() => window.appuis.filter(a => a.act === 'tab').map(a => a.n))).toEqual([2, 2]);
  await page.mouse.up();
});

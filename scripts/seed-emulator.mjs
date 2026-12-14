// Fills the local Firebase emulators with a demo user and ~5 weeks of
// made-up meals, for screenshots and trying the app without a real account.
// Run `npm run emulators` first, then `npm run seed:emulator`.
// Talks only to 127.0.0.1; it never touches the live Firebase project.

const PROJECT = 'demo-bitebook';
const AUTH = 'http://127.0.0.1:9099';
const FIRESTORE = 'http://127.0.0.1:8080';
const DAYS = 35;

const HOME = {
  Breakfast: ['Poha', 'Upma', 'Idli sambar', 'Aloo paratha', 'Masala dosa', 'Besan chilla', 'Oats with fruit', 'Thepla'],
  Lunch: ['Dal rice', 'Rajma chawal', 'Chole with roti', 'Sambar rice', 'Kadhi chawal', 'Palak dal with roti', 'Veg pulao', 'Curd rice'],
  Dinner: ['Khichdi', 'Mixed veg with roti', 'Paneer bhurji with roti', 'Bhindi with dal', 'Dal tadka with jeera rice', 'Moong dal cheela', 'Aloo gobi with roti', 'Vegetable soup'],
};
const ORDERED = [
  { dish: 'Veg biryani', by: 'Spice Route Kitchen' },
  { dish: 'Masala dosa', by: 'Corner Dosa Cafe' },
  { dish: 'Paneer tikka wrap', by: 'Green Bowl' },
  { dish: 'Thali', by: 'Annapurna Bhojanalay' },
  { dish: 'Pav bhaji', by: 'Juhu Street Bites' },
];
const COOKS = ['Mom', 'Me', 'Asha'];

// Small seeded random so every run gives the same data.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = (list) => list[Math.floor(rand() * list.length)];

async function call(url, init = {}) {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${init.method ?? 'GET'} ${url}: ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

async function main() {
  // Start clean.
  await call(`${AUTH}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' });
  await call(`${FIRESTORE}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });

  // A fake Google account; the emulator accepts an unsigned token.
  const idToken = JSON.stringify({ sub: 'demo-user', email: 'demo@example.com', name: 'Demo User', email_verified: true });
  const user = await call(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=demo-key`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      postBody: `id_token=${encodeURIComponent(idToken)}&providerId=google.com`,
      requestUri: 'http://localhost',
      returnSecureToken: true,
    }),
  });

  const meals = [];
  for (let back = DAYS - 1; back >= 0; back--) {
    const day = new Date();
    day.setDate(day.getDate() - back);
    const date = day.toISOString().split('T')[0];
    for (const meal of ['Breakfast', 'Lunch', 'Dinner']) {
      if (back === 0 && meal === 'Dinner') continue; // today's dinner not logged yet
      const r = rand();
      if (r < 0.06) {
        meals.push({ date, meal, type: 'Skipped', dish: '', preparedBy: '', madeByType: 'person', orderType: 'dine-in' });
      } else if (r < 0.2 && meal !== 'Breakfast') {
        const o = pick(ORDERED);
        meals.push({ date, meal, type: 'Ordered', dish: o.dish, preparedBy: o.by, madeByType: 'restaurant', orderType: rand() < 0.7 ? 'delivery' : 'dine-in' });
      } else {
        meals.push({ date, meal, type: 'Home', dish: pick(HOME[meal]), preparedBy: pick(COOKS), madeByType: 'person', orderType: 'dine-in' });
      }
    }
  }

  for (const m of meals) {
    const fields = Object.fromEntries(
      Object.entries({ ...m, userId: user.localId }).map(([k, v]) => [k, { stringValue: v }]),
    );
    await call(`${FIRESTORE}/v1/projects/${PROJECT}/databases/(default)/documents/meals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' },
      body: JSON.stringify({ fields }),
    });
  }
  console.log(`Seeded ${meals.length} meals for demo@example.com (Demo User).`);
}

main().catch((err) => {
  console.error(err.message);
  console.error('Are the emulators running? Start them with `npm run emulators`.');
  process.exit(1);
});

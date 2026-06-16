// Сидинг пользователей через POST /api/v1/auth/register.
// Лимит бэка — 1000 запросов / 60с, поэтому держим ~15/с (900/мин) с запасом
// и корректно обрабатываем 429 (Retry-After).
//
// Запуск:  node scripts/seed-users.mjs [количество]
// Пример:  node scripts/seed-users.mjs 10000
// ENV:     VITE_API_URL (базовый URL, по умолчанию http://localhost:8080)
//          RATE (запросов в секунду, по умолчанию 15)

const API = (process.env.VITE_API_URL || 'http://localhost:8080').replace(
  /\/+$/,
  '',
);
const TOTAL = Number(process.argv[2] || 10000);
const PER_SEC = Number(process.env.RATE || 15);
const STAMP = Date.now().toString(36); // уникальность email между запусками

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

let ok = 0;
let fail = 0;

async function createOne(i) {
  const role = i % 25 === 0 ? 'admin' : i % 5 === 0 ? 'manager' : 'user';
  const body = {
    email: `seed_${STAMP}_${i}@example.com`,
    password: 'Password123',
    full_name: `Seed User ${i}`,
    role,
  };

  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const res = await fetch(`${API}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.status === 429) {
        const retryAfter = Number(res.headers.get('retry-after')) || 2;
        await sleep(retryAfter * 1000);
        continue;
      }
      if (res.ok) {
        ok++;
      } else {
        fail++;
      }
      return;
    } catch {
      await sleep(1000); // сеть моргнула — подождём и повторим
    }
  }
  fail++;
}

async function main() {
  console.log(
    `Сидинг ${TOTAL} пользователей → ${API} (~${PER_SEC}/с). Старт...`,
  );
  const startedAt = Date.now();

  for (let i = 0; i < TOTAL; i += PER_SEC) {
    const tickStart = Date.now();
    const batch = [];
    for (let j = i; j < Math.min(i + PER_SEC, TOTAL); j++) {
      batch.push(createOne(j));
    }
    await Promise.all(batch);

    const done = ok + fail;
    if (done % 300 < PER_SEC || done >= TOTAL) {
      const secs = ((Date.now() - startedAt) / 1000).toFixed(0);
      console.log(`${done}/${TOTAL}  ok=${ok} fail=${fail}  (${secs}с)`);
    }

    const elapsed = Date.now() - tickStart;
    if (elapsed < 1000) await sleep(1000 - elapsed);
  }

  console.log(`Готово. Создано ok=${ok}, ошибок fail=${fail}`);
}

main();

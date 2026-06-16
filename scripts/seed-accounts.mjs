// Сидинг счетов и транзакций через API.
//
// Для части пользователей создаём 0..20 счетов, в каждом — 0..100 транзакций
// (deposit «+» / withdraw «−»). Rate limit предполагается выключенным.
//
// Запуск:  node scripts/seed-accounts.mjs [сколько_пользователей]
// Пример:  node scripts/seed-accounts.mjs 150
// ENV:     VITE_API_URL (по умолчанию http://localhost:8080)
//          ACQUIRER (по умолчанию memory)
//          CONCURRENCY (параллельных счётных задач, по умолчанию 25)

const API =
  (process.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '') +
  '/api/v1';
const USER_LIMIT = Number(process.argv[2] || 150);
const ACQUIRER = process.env.ACQUIRER || 'memory';
const CONCURRENCY = Number(process.env.CONCURRENCY || 25);

const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Логичные категории транзакций (создаются один раз; дубль → 409, игнорируем).
const CATEGORY_NAMES = [
  'Еда',
  'Кафе и рестораны',
  'Транспорт',
  'Топливо',
  'Сервисы и подписки',
  'Развлечения',
  'Здоровье',
  'Спорт',
  'Дом',
  'Коммунальные',
  'Одежда',
  'Образование',
  'Путешествия',
  'Связь',
  'Подарки',
  'Зарплата',
  'Переводы',
  'Налоги',
];

let categoryIds = [];

function pickCategories() {
  if (categoryIds.length === 0) return [];
  const count = rnd(0, 3);
  return [...categoryIds].sort(() => Math.random() - 0.5).slice(0, count);
}

let keyCounter = 0;
function idemKey() {
  keyCounter += 1;
  return `seed-${Date.now().toString(36)}-${keyCounter}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

async function api(method, path, body, extraHeaders = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || json.status === false) {
    const error = new Error(json?.data?.message || `HTTP ${res.status}`);
    error.code = json?.data?.code;
    error.status = res.status;
    throw error;
  }
  return json.data;
}

async function fetchUserIds(limit) {
  const ids = [];
  let page = 1;
  while (ids.length < limit) {
    const data = await api('GET', `/users?page=${page}&per_page=200`);
    if (!data.length) break;
    for (const user of data) {
      ids.push(user.id);
      if (ids.length >= limit) break;
    }
    page += 1;
  }
  return ids;
}

const stats = { accounts: 0, deposits: 0, withdrawals: 0, errors: 0 };

async function seedAccount(userId, index) {
  const account = await api(
    'POST',
    '/accounts',
    { user_id: userId, name: `Счёт ${index + 1}` },
    { 'Idempotency-Key': idemKey() },
  );
  stats.accounts += 1;

  let balance = account.balance ?? 0;
  const txCount = rnd(0, 100);

  for (let t = 0; t < txCount; t += 1) {
    const withdraw = balance > 0 && Math.random() < 0.4;
    try {
      if (withdraw) {
        const amount = rnd(1, balance);
        const updated = await api(
          'POST',
          `/accounts/${account.id}/withdraw`,
          { amount, acquirer: ACQUIRER },
          { 'Idempotency-Key': idemKey() },
        );
        balance = updated.balance;
        stats.withdrawals += 1;
      } else {
        const amount = rnd(100, 100_000);
        const updated = await api(
          'POST',
          `/accounts/${account.id}/deposit`,
          { amount, acquirer: ACQUIRER, category_ids: pickCategories() },
          { 'Idempotency-Key': idemKey() },
        );
        balance = updated.balance;
        stats.deposits += 1;
      }
    } catch (error) {
      stats.errors += 1;
      // Если эквайрер выключен — это будет на каждой транзакции, нет смысла долбить.
      if (error.code === 'validation_error') throw error;
    }
  }
}

async function runPool(tasks, concurrency) {
  let index = 0;
  let done = 0;
  async function worker() {
    while (index < tasks.length) {
      const current = index;
      index += 1;
      await tasks[current]();
      done += 1;
      if (done % 50 === 0 || done === tasks.length) {
        console.log(
          `счетов ${done}/${tasks.length}  (+${stats.deposits} / -${stats.withdrawals}, ошибок ${stats.errors})`,
        );
      }
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(concurrency, tasks.length) }, worker),
  );
}

async function preflight(userId) {
  // Проверяем, что эквайрер включён: создаём счёт и пробуем депозит.
  const account = await api(
    'POST',
    '/accounts',
    { user_id: userId, name: 'Проверка' },
    { 'Idempotency-Key': idemKey() },
  );
  await api(
    'POST',
    `/accounts/${account.id}/deposit`,
    { amount: 1000, acquirer: ACQUIRER, category_ids: [] },
    { 'Idempotency-Key': idemKey() },
  );
}

async function ensureCategories() {
  for (const name of CATEGORY_NAMES) {
    try {
      await api('POST', '/categories', { name });
    } catch (error) {
      if (error.status !== 409) throw error; // 409 — уже существует
    }
  }
  const list = await api('GET', '/categories');
  categoryIds = list.map(category => category.id);
  console.log(`Категорий: ${categoryIds.length}`);
}

async function main() {
  console.log(`Сидинг счетов → ${API} (эквайрер: ${ACQUIRER})`);
  await ensureCategories();
  const userIds = await fetchUserIds(USER_LIMIT);
  console.log(`Пользователей получено: ${userIds.length}`);

  try {
    await preflight(userIds[0]);
    stats.accounts += 1;
    stats.deposits += 1;
  } catch (error) {
    if (error.code === 'validation_error') {
      console.error(
        `\n❌ Эквайрер '${ACQUIRER}' выключен на бэке (${error.message}).` +
          `\nВключи ACQUIRING_MEMORY_ENABLED=true (или передай ENV ACQUIRER=<включённый>).`,
      );
      process.exit(1);
    }
    throw error;
  }

  // Большинству пользователей — счета (≈85%), часть оставляем без счетов.
  const tasks = [];
  for (const userId of userIds) {
    if (Math.random() < 0.15) continue; // часть без счетов
    const accountCount = rnd(1, 20);
    for (let i = 0; i < accountCount; i += 1) {
      tasks.push(() => seedAccount(userId, i));
    }
  }

  console.log(`Счетов к созданию: ${tasks.length}. Старт...`);
  const startedAt = Date.now();
  await runPool(tasks, CONCURRENCY);

  const secs = ((Date.now() - startedAt) / 1000).toFixed(0);
  console.log(
    `\nГотово за ${secs}с. Счетов: ${stats.accounts}, депозитов: ${stats.deposits}, снятий: ${stats.withdrawals}, ошибок: ${stats.errors}`,
  );
}

main().catch(error => {
  console.error('Сбой сидинга:', error.message);
  process.exit(1);
});

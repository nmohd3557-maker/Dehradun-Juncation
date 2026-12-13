const assert = require('assert');

const ORIGIN = process.env.GATEWAY_ORIGIN || 'http://127.0.0.1:3000';

async function checkJson(url) {
  const res = await fetch(url);
  assert.strictEqual(res.status, 200, `Expected 200 from ${url}, got ${res.status}`);
  return res.json();
}

async function checkText(url, expectedSubstring = '') {
  const res = await fetch(url);
  assert.strictEqual(res.status, 200, `Expected 200 from ${url}, got ${res.status}`);
  const text = await res.text();
  assert(text.length > 50, `Expected non-empty response from ${url}`);
  if (expectedSubstring) {
    assert(text.includes(expectedSubstring), `Expected ${url} to include "${expectedSubstring}"`);
  }
}

async function run() {
  console.log(`\n🔎 Running Dehradun Junction Live Smoke Checks (${ORIGIN})...\n`);

  const health = await checkJson(`${ORIGIN}/api/health`);
  assert.strictEqual(health.status, 'ok');
  assert.strictEqual(health.maxRadiusKm, null);
  console.log(`  ✓ API Gateway /api/health OK (dbEngine=${health.dbEngine}, sms=${health.providers?.sms}, payment=${health.providers?.payment})`);

  const boot = await checkJson(`${ORIGIN}/api/bootstrap`);
  assert(Array.isArray(boot.hospitals) && boot.hospitals.length === 10);
  assert(Array.isArray(boot.colleges) && boot.colleges.length === 10);
  assert(Array.isArray(boot.places) && boot.places.length >= 20);
  assert(Array.isArray(boot.travelCatalog?.bus) && boot.travelCatalog.bus.length > 0);
  console.log('  ✓ API Gateway /api/bootstrap catalog OK');

  await checkJson(`${ORIGIN}/api/properties`);
  await checkJson(`${ORIGIN}/api/cityhub/catalog`);
  console.log('  ✓ Properties & CityHub catalog endpoints OK');

  await checkText(`${ORIGIN}/`, 'Dehradun');
  await checkText(`${ORIGIN}/styles/premium.css`);
  await checkText(`${ORIGIN}/src/app.js`);
  console.log('  ✓ Web UI (/), CSS & ESM modules returned 200 OK');
  console.log('\n✅ All live smoke checks passed!\n');
}

run().catch((err) => {
  console.error('\n❌ Live smoke check failed:', err.message);
  process.exit(1);
});

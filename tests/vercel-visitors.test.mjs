import test from 'node:test';
import assert from 'node:assert/strict';
import { getVercelVisitors } from '../src/lib/vercel-visitors.server.ts';

const config = { token: 'test-token', projectId: 'kame-house', teamSlug: 'test-team' };

test('reads the visitor metric, keeps credentials out of the URL, and scopes the project', async () => {
  const count = await getVercelVisitors(config, async (url, options) => {
    assert.equal(url.origin, 'https://api.vercel.com');
    assert.equal(url.pathname, '/v1/query/web-analytics/visits/count');
    assert.equal(url.searchParams.get('projectId'), 'kame-house');
    assert.equal(url.searchParams.get('slug'), 'test-team');
    assert.equal(url.searchParams.has('since'), false);
    assert.equal(url.toString().includes(config.token), false);
    assert.equal(options.headers.Authorization, 'Bearer test-token');
    assert.equal(options.next.revalidate, 300);
    return Response.json({ data: { visitors: 125, pageviews: 980 } });
  });
  assert.equal(count, 125);
});

test('accepts zero visitors and prefers a team ID over a slug', async () => {
  const count = await getVercelVisitors({ ...config, teamId: 'team_test' }, async url => {
    assert.equal(url.searchParams.get('teamId'), 'team_test');
    assert.equal(url.searchParams.has('slug'), false);
    return Response.json({ data: { visitors: 0 } });
  });
  assert.equal(count, 0);
});

test('missing credentials do not call the provider', async () => {
  await assert.rejects(getVercelVisitors({ ...config, token: '' }, async () => {
    assert.fail('must not call the provider without credentials');
  }));
});

test('provider errors and invalid counts cannot become a fabricated visitor total', async () => {
  await assert.rejects(getVercelVisitors(config, async () => new Response('private error', { status: 403 })), { message: 'Visitor analytics is unavailable' });
  for (const data of [null, {}, { pageviews: 300 }, { visitors: -1 }, { visitors: '125' }, { visitors: 1.5 }]) {
    await assert.rejects(getVercelVisitors(config, async () => Response.json({ data })), { message: 'Invalid visitor count' });
  }
});

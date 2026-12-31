'use strict';

const assert = require('assert');
const http = require('http');
const createClient = require('../index.js');

describe('moviedb (mocked)', function () {
  let server;
  let baseUrl;
  let lastRequest;

  before(function (done) {
    server = http.createServer((req, res) => {
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', () => {
        lastRequest = { method: req.method, url: req.url, headers: req.headers, body };
        res.writeHead(200, { 'content-type': 'application/json' });
        if (req.url.startsWith('/3/search/movie')) {
          res.end(JSON.stringify({ results: [{ title: 'Zoolander' }] }));
        } else if (req.url.startsWith('/3/authentication/token/new')) {
          res.end(JSON.stringify({ success: true, request_token: 'token-123' }));
        } else if (req.url.startsWith('/3/authentication/session/new')) {
          res.end(JSON.stringify({ success: true, session_id: 'session-123' }));
        } else {
          res.end(JSON.stringify({ id: 666, title: 'Mock movie' }));
        }
      });
    });
    server.listen(0, '127.0.0.1', () => {
      baseUrl = 'http://127.0.0.1:' + server.address().port + '/3/';
      done();
    });
  });

  after(function (done) {
    server.close(done);
  });

  it('throws without an api key', function () {
    assert.throws(() => createClient(), /Bad api key/);
  });

  it('searches movies with the api key in the query', async function () {
    const api = createClient('test-key', baseUrl);
    const res = await api.searchMovie({ query: 'Zoolander' });
    assert.deepStrictEqual(res.body.results, [{ title: 'Zoolander' }]);
    const url = new URL(lastRequest.url, 'http://localhost');
    assert.strictEqual(url.pathname, '/3/search/movie');
    assert.strictEqual(url.searchParams.get('api_key'), 'test-key');
    assert.strictEqual(url.searchParams.get('query'), 'Zoolander');
    assert.strictEqual(url.searchParams.get('session_id'), null);
  });

  it('puts the id in the path, not the query', async function () {
    const api = createClient('test-key', baseUrl);
    const res = await api.movieInfo({ id: 666 });
    assert.strictEqual(res.body.title, 'Mock movie');
    const url = new URL(lastRequest.url, 'http://localhost');
    assert.strictEqual(url.pathname, '/3/movie/666');
    assert.strictEqual(url.searchParams.get('id'), null);
  });

  it('supports callbacks alongside promises', function (done) {
    const api = createClient('test-key', baseUrl);
    api.movieInfo({ id: 666 }, (err, res) => {
      try {
        assert.ifError(err);
        assert.strictEqual(res.body.id, 666);
        done();
      } catch (e) {
        done(e);
      }
    });
  });

  it('keeps api keys separate between clients', async function () {
    const a = createClient('key-a', baseUrl);
    const b = createClient('key-b', baseUrl);
    await a.movieInfo({ id: 1 });
    assert.match(lastRequest.url, /api_key=key-a/);
    await b.movieInfo({ id: 1 });
    assert.match(lastRequest.url, /api_key=key-b/);
  });

  it('runs the request token and session flow', async function () {
    const api = createClient('test-key', baseUrl);
    await new Promise((resolve, reject) => api.requestToken((err) => (err ? reject(err) : resolve())));
    let url = new URL(lastRequest.url, 'http://localhost');
    assert.strictEqual(url.pathname, '/3/authentication/token/new');
    assert.strictEqual(url.searchParams.get('api_key'), 'test-key');
    await new Promise((resolve, reject) => api.session((err) => (err ? reject(err) : resolve())));
    url = new URL(lastRequest.url, 'http://localhost');
    assert.strictEqual(url.pathname, '/3/authentication/session/new');
    assert.strictEqual(url.searchParams.get('api_key'), 'test-key');
    assert.strictEqual(url.searchParams.get('request_token'), 'token-123');
    await api.movieInfo({ id: 1 });
    assert.match(lastRequest.url, /session_id=session-123/);
  });

  it('errors when session is called before requestToken', async function () {
    const api = createClient('test-key', baseUrl);
    const err = await new Promise((resolve) => api.session((e) => resolve(e)));
    assert.match(err.message, /Call requestToken before session/);
  });
});

describe('moviedb (live)', function () {
  const apiKey = process.env.MOVIEDB_API_KEY;
  it('searches for Zoolander against the real API', async function () {
    this.timeout(10000);
    if (!apiKey) this.skip();
    const api = createClient(apiKey);
    const res = await api.searchMovie({ query: 'Zoolander' });
    assert.ok(Array.isArray(res.body.results));
  });
});

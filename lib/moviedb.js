'use strict';

const debug = require('debug')('themoviedb-api-client');
const perf = require('execution-time')(debug);
const request = require('superagent');
const endpoints = require('./endpoints.json');

module.exports = function (apiKey, baseUrl) {
  if (!apiKey) throw new Error('Bad api key');
  return new MovieDB(apiKey, baseUrl);
};

function MovieDB(apiKey, baseUrl) {
  this.apiKey = apiKey;
  this.baseUrl = baseUrl || endpoints.base_url;
  this.sessionId = undefined;
  this.requestTokenValue = undefined;
  return this;
}

MovieDB.prototype.requestToken = function (fn) {
  const self = this;
  request
    .get(this.baseUrl + endpoints.authentication.requestToken)
    .query({ api_key: this.apiKey })
    .set('Accept', 'application/json')
    .end(function (err, res) {
      if (err) {
        fn(err);
      } else {
        self.requestTokenValue = res.body;
        fn(null, res.body);
      }
    });
  return this;
};

MovieDB.prototype.session = function (fn) {
  const self = this;
  if (!this.requestTokenValue || !this.requestTokenValue.request_token) {
    fn(new Error('Call requestToken before session'));
    return this;
  }
  request
    .get(this.baseUrl + endpoints.authentication.session)
    .query({ api_key: this.apiKey, request_token: this.requestTokenValue.request_token })
    .set('Accept', 'application/json')
    .end(function (err, res) {
      if (err) {
        fn(err);
      } else if (res.body.success) {
        self.sessionId = res.body.session_id;
        fn(null, res.body);
      } else {
        fn(res.body);
      }
    });
  return this;
};

MovieDB.prototype.execMethod = function (type, params, endpoint) {
  const self = this;
  params = Object.assign({}, params);
  endpoint = endpoint
    .replace(':id', params.id)
    .replace(':season_number', params.season_number)
    .replace(':episode_number', params.episode_number);
  delete params.id;
  delete params.season_number;
  delete params.episode_number;
  type = type.toUpperCase();

  perf.start(endpoint);
  const query = { api_key: this.apiKey };
  if (this.sessionId) query.session_id = this.sessionId;
  const req = request(type, this.baseUrl + endpoint)
    .query(query)
    .set('Accept', 'application/json');

  if (params.ifNoneMatch) {
    req.set('If-None-Match', params.ifNoneMatch);
    delete params.ifNoneMatch;
  } else if (params.ifModifiedSince) {
    let t = params.ifModifiedSince;
    if (t.toUTCString) t = t.toUTCString();
    req.set('If-Modified-Since', t);
    delete params.ifModifiedSince;
  }

  if (type === 'GET') {
    req.query(params);
  } else {
    req.send(params);
  }

  return req.then(function (res) {
    perf.stop(endpoint);
    return res;
  }, function (err) {
    perf.stop(endpoint);
    throw err;
  });
};

Object.keys(endpoints.methods).forEach(function (method) {
  const met = endpoints.methods[method];
  Object.keys(met).forEach(function (m) {
    MovieDB.prototype[method + m] = function (params, fn) {
      if (typeof params === 'function') {
        fn = params;
        params = {};
      }
      const promise = this.execMethod(met[m].method, params || {}, met[m].resource);
      if (typeof fn === 'function') {
        promise.then(function (res) { fn(null, res); }, fn);
      }
      return promise;
    };
  });
});

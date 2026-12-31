MovieDB
=======
[![NPM version](https://badge.fury.io/js/themoviedb-api-client.svg)](http://badge.fury.io/js/themoviedb-api-client)

node.js library that makes the interaction with themoviedb.org V3 API easy.

## Installation
```bash
npm install themoviedb-api-client --save
```
## Usage

Require MovieDB and provide your themoviedb.org API KEY
```js
const tmdb = require('themoviedb-api-client')('your api key');
```
Use the api methods as you want, for example:
```js
tmdb.searchMovie({ query: 'Alien' }).then((res) => {
  console.log(res.body);
})
.catch(function(error) {
  console.log(error)
});
```
or
```js
tmdb.movieInfo({ id: 666}).then((res) => {
  console.log(res.body);
})
.catch(function(error) {
  console.log(error)
});
```

## Available methods

All themoviedb.org API v3 methods included.

Keep your API key out of source control. Read it from an environment
variable, for example `process.env.MOVIEDB_API_KEY`, as `example.js` does.

Node 22 or newer is required.

## Tests

`npm test` runs mocked tests against a local server and needs no API key.
A live test runs only when `MOVIEDB_API_KEY` is set in the environment.

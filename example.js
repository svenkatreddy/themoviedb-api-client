'use strict';

// Set MOVIEDB_API_KEY in your environment before running this example.
// Never commit a real API key.
const apiKey = process.env.MOVIEDB_API_KEY;
if (!apiKey) {
  console.error('Set MOVIEDB_API_KEY to your themoviedb.org API key first.');
  process.exit(1);
}

const tmdb = require('./lib/moviedb')(apiKey);

tmdb.movieInfo({ id: 11 })
  .then(function (res) {
    console.log(JSON.stringify(res.body));
  })
  .catch(function (error) {
    console.log(error);
  });

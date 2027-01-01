MovieDB
=======
[![NPM version](https://badge.fury.io/js/themoviedb-api-client.svg)](http://badge.fury.io/js/themoviedb-api-client)

node.js library that makes the interaction with themoviedb.org V3 API easy.

## Installation
```bash
npm install themoviedb-api-client --save
```

## Usage

Require MovieDB and provide your themoviedb.org API KEY. The library returns
promises, so you can use `.then()`/`.catch()` or `async`/`await`.

```js
const tmdb = require('themoviedb-api-client')('your api key');

// Using promises
tmdb.searchMovie({ query: 'Alien' })
  .then((res) => {
    console.log(res.body);
  })
  .catch(function (error) {
    console.log(error);
  });

// Using async/await
async function main() {
  const res = await tmdb.movieInfo({ id: 666 });
  console.log(res.body);
}
main();
```

Keep your API key out of source control. Read it from an environment
variable, for example `process.env.MOVIEDB_API_KEY`, as `example.js` does.

Node 22 or newer is required.

Every method returns the raw [superagent](https://github.com/visionmedia/superagent)
response object. The decoded JSON body is available as `res.body`.

### Session-based (authenticated) methods

A few methods require an authenticated session. Obtain a session first:

```js
const tmdb = require('themoviedb-api-client')('your api key');

tmdb.requestToken((err, body) => {
  // Redirect the user to authenticate the request token, then:
  tmdb.session((err, body) => {
    // Now authenticated methods such as account* and *RatingUpdate work.
    tmdb.accountInfo((err, res) => {
      console.log(res.body);
    });
  });
});
```

`requestToken` and `session` use callbacks; all other methods return promises
(and also accept an optional trailing callback).

## Available methods

Every endpoint of the themoviedb.org API v3 is exposed as a method on the
`tmdb` instance. The method name is the group name followed by the endpoint
name (for example `search` + `Movie` → `searchMovie`).

The parameters listed below are the path parameters the method extracts from
your argument object. All other query parameters are forwarded verbatim to the
API, so you can pass any option the API accepts (for example
`searchMovie({ query: 'Alien', year: 1979 })`).

### search

| Method | Params |
| --- | --- |
| `searchMovie({ query })` | — |
| `searchTv({ query })` | — |
| `searchMulti({ query })` | — |
| `searchCollection({ query })` | — |
| `searchPerson({ query })` | — |
| `searchList({ query })` | — |
| `searchCompany({ query })` | — |
| `searchKeyword({ query })` | — |

### movie

| Method | Params |
| --- | --- |
| `movieInfo({ id })` | `id` |
| `movieAlternativeTitles({ id })` | `id` |
| `movieCredits({ id })` | `id` |
| `movieImages({ id })` | `id` |
| `movieVideos({ id })` | `id` |
| `movieKeywords({ id })` | `id` |
| `movieReleases({ id })` | `id` |
| `movieReleaseDates({ id })` | `id` |
| `movieTrailers({ id })` | `id` |
| `movieTranslations({ id })` | `id` |
| `movieSimilar({ id })` | `id` |
| `movieReviews({ id })` | `id` |
| `movieLists({ id })` | `id` |
| `movieChanges({ id })` | `id` |
| `movieRatingUpdate({ id, ...body })` | `id` |

### tv

| Method | Params |
| --- | --- |
| `tvInfo({ id })` | `id` |
| `tvCredits({ id })` | `id` |
| `tvExternalIds({ id })` | `id` |
| `tvImages({ id })` | `id` |
| `tvVideos({ id })` | `id` |
| `tvSimilar({ id })` | `id` |
| `tvTranslations({ id })` | `id` |
| `tvSeasonInfo({ id, season_number })` | `id`, `season_number` |
| `tvSeasonCredits({ id, season_number })` | `id`, `season_number` |
| `tvSeasonVideos({ id, season_number })` | `id`, `season_number` |
| `tvSeasonExternalIds({ id, season_number })` | `id`, `season_number` |
| `tvSeasonImages({ id, season_number })` | `id`, `season_number` |
| `tvEpisodeInfo({ id, season_number, episode_number })` | `id`, `season_number`, `episode_number` |
| `tvEpisodeCredits({ id, season_number, episode_number })` | `id`, `season_number`, `episode_number` |
| `tvEpisodeExternalIds({ id, season_number, episode_number })` | `id`, `season_number`, `episode_number` |
| `tvEpisodeImages({ id, season_number, episode_number })` | `id`, `season_number`, `episode_number` |
| `tvOnTheAir()` | — |
| `tvAiringToday()` | — |
| `tvRecommend({ id })` | `id` |
| `tvChanges({ id })` | `id` |

### person

| Method | Params |
| --- | --- |
| `personInfo({ id })` | `id` |
| `personMovieCredits({ id })` | `id` |
| `personTvCredits({ id })` | `id` |
| `personCombinedCredits({ id })` | `id` |
| `personImages({ id })` | `id` |
| `personTaggedImages({ id })` | `id` |
| `personChanges({ id })` | `id` |
| `personLatest()` | — |
| `personPopular()` | — |
| `personExternalIds({ id })` | `id` |

### collection

| Method | Params |
| --- | --- |
| `collectionInfo({ id })` | `id` |
| `collectionImages({ id })` | `id` |

### genre

| Method | Params |
| --- | --- |
| `genreMovieList()` | — |
| `genreTvList()` | — |
| `genreMovies({ id })` | `id` |

### keyword

| Method | Params |
| --- | --- |
| `keywordInfo({ id })` | `id` |
| `keywordMovies({ id })` | `id` |

### company

| Method | Params |
| --- | --- |
| `companyInfo({ id })` | `id` |
| `companyMovies({ id })` | `id` |

### account (authenticated)

| Method | Params |
| --- | --- |
| `accountInfo()` | — |
| `accountLists({ id })` | `id` |
| `accountFavoriteMovies({ id })` | `id` |
| `accountFavoriteUpdate({ id, ...body })` | `id` |
| `accountRatedMovies({ id })` | `id` |
| `accountMovieWatchlist({ id })` | `id` |
| `accountTvWatchlist({ id })` | `id` |
| `accountWatchlistUpdate({ id, ...body })` | `id` |

### discover

| Method | Params |
| --- | --- |
| `discoverMovie({ ...query })` | — |
| `discoverTv({ ...query })` | — |

### misc

| Method | Params |
| --- | --- |
| `miscLatestMovies()` | — |
| `miscUpcomingMovies()` | — |
| `miscNowPlayingMovies()` | — |
| `miscPopularMovies()` | — |
| `miscTopRatedMovies()` | — |
| `miscChangedMovies()` | — |
| `miscChangedTvs()` | — |
| `miscChangedPeople()` | — |
| `miscTopRatedTvs()` | — |
| `miscPopularTvs()` | — |

### other

| Method | Params |
| --- | --- |
| `configuration()` | — |
| `find({ id })` | `id` |
| `creditInfo({ id })` | `id` |
| `listInfo({ id })` | `id` |

## Tests

`npm test` runs mocked tests against a local server and needs no API key.
A live test runs only when `MOVIEDB_API_KEY` is set in the environment.

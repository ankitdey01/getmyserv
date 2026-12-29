# GetMyServ

A searchable directory of ten fictional home-service providers in five Indian cities. React renders the cards and filters the data returned by a Node.js and Express API. The portraits and neighborhood illustration are AI-generated. Prices are sample fees in INR per visit.

![Service Providers page](docs/directory.png)

## Run locally

Use Node.js 24.12+ and npm.

```sh
npm ci
npm start
```

Open [the directory](http://localhost:3000). The start command builds the React app with Vite and serves it alongside the API on port 3000. Run `npm test` for the API, SQL and saved-list regression checks.

## API

[GET /api/providers](http://localhost:3000/api/providers) returns a JSON array with ten entries from [providers.json](providers.json). No authentication, parameters or database setup are required. Search matches a name, service category or city, ignoring letter case and surrounding spaces.

Import the [Postman collection](docs/GetMyServ.postman_collection.json) and send **List service providers** with the server running. The tests check HTTP status, record count and required fields.

[Postman response](docs/postman-response.jpg) · [Postman test results](docs/postman-tests.jpg)

## SQL and testing

[The city-count query](providers-by-city.sql) expects one row per provider in a table named `providers` with a `city` column. The test loads the API cities into an in-memory SQLite table and runs the query. Bengaluru, Delhi, Hyderabad, Mumbai and Pune each have two providers.

[Five manual test cases and one bug report](docs/testing.md)

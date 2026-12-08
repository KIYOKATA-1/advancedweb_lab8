# Publication Explorer

Laboratory Work №8 explores REST APIs and backend integration.

The frontend stack uses HTML5, vanilla CSS3, and vanilla JavaScript (ES6+) with the Fetch API. The backend stack uses Node.js, Express.js, and the MongoDB Native Node.js Driver. The project uses dotenv for environment configuration and npm for package management.

## Run the backend

Use Node.js 20.19 or newer. On a fresh checkout, run these commands from the project root. The copy command preserves an existing `.env`.

```sh
npm ci
cp -n .env.example .env
```

The server requires `PORT`, `MONGODB_URI`, and `DB_NAME`. The local defaults are port `3000`, MongoDB at `mongodb://127.0.0.1:27017`, and database `publication_explorer`. `NODE_ENV=development` selects development mode. For another deployment, set its URI and database name in the local `.env`. Variables already set in the shell take precedence. [.env.example](.env.example)

Start MongoDB before starting Express. On macOS, if MongoDB Community is installed through Homebrew, run `brew services run mongodb-community`. Use the installed formula name if it includes a version. For a new installation, follow the [MongoDB Community installation guide](https://www.mongodb.com/docs/manual/administration/install-community-macos/?macos-method=brew).

You can verify the default database address with the MongoDB shell.

```sh
mongosh 'mongodb://127.0.0.1:27017/publication_explorer' --quiet --eval 'db.runCommand({ ping: 1 })'
```

Once MongoDB answers the ping, start the development server. Use `npm start` for a single run without file watching.

```sh
npm run dev
```

## Test the health check

After the server prints its listening port, run these commands in another terminal.

```sh
curl -i http://localhost:3000/
curl -i http://localhost:3000/api/health
```

The root URL serves the HTML entry point. A successful health check returns HTTP 200 with this body.

```json
{"status":"ok","server":"running","database":"connected"}
```

If MongoDB becomes unreachable while Express is running, the health check returns HTTP 503 with `{"status":"error","message":"Database unavailable."}`. Unknown API paths return HTTP 404. If startup reports `ECONNREFUSED`, check that MongoDB is listening at the configured address, then restart `npm run dev`.

## Database connection lifecycle

`connectDB()` opens one native `MongoClient` and shares the pending connection attempt across callers. It selects `DB_NAME` and runs `ping` before Express begins listening. A failed connection attempt closes the client. After startup, `getDB()` returns the initialized database handle. Each health request runs a fresh ping through the same connection pool with a five-second timeout.

On `SIGINT` (Ctrl-C) or `SIGTERM`, the HTTP server stops accepting requests and lets active responses finish. Then `disconnectDB()` closes the MongoDB client.

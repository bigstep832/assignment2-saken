# Assignment 2 - Events REST API with Express

- **Student** Zhadiger Saken
- **Group** 2538
- **Student ID last digit** 5
- **Variant** 5 - Events

## Install and run

Use Node.js 22 LTS or newer and npm.

```bash
npm install
npm start
```

Open http://localhost:3000/. Set the `PORT` environment variable to change the port. Use `npm run dev` for automatic restarts on source changes.

## Endpoints

| Method | Path | Success | Description |
| --- | --- | --- | --- |
| GET | `/` | 200 | API and student information |
| GET | `/api/events` | 200 | List events. Use `?city=astana` for a case-insensitive exact match |
| GET | `/api/events/:id` | 200 | Read an event |
| POST | `/api/events` | 201 | Create an event and return its URL in `Location` |
| PUT | `/api/events/:id` | 200 | Replace all writable fields |
| PATCH | `/api/events/:id` | 200 | Update only the supplied writable fields |
| DELETE | `/api/events/:id` | 204 | Delete an event and return an empty body |

Send writes with `Content-Type: application/json`. The required fields are non-empty strings `title` and `city` and a valid `date` in `YYYY-MM-DD` format. Optional `capacity` must be a positive integer. The server manages `id`, `createdAt` and `updatedAt` and ignores unknown input fields. PUT removes an existing capacity when it is omitted.

Single-record responses use `{ "data": { ... } }`, lists use `{ "count": n, "data": [...] }`, and errors use `{ "error": { "status": n, "message": "..." } }`. Invalid bodies return 400, missing records and paths return 404, and unsupported methods on existing paths return 405 with `Allow`. Validation runs before looking up the record and includes all field errors in `error.details`. Every response receives an `X-Request-Id`, and a 500 error also includes the ID in the body.

## Architecture

The app assigns a request ID, starts the logger and parses the JSON body before dispatching the request to the router. The router selects the controller and applies the reusable validation middleware to POST, PUT and PATCH using rules from the event model. The controller reads the path or query parameters, awaits the model's work on `data/events.json` and sends the HTTP response. Express forwards rejected promises from async controllers to the error middleware, which reports a generic 500 for unexpected failures and logs the full error with its request ID.

## What Express replaced

| Assignment 1 | Assignment 2 |
| --- | --- |
| Created the HTTP server with `http.createServer()` | Uses `app.listen()` to start the configured Express app |
| Matched methods and paths with conditionals and a regular expression in `router.js` | Uses `express.Router()`, `router.route()` and `req.params.id` |
| Parsed the URL and read `URLSearchParams` in the handler | Reads the filter from `req.query.city` |
| Collected the body stream and called `JSON.parse()` | Uses `express.json()` and reads `req.body` |
| Used `writeHead()`, `JSON.stringify()` and `end()` in a response helper | Uses `res.status()`, `res.set()` and `res.json()` |
| Wrapped the manual dispatcher in `try/catch` | Express 5 forwards rejected controller promises to the error handler |

## Postman collection

Import `postman/assignment2.postman_collection.json` and run it in order with the server running. The collection checks every endpoint, the city filter and the five required error cases. The POST request stores the new ID in `eventId`, and the DELETE request removes the test event. Change `baseUrl` if the server uses another port.

## AI usage statement

OpenAI Codex was used to migrate the Assignment 1 API to Express, prepare the README and Postman collection, and verify the implementation locally.

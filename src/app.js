const express = require('express');
const eventsRouter = require('./routes/events.routes');
const { getInfo } = require('./controllers/events.controller');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const methodNotAllowed = require('./middleware/methodNotAllowed');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const rootMethods = methodNotAllowed('GET');

app.set('case sensitive routing', true);
app.use(requestId);
app.use(logger);
app.use(express.json({ strict: false }));

app.route('/').head(rootMethods).get(getInfo).all(rootMethods);
app.use('/api/events', eventsRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;

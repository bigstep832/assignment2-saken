const events = require('../models/events.model');

function getInfo(req, res) {
    res.status(200).json({
        data: {
            fullName: 'Zhadiger Saken',
            group: '2538',
            variant: 5,
            resource: 'Events',
            endpoints: [
                'GET /',
                'GET /api/events',
                'GET /api/events?city=Astana',
                'GET /api/events/:id',
                'POST /api/events',
                'PUT /api/events/:id',
                'PATCH /api/events/:id',
                'DELETE /api/events/:id'
            ]
        }
    });
}

function eventNotFound(res) {
    return res.status(404).json({ error: { status: 404, message: 'Event not found' } });
}

async function list(req, res) {
    const { city } = req.query;
    const data = await events.list(Array.isArray(city) ? city[0] : city);
    res.status(200).json({ count: data.length, data });
}

async function get(req, res) {
    const data = await events.find(req.params.id);
    if (!data) return eventNotFound(res);
    res.status(200).json({ data });
}

async function create(req, res) {
    const data = await events.create(res.locals.validatedBody);
    res.set('Location', req.baseUrl + '/' + data.id).status(201).json({ data });
}

async function replace(req, res) {
    const data = await events.update(req.params.id, res.locals.validatedBody, false);
    if (!data) return eventNotFound(res);
    res.status(200).json({ data });
}

async function update(req, res) {
    const data = await events.update(req.params.id, res.locals.validatedBody, true);
    if (!data) return eventNotFound(res);
    res.status(200).json({ data });
}

async function remove(req, res) {
    const deleted = await events.remove(req.params.id);
    if (!deleted) return eventNotFound(res);
    res.status(204).end();
}

module.exports = { getInfo, list, get, create, replace, update, remove };

const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const filePath = path.join(__dirname, '..', '..', 'data', 'events.json');
let queue = Promise.resolve();

async function readAll() {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
}

async function writeAll(records) {
    const temporaryPath = filePath + '.tmp';
    await fs.writeFile(temporaryPath, JSON.stringify(records, null, 2) + '\n', 'utf8');
    await fs.rename(temporaryPath, filePath);
}

// Serialize read-modify-write operations. A failed write leaves the queue usable.
async function changeRecords(action) {
    const result = queue.then(async () => action(await readAll()));
    queue = result.catch(() => {});
    return await result;
}

async function list(city) {
    const records = await readAll();
    if (city === undefined) return records;
    const normalizedCity = city.toLowerCase();
    return records.filter(event => event.city.toLowerCase() === normalizedCity);
}

async function find(id) {
    const records = await readAll();
    return records.find(event => event.id === id);
}

async function create(data) {
    return await changeRecords(async records => {
        const now = new Date().toISOString();
        const event = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
        records.push(event);
        await writeAll(records);
        return event;
    });
}

async function update(id, data, partial) {
    return await changeRecords(async records => {
        const index = records.findIndex(event => event.id === id);
        if (index === -1) return undefined;

        const previous = records[index];
        const event = {
            ...(partial ? previous : {}),
            ...data,
            id: previous.id,
            createdAt: previous.createdAt,
            updatedAt: new Date().toISOString()
        };
        records[index] = event;
        await writeAll(records);
        return event;
    });
}

async function remove(id) {
    return await changeRecords(async records => {
        const index = records.findIndex(event => event.id === id);
        if (index === -1) return false;
        records.splice(index, 1);
        await writeAll(records);
        return true;
    });
}

const fields = ['title', 'city', 'date', 'capacity'];
const required = ['title', 'city', 'date'];

function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + 'T00:00:00.000Z');
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validate(body, partial = false) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return { errors: ['Request body must be a JSON object'], data: {} };
    }
    const errors = [];
    const data = {};

    for (const field of fields) {
        if (!Object.hasOwn(body, field)) {
            if (!partial && required.includes(field)) errors.push(field + ' is required');
            continue;
        }

        const value = body[field];

        if ((field === 'title' || field === 'city') &&
            (typeof value !== 'string' || value.trim() === '')) {
            errors.push(field + ' must be a non-empty string');
        } else if (field === 'date' && !isValidDate(value)) {
            errors.push('date must be a valid date in YYYY-MM-DD format');
        } else if (field === 'capacity' && (!Number.isInteger(value) || value <= 0)) {
            errors.push('capacity must be a positive integer');
        } else {
            data[field] = value;
        }
    }

    return { errors, data };
}

module.exports = { list, find, create, update, remove, validate };

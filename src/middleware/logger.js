const { performance } = require('node:perf_hooks');

module.exports = function logger(req, res, next) {
    const timestamp = new Date().toISOString();
    const start = performance.now();

    res.once('finish', () => {
        const duration = Math.round(performance.now() - start);
        console.log(
            `[${timestamp}] ${req.id.slice(0, 8)} ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`
        );
    });

    next();
};

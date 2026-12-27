const app = require('./app');

const port = process.env.PORT || 3000;

const server = app.listen(port, () => {
    const address = server.address();
    console.log('Server running on http://localhost:' + address.port);
});

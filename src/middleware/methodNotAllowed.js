module.exports = function methodNotAllowed(allow) {
    return function rejectMethod(req, res) {
        res.set('Allow', allow).status(405).json({
            error: { status: 405, message: 'Method not allowed' }
        });
    };
};

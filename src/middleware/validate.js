module.exports = function validate(check, partial = false) {
    return function validateBody(req, res, next) {
        const { errors, data } = check(req.body, partial);
        if (errors.length > 0) {
            return res.status(400).json({
                error: { status: 400, message: 'Validation failed', details: errors }
            });
        }

        res.locals.validatedBody = data;
        next();
    };
};

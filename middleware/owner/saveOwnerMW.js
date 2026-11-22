/**
 * Using POST params update or save an owner to the database.
 * If res.locals.owner is there, it's an update otherwise this middleware
 * creates an entity.
 * Redirects to the owner page after success.
 */

const requireOption = require('../requireOption');

module.exports = function (objectRepository) {
    const OwnerModel = requireOption(objectRepository, 'OwnerModel');

    return function (req, res, next) {
        if (
            !req.body ||
            typeof req.body.name === 'undefined' ||
            typeof req.body.address === 'undefined' ||
            typeof req.body.contact === 'undefined'
        ) {
            return next();
        }

        if (typeof res.locals.owner === 'undefined') {
            res.locals.owner = new OwnerModel();
        }

        res.locals.owner.name = req.body.name;
        res.locals.owner.address = req.body.address;
        res.locals.owner.contact = req.body.contact;

        return res.locals.owner
            .save()
            .then(() => res.redirect('/owners/' + res.locals.owner._id))
            .catch(next);
    };
};

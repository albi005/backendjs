/**
 * Using POST params update or save an animal to the database.
 * If res.locals.animal is there, it's an update otherwise this middleware
 * creates an entity owned by ownerId (from body or res.locals.owner).
 * Redirects to the animal page after success.
 */

const requireOption = require('../requireOption');

module.exports = function (objectRepository) {
    const AnimalModel = requireOption(objectRepository, 'AnimalModel');

    return function (req, res, next) {
        res.locals.selectedOwnerId = (req.query && req.query.ownerId) || '';

        if (
            !req.body ||
            typeof req.body.name === 'undefined' ||
            typeof req.body.species === 'undefined'
        ) {
            return next();
        }

        if (typeof res.locals.animal === 'undefined') {
            const ownerId = req.body.ownerId || (res.locals.owner && res.locals.owner._id);
            if (!ownerId) {
                return next();
            }

            res.locals.animal = new AnimalModel();
            res.locals.animal._ownerId = ownerId;
        }

        res.locals.animal.name = req.body.name;
        res.locals.animal.species = req.body.species;

        return res.locals.animal
            .save()
            .then(() => res.redirect('/animals/' + res.locals.animal._id))
            .catch(next);
    };
};

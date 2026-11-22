/**
 * Using POST params update or save a treatment belonging to res.locals.animal
 * to the database. If res.locals.treatment is there, it's an update otherwise
 * this middleware creates an entity.
 * Redirects to the animal page after success.
 */

const requireOption = require('../requireOption');
const { now } = require('../../util');

module.exports = function (objectRepository) {
    const TreatmentModel = requireOption(objectRepository, 'TreatmentModel');

    return function (req, res, next) {
        if (req.method !== 'POST' || typeof res.locals.animal === 'undefined') {
            return next();
        }

        if (typeof res.locals.treatment === 'undefined') {
            res.locals.treatment = new TreatmentModel();
            res.locals.treatment._animalId = res.locals.animal._id;
            res.locals.treatment.date = now();
            res.locals.treatment.vaccinated = Boolean(req.body && req.body.vaccinated);
            res.locals.treatment.description = (req.body && req.body.description) || '';
        } else {
            if (!req.body || typeof req.body.description === 'undefined') {
                return next();
            }

            res.locals.treatment.vaccinated = Boolean(req.body.vaccinated);
            res.locals.treatment.description = req.body.description;
        }

        return res.locals.treatment
            .save()
            .then(() => res.redirect('/animals/' + res.locals.animal._id))
            .catch(next);
    };
};

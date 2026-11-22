/**
 * Remove res.locals.treatment from the database.
 * Redirects to the animal page after delete.
 */

const requireOption = require('../requireOption');

module.exports = function (objectRepository) {
    const TreatmentModel = requireOption(objectRepository, 'TreatmentModel');

    return function (req, res, next) {
        if (
            typeof res.locals.treatment === 'undefined' ||
            typeof res.locals.animal === 'undefined'
        ) {
            return next();
        }

        return TreatmentModel.deleteOne({ _id: res.locals.treatment._id })
            .then(() => res.redirect('/animals/' + res.locals.animal._id))
            .catch(next);
    };
};

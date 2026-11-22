/**
 * Remove an animal (and all of its treatments) from the database.
 * The entity used here is: res.locals.animal.
 * Redirects to the owner page after delete.
 */

const requireOption = require('../requireOption');

module.exports = function (objectRepository) {
    const AnimalModel = requireOption(objectRepository, 'AnimalModel');
    const TreatmentModel = requireOption(objectRepository, 'TreatmentModel');

    return function (req, res, next) {
        if (typeof res.locals.animal === 'undefined') {
            return next();
        }

        const animalId = res.locals.animal._id;
        const ownerId = res.locals.animal._ownerId;

        return TreatmentModel.deleteMany({ _animalId: animalId })
            .then(() => AnimalModel.deleteOne({ _id: animalId }))
            .then(() => res.redirect('/owners/' + ownerId))
            .catch(next);
    };
};

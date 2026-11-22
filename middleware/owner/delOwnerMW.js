/**
 * Remove an owner (and all of its animals and their treatments) from the
 * database. The entity used here is: res.locals.owner.
 * Redirects to / after delete.
 */

const requireOption = require('../requireOption');

module.exports = function (objectRepository) {
    const OwnerModel = requireOption(objectRepository, 'OwnerModel');
    const AnimalModel = requireOption(objectRepository, 'AnimalModel');
    const TreatmentModel = requireOption(objectRepository, 'TreatmentModel');

    return function (req, res, next) {
        if (typeof res.locals.owner === 'undefined') {
            return next();
        }

        const ownerId = res.locals.owner._id;

        return AnimalModel.find({ _ownerId: ownerId })
            .then((animals) => {
                const animalIds = animals.map((animal) => animal._id);
                if (animalIds.length === 0) {
                    return null;
                }
                return TreatmentModel.deleteMany({ _animalId: { $in: animalIds } });
            })
            .then(() => AnimalModel.deleteMany({ _ownerId: ownerId }))
            .then(() => OwnerModel.deleteOne({ _id: ownerId }))
            .then(() => res.redirect('/'))
            .catch(next);
    };
};

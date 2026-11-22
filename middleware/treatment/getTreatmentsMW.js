/**
 * Load the treatments that belong to res.locals.animal from the database.
 * The result is saved to res.locals.treatments.
 */

const requireOption = require('../requireOption');
const { daysSince } = require('../../util');

const toPlain = (doc) => (typeof doc.toObject === 'function' ? doc.toObject() : { ...doc });

module.exports = function (objectRepository) {
    const TreatmentModel = requireOption(objectRepository, 'TreatmentModel');

    return function (req, res, next) {
        if (typeof res.locals.animal === 'undefined') {
            return next();
        }

        return TreatmentModel.find({ _animalId: res.locals.animal._id })
            .then((treatments) => {
                res.locals.treatments = treatments
                    .sort((first, second) => second.date - first.date)
                    .map((treatment) => ({
                        ...toPlain(treatment),
                        days: daysSince(treatment.date)
                    }));
                return next();
            })
            .catch(next);
    };
};

/**
 * Load a treatment from the database using the :treatmentid param.
 * The result is saved to res.locals.treatment.
 */

const requireOption = require('../requireOption');

module.exports = function (objectRepository) {
    const TreatmentModel = requireOption(objectRepository, 'TreatmentModel');

    return function (req, res, next) {
        return TreatmentModel.findOne({ _id: req.params.treatmentid })
            .then((treatment) => {
                if (!treatment) {
                    return next(new Error('Treatment not found'));
                }

                res.locals.treatment = treatment;
                return next();
            })
            .catch(next);
    };
};

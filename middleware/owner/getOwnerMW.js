/**
 * Load an owner from the database using the :ownerid param.
 * The result is saved to res.locals.owner.
 */

const requireOption = require('../requireOption');

module.exports = function (objectRepository) {
    const OwnerModel = requireOption(objectRepository, 'OwnerModel');

    return function (req, res, next) {
        return OwnerModel.findOne({ _id: req.params.ownerid })
            .then((owner) => {
                if (!owner) {
                    return next(new Error('Owner not found'));
                }

                res.locals.owner = owner;
                return next();
            })
            .catch(next);
    };
};

/**
 * Load all owners from the database.
 * The result is saved to res.locals.owners.
 */

const requireOption = require('../requireOption');

module.exports = function (objectRepository) {
    const OwnerModel = requireOption(objectRepository, 'OwnerModel');

    return function (req, res, next) {
        return OwnerModel.find({})
            .then((owners) => {
                res.locals.owners = owners;
                return next();
            })
            .catch(next);
    };
};

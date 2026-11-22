/**
 * Load an animal from the database using the :animalid param.
 * The result is saved to res.locals.animal.
 */

const requireOption = require('../requireOption');

module.exports = function (objectRepository) {
    const AnimalModel = requireOption(objectRepository, 'AnimalModel');
    const OwnerModel = requireOption(objectRepository, 'OwnerModel');

    return function (req, res, next) {
        return AnimalModel.findOne({ _id: req.params.animalid })
            .then((animal) => {
                if (!animal) {
                    return next(new Error('Animal not found'));
                }

                return OwnerModel.findOne({ _id: animal._ownerId }).then((owner) => {
                    animal.ownerName = owner ? owner.name : '';
                    animal.ownerAddress = owner ? owner.address : '';
                    res.locals.animal = animal;
                    return next();
                });
            })
            .catch(next);
    };
};

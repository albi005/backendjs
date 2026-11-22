/**
 * Load all animals from the database.
 * If res.locals.owner is present, only the animals of that owner are loaded.
 * The result is saved to res.locals.animals.
 */

const requireOption = require('../requireOption');

const toPlain = (doc) => (typeof doc.toObject === 'function' ? doc.toObject() : { ...doc });

module.exports = function (objectRepository) {
    const AnimalModel = requireOption(objectRepository, 'AnimalModel');
    const OwnerModel = requireOption(objectRepository, 'OwnerModel');

    return function (req, res, next) {
        if (res.locals.owner) {
            return AnimalModel.find({ _ownerId: res.locals.owner._id })
                .then((animals) => {
                    res.locals.animals = animals.map((animal) => ({
                        ...toPlain(animal),
                        ownerName: res.locals.owner.name,
                        ownerAddress: res.locals.owner.address
                    }));
                    return next();
                })
                .catch(next);
        }

        return Promise.all([AnimalModel.find({}), OwnerModel.find({})])
            .then(([animals, owners]) => {
                const ownersById = new Map(owners.map((owner) => [String(owner._id), owner]));

                res.locals.animals = animals.map((animal) => {
                    const owner = ownersById.get(String(animal._ownerId));
                    return {
                        ...toPlain(animal),
                        ownerName: owner ? owner.name : '',
                        ownerAddress: owner ? owner.address : ''
                    };
                });
                return next();
            })
            .catch(next);
    };
};

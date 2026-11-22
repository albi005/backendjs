/**
 * Load every owner ordered by vaccination urgency: owners with a never
 * vaccinated animal first, then by the days since the most overdue animal's
 * last vaccination. The result is saved to res.locals.owners.
 */

const requireOption = require('../requireOption');
const { daysSince } = require('../../util');

const ANNUAL_VACCINATION_DAYS = 365;

const toPlain = (doc) => (typeof doc.toObject === 'function' ? doc.toObject() : doc);

module.exports = function (objectRepository) {
    const OwnerModel = requireOption(objectRepository, 'OwnerModel');
    const AnimalModel = requireOption(objectRepository, 'AnimalModel');
    const TreatmentModel = requireOption(objectRepository, 'TreatmentModel');

    return function (req, res, next) {
        return Promise.all([
            OwnerModel.find({}),
            AnimalModel.find({}),
            TreatmentModel.find({ vaccinated: true })
        ])
            .then(([owners, animals, treatments]) => {
                const daysSinceLastVaccination = (animal) => {
                    const dates = treatments
                        .filter((treatment) => String(treatment._animalId) === String(animal._id))
                        .map((treatment) => treatment.date);

                    return dates.length === 0 ? null : daysSince(Math.max(...dates));
                };

                res.locals.owners = owners
                    .map((owner) => {
                        const plainOwner = toPlain(owner);
                        const days = animals
                            .filter((animal) => String(animal._ownerId) === String(owner._id))
                            .map(daysSinceLastVaccination);

                        if (days.length === 0) {
                            return {
                                ...plainOwner,
                                vaccination: '–',
                                status: 'none',
                                urgency: -Infinity
                            };
                        }

                        if (days.includes(null)) {
                            return {
                                ...plainOwner,
                                vaccination: 'nem volt',
                                status: 'never',
                                urgency: Infinity
                            };
                        }

                        const longest = Math.max(...days);
                        return {
                            ...plainOwner,
                            vaccination: longest + ' napja',
                            status: longest > ANNUAL_VACCINATION_DAYS ? 'overdue' : 'recent',
                            urgency: longest
                        };
                    })
                    .sort((first, second) => {
                        if (first.urgency === second.urgency) {
                            return 0;
                        }
                        return second.urgency - first.urgency;
                    });

                return next();
            })
            .catch(next);
    };
};

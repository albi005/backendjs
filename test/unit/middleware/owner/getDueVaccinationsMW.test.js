const getDueVaccinationsMW = require('../../../../middleware/owner/getDueVaccinationsMW');

const SECONDS_PER_DAY = 86400;
const daysAgo = (days) => Math.floor(Date.now() / 1000) - days * SECONDS_PER_DAY;

describe('getDueVaccinationsMW', () => {
    it('should throw if a required model is missing from objectRepository', () => {
        expect(() => getDueVaccinationsMW({})).toThrow('OwnerModel required');
        expect(() => getDueVaccinationsMW({ OwnerModel: {} })).toThrow('AnimalModel required');
        expect(() => getDueVaccinationsMW({ OwnerModel: {}, AnimalModel: {} })).toThrow(
            'TreatmentModel required'
        );
    });

    it('should compute vaccination urgency and sort owners properly', async () => {
        const owners = [
            { _id: 'o-none-1', name: 'No Pet 1', address: 'A', contact: '1' },
            { _id: 'o-none-2', name: 'No Pet 2', address: 'B', contact: '2' },
            {
                _id: 'o-recent',
                name: 'Recent',
                address: 'C',
                contact: '3',
                toObject() {
                    return { _id: 'o-recent', name: 'Recent', address: 'C', contact: '3' };
                }
            },
            { _id: 'o-overdue', name: 'Overdue', address: 'D', contact: '4' },
            { _id: 'o-never-1', name: 'Never 1', address: 'E', contact: '5' },
            { _id: 'o-never-2', name: 'Never 2', address: 'F', contact: '6' }
        ];

        const animals = [
            { _id: 'a1', _ownerId: 'o-recent' },
            { _id: 'a2', _ownerId: 'o-overdue' },
            { _id: 'a3', _ownerId: 'o-overdue' },
            { _id: 'a4', _ownerId: 'o-never-1' },
            { _id: 'a5', _ownerId: 'o-never-1' },
            { _id: 'a6', _ownerId: 'o-never-2' }
        ];

        const treatments = [
            // a1 has an old vaccination (500d) and a recent one (30d) -> uses most recent (30d)
            { _id: 't1', _animalId: 'a1', vaccinated: true, date: daysAgo(500) },
            { _id: 't2', _animalId: 'a1', vaccinated: true, date: daysAgo(30) },
            // o-overdue has two animals: a2 (100d) and a3 (400d) -> most overdue is 400d
            { _id: 't3', _animalId: 'a2', vaccinated: true, date: daysAgo(100) },
            { _id: 't4', _animalId: 'a3', vaccinated: true, date: daysAgo(400) },
            // o-never-1 has a4 vaccinated (10d) and a5 never vaccinated -> 'never'
            { _id: 't5', _animalId: 'a4', vaccinated: true, date: daysAgo(10) }
        ];

        const OwnerModel = { find: jest.fn(() => Promise.resolve(owners)) };
        const AnimalModel = { find: jest.fn(() => Promise.resolve(animals)) };
        const TreatmentModel = { find: jest.fn(() => Promise.resolve(treatments)) };

        const mw = getDueVaccinationsMW({ OwnerModel, AnimalModel, TreatmentModel });
        const req = {};
        const res = { locals: {} };
        const next = jest.fn();

        await mw(req, res, next);

        expect(OwnerModel.find).toHaveBeenCalledWith({});
        expect(AnimalModel.find).toHaveBeenCalledWith({});
        expect(TreatmentModel.find).toHaveBeenCalledWith({ vaccinated: true });
        expect(next).toHaveBeenCalledWith();

        expect(res.locals.owners.map((o) => o._id)).toEqual([
            'o-never-1',
            'o-never-2',
            'o-overdue',
            'o-recent',
            'o-none-1',
            'o-none-2'
        ]);

        const byId = Object.fromEntries(res.locals.owners.map((o) => [o._id, o]));
        expect(byId['o-never-1']).toMatchObject({
            vaccination: 'nem volt',
            status: 'never',
            urgency: Infinity
        });
        expect(byId['o-overdue']).toMatchObject({
            vaccination: '400 napja',
            status: 'overdue',
            urgency: 400
        });
        expect(byId['o-recent']).toMatchObject({
            vaccination: '30 napja',
            status: 'recent',
            urgency: 30
        });
        expect(byId['o-none-1']).toMatchObject({
            vaccination: '–',
            status: 'none',
            urgency: -Infinity
        });
    });

    it('should call next with error if a database query fails', async () => {
        const dbError = new Error('DB failure');
        const OwnerModel = { find: jest.fn(() => Promise.reject(dbError)) };
        const AnimalModel = { find: jest.fn(() => Promise.resolve([])) };
        const TreatmentModel = { find: jest.fn(() => Promise.resolve([])) };

        const mw = getDueVaccinationsMW({ OwnerModel, AnimalModel, TreatmentModel });
        const req = {};
        const res = { locals: {} };
        const next = jest.fn();

        await mw(req, res, next);

        expect(next).toHaveBeenCalledWith(dbError);
        expect(res.locals.owners).toBeUndefined();
    });
});

const saveAnimalMW = require('../../../../middleware/animal/saveAnimalMW');

describe('saveAnimalMW', () => {
    it('should throw if AnimalModel is missing from objectRepository', () => {
        expect(() => saveAnimalMW({})).toThrow('AnimalModel required');
    });

    it('should call next and preserve selectedOwnerId when body is missing', () => {
        const AnimalModel = jest.fn();
        const mw = saveAnimalMW({ AnimalModel });

        const req = { query: { ownerId: 'owner-1' } };
        const res = { locals: {}, redirect: jest.fn() };
        const next = jest.fn();

        mw(req, res, next);

        expect(res.locals.selectedOwnerId).toBe('owner-1');
        expect(AnimalModel).not.toHaveBeenCalled();
        expect(res.redirect).not.toHaveBeenCalled();
        expect(next).toHaveBeenCalledWith();
    });

    it('should call next when name or species is missing from req.body', () => {
        const AnimalModel = jest.fn();
        const mw = saveAnimalMW({ AnimalModel });

        const req = { body: { name: 'Bodri' } };
        const res = { locals: {}, redirect: jest.fn() };
        const next = jest.fn();

        mw(req, res, next);

        expect(res.locals.selectedOwnerId).toBe('');
        expect(AnimalModel).not.toHaveBeenCalled();
        expect(next).toHaveBeenCalledWith();
    });

    it('should call next without saving when creating an animal with no ownerId', () => {
        const AnimalModel = jest.fn();
        const mw = saveAnimalMW({ AnimalModel });

        const req = { body: { name: 'Bodri', species: 'Kutya', ownerId: '' } };
        const res = { locals: {}, redirect: jest.fn() };
        const next = jest.fn();

        mw(req, res, next);

        expect(AnimalModel).not.toHaveBeenCalled();
        expect(res.redirect).not.toHaveBeenCalled();
        expect(next).toHaveBeenCalledWith();
    });

    it('should create and save a new animal using req.body.ownerId', async () => {
        const save = jest.fn(() => Promise.resolve());
        const AnimalModel = jest.fn(function () {
            this._id = 'new-animal-1';
            this.save = save;
        });

        const mw = saveAnimalMW({ AnimalModel });
        const req = { body: { name: 'Bodri', species: 'Kutya', ownerId: 'owner-1' } };
        const res = { locals: {}, redirect: jest.fn() };
        const next = jest.fn();

        await mw(req, res, next);

        expect(AnimalModel).toHaveBeenCalledTimes(1);
        expect(res.locals.animal.name).toBe('Bodri');
        expect(res.locals.animal.species).toBe('Kutya');
        expect(res.locals.animal._ownerId).toBe('owner-1');
        expect(save).toHaveBeenCalledTimes(1);
        expect(res.redirect).toHaveBeenCalledWith('/animals/new-animal-1');
        expect(next).not.toHaveBeenCalled();
    });

    it('should create a new animal using res.locals.owner._id when body.ownerId is omitted', async () => {
        const save = jest.fn(() => Promise.resolve());
        const AnimalModel = jest.fn(function () {
            this._id = 'new-animal-2';
            this.save = save;
        });

        const mw = saveAnimalMW({ AnimalModel });
        const req = { body: { name: 'Cirmos', species: 'Macska' } };
        const res = { locals: { owner: { _id: 'owner-2' } }, redirect: jest.fn() };
        const next = jest.fn();

        await mw(req, res, next);

        expect(res.locals.animal._ownerId).toBe('owner-2');
        expect(save).toHaveBeenCalledTimes(1);
        expect(res.redirect).toHaveBeenCalledWith('/animals/new-animal-2');
    });

    it('should update an existing res.locals.animal and redirect', async () => {
        const AnimalModel = jest.fn();
        const save = jest.fn(() => Promise.resolve());
        const existingAnimal = {
            _id: 'animal-42',
            _ownerId: 'owner-1',
            name: 'Old',
            species: 'Dog',
            save
        };

        const mw = saveAnimalMW({ AnimalModel });
        const req = { body: { name: 'New', species: 'Cat' } };
        const res = { locals: { animal: existingAnimal }, redirect: jest.fn() };
        const next = jest.fn();

        await mw(req, res, next);

        expect(AnimalModel).not.toHaveBeenCalled();
        expect(existingAnimal.name).toBe('New');
        expect(existingAnimal.species).toBe('Cat');
        expect(existingAnimal._ownerId).toBe('owner-1');
        expect(save).toHaveBeenCalledTimes(1);
        expect(res.redirect).toHaveBeenCalledWith('/animals/animal-42');
        expect(next).not.toHaveBeenCalled();
    });

    it('should call next with error if save fails', async () => {
        const dbError = new Error('Save failed');
        const save = jest.fn(() => Promise.reject(dbError));
        const AnimalModel = jest.fn(function () {
            this._id = 'animal-err';
            this.save = save;
        });

        const mw = saveAnimalMW({ AnimalModel });
        const req = { body: { name: 'Bodri', species: 'Kutya', ownerId: 'owner-1' } };
        const res = { locals: {}, redirect: jest.fn() };
        const next = jest.fn();

        await mw(req, res, next);

        expect(save).toHaveBeenCalledTimes(1);
        expect(res.redirect).not.toHaveBeenCalled();
        expect(next).toHaveBeenCalledWith(dbError);
    });
});

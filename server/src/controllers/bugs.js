export function createBugController(repository) {
  const notFound = (res) => res.status(404).json({ message: 'Bug not found.' });

  // Express 5 forwards rejected async handlers to the central error middleware.
  return {
    async list(req, res) {
      return res.json({ data: await repository.list() });
    },
    async get(req, res) {
      const bug = await repository.findById(req.params.id);
      return bug ? res.json({ data: bug }) : notFound(res);
    },
    async create(req, res) {
      const bug = await repository.create(req.validatedBug);
      return res.status(201).json({ data: bug });
    },
    async update(req, res) {
      const bug = await repository.update(req.params.id, req.validatedBug);
      return bug ? res.json({ data: bug }) : notFound(res);
    },
    async remove(req, res) {
      const bug = await repository.remove(req.params.id);
      return bug ? res.status(204).end() : notFound(res);
    },
  };
}

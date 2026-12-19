import { Router } from 'express';
import { createBugController } from '../controllers/bugs.js';
import { requireValidBug, requireValidId } from '../middleware/validation.js';

export function bugRoutes(repository) {
  const router = Router();
  const controller = createBugController(repository);

  router.get('/', controller.list);
  router.post('/', requireValidBug, controller.create);
  router.get('/:id', requireValidId, controller.get);
  router.put('/:id', requireValidId, requireValidBug, controller.update);
  router.delete('/:id', requireValidId, controller.remove);

  return router;
}

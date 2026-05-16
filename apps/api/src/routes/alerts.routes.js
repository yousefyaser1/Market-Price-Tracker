import { Router } from 'express';
import { list, create, remove, toggle } from '../controllers/alerts.controller.js';
import { requireAuth } from '../middleware/auth.js';

const r = Router();
r.use(requireAuth);
r.get('/',           list);
r.post('/',          create);
r.delete('/:id',     remove);
r.patch('/:id/toggle', toggle);

export default r;

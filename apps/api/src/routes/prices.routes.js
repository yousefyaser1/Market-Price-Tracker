import { Router } from 'express';
import { list, create, update, remove } from '../controllers/prices.controller.js';
import { requireAuth } from '../middleware/auth.js';

const r = Router();
r.get('/',        list);                       // public read
r.post('/',       requireAuth, create);
r.patch('/:id',   requireAuth, update);
r.delete('/:id',  requireAuth, remove);

export default r;

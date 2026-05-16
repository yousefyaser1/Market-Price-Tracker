import { Router } from 'express';
import { listCrops, listMarkets } from '../controllers/refs.controller.js';

const r = Router();
r.get('/crops',   listCrops);
r.get('/markets', listMarkets);

export default r;

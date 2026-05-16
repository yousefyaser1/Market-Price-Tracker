import { Router } from 'express';
import { summary, trend, forecast } from '../controllers/analytics.controller.js';

const r = Router();
r.get('/summary',  summary);
r.get('/trend',    trend);
r.get('/forecast', forecast);

export default r;

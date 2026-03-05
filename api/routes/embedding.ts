import { Router } from 'express';
import { createEmbedding } from '../controllers/embeddingController';

const router = Router();

router.post('/create', createEmbedding);

export default router;

import { Router } from 'express';
import { generateText, chat, generateStream } from '../controllers/aiController';

const router = Router();

router.post('/generate', generateText);
router.post('/generate/stream', generateStream);
router.post('/chat', chat);

export default router;

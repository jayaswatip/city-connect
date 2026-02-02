import express from 'express';
import { groqChat } from '../controllers/groqchat.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/chat', authenticate, groqChat);

export default router;

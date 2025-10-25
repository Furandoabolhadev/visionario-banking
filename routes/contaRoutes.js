import express from 'express';
import { login, cadastrar, depositar } from '../controllers/contaController.js';

const router = express.Router();

router.post('/login', login);
router.post('/cadastrar', cadastrar);
router.post('/depositar', depositar);

export default router;

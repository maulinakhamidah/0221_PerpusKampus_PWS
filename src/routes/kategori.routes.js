const express = require('express');
const ctrl = require('../controllers/kategori.controller');
const validate = require('../middlewares/validate.middleware');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');
const { idParam, kategoriCreateRules, kategoriUpdateRules } = require('../middlewares/validators');

const router = express.Router();

router.get('/', ctrl.getAll);
router.get('/:id', idParam, validate, ctrl.getById);
router.post('/', verifyToken, requireRole('ADMIN'), kategoriCreateRules, validate, ctrl.create);
router.put('/:id', verifyToken, requireRole('ADMIN'), idParam, kategoriUpdateRules, validate, ctrl.update);
router.delete('/:id', verifyToken, requireRole('ADMIN'), idParam, validate, ctrl.remove);

module.exports = router;

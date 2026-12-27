const express = require('express');
const ctrl = require('../controllers/buku.controller');
const validate = require('../middlewares/validate.middleware');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');
const { idParam, bukuCreateRules, bukuUpdateRules } = require('../middlewares/validators');

const router = express.Router();

router.get('/', ctrl.getAll);
router.get('/:id', idParam, validate, ctrl.getById);
router.post('/', verifyToken, requireRole('ADMIN'), bukuCreateRules, validate, ctrl.create);
router.put('/:id', verifyToken, requireRole('ADMIN'), idParam, bukuUpdateRules, validate, ctrl.update);
router.delete('/:id', verifyToken, requireRole('ADMIN'), idParam, validate, ctrl.remove);

module.exports = router;

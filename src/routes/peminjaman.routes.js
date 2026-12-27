const express = require('express');
const ctrl = require('../controllers/peminjaman.controller');
const validate = require('../middlewares/validate.middleware');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');
const { idParam, peminjamanCreateRules, peminjamanUpdateRules } = require('../middlewares/validators');

const router = express.Router();

router.use(verifyToken);

router.get('/', ctrl.getAll);
router.get('/:id', idParam, validate, ctrl.getById);
router.post('/', peminjamanCreateRules, validate, ctrl.create);
router.put('/:id', requireRole('ADMIN'), idParam, peminjamanUpdateRules, validate, ctrl.update);
router.delete('/:id', requireRole('ADMIN'), idParam, validate, ctrl.remove);

module.exports = router;

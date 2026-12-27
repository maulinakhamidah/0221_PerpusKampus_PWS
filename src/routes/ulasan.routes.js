const express = require('express');
const ctrl = require('../controllers/ulasan.controller');
const validate = require('../middlewares/validate.middleware');
const { verifyToken } = require('../middlewares/auth.middleware');
const { idParam, ulasanCreateRules, ulasanUpdateRules } = require('../middlewares/validators');

const router = express.Router();

router.get('/', ctrl.getAll);
router.get('/:id', idParam, validate, ctrl.getById);
router.post('/', verifyToken, ulasanCreateRules, validate, ctrl.create);
router.put('/:id', verifyToken, idParam, ulasanUpdateRules, validate, ctrl.update);
router.delete('/:id', verifyToken, idParam, validate, ctrl.remove);

module.exports = router;

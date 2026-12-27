const { validationResult } = require('express-validator');

/**
 * Mengecek hasil validasi express-validator dan mengembalikan HTTP 400 jika ada input tidak valid.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg }))
    });
  }
  return next();
};

module.exports = validate;

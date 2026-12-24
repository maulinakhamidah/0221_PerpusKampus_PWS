const express = require('express');
const chatbotController = require('../controllers/chatbot.controller');
const validate = require('../middlewares/validate.middleware');
const { chatbotRules } = require('../middlewares/validators');

const router = express.Router();

router.post('/', chatbotRules, validate, chatbotController.chat);

module.exports = router;

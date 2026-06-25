const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');

router.post('/', chatbotController.askChatbot);
router.get('/suggestions', chatbotController.getSuggestions);

module.exports = router;

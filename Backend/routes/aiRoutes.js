const express = require("express");
const { auth } = require("../middleware/authmiddleware");
const { aiChatLimiter } = require("../middleware/Security");
const { chat } = require("../controller/aiController");

const app = express.Router();

app.post("/chat", auth, aiChatLimiter, chat);

module.exports = app;
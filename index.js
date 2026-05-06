const { Telegraf } = require('telegraf');
const http = require('http');
const fs = require('fs');
const path = require('path');

const BOT_TOKEN = process.env.BOT_TOKEN;
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

if (!BOT_TOKEN) {
  console.error('Ошибка: BOT_TOKEN не задан в переменных окружения!');
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);

// Имитация базы данных комнат
const rooms = new Map();

bot.start((ctx) => {
  ctx.replyWithPhoto('https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=80&w=1000&auto=format&fit=crop', {
    caption: `🍀 *Стражи Сада: Битва за урожай*\n\nЗащитите свой огород от орд зомби в классическом стиле PvZ\!\n\n🎮 *Режимы:*\n— Одиночная кампания\n— Кооператив до 4 игроков (общая валюта)\n\nНажмите кнопку ниже, чтобы начать играть\!`,
    parse_mode: 'MarkdownV2',
    reply_markup: {
      inline_keyboard: [
        [{ text: "🍏 Играть в Стражи Сада", web_app: { url: process.env.APP_URL || `https://${ctx.host}` } }]
      ]
    }
  }).catch(err => console.error('Ошибка при отправке старта:', err));
});

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end('Internal Server Error');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(data);
    });
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

bot.catch((err, ctx) => {
  console.error(`Ошибка для апдейта ${ctx.updateType}:`, err);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});

server.listen(PORT, HOST, () => {
  console.log(`Сервер слушает на ${HOST}:${PORT}`);
  bot.launch().then(() => console.log('Бот успешно запущен')).catch(err => console.error('Ошибка запуска бота:', err));
});

const shutdown = (signal) => {
  bot.stop(signal);
  server.close(() => process.exit(0));
};

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
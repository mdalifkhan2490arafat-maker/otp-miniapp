# DEM NUMBER BOT — Leaderboard Mini App

এই ফোল্ডারে Telegram Mini App এর ফাইল আছে।  
স্ক্রিনশটের মতো Leaderboard UI।

## ফাইল
- `index.html` — মেইন পেজ
- `style.css` — ডিজাইন
- `app.js` — লজিক + ট্যাব

## কীভাবে চালাবে

### ১. Host করো
যেকোনো জায়গায় host করতে পারো:
- GitHub Pages
- Vercel
- Netlify
- তোমার নিজের সার্ভার

উদাহরণ (GitHub Pages):
1. নতুন repo বানাও
2. এই ৩টা ফাইল আপলোড করো
3. Settings → Pages → Deploy

মনে রাখো URL টা, যেমন:
`https://yourusername.github.io/dem-leaderboard/`

### ২. Bot-এ যোগ করো

Bot কোডে Leaderboard বাটনে Web App লিংক দাও।

উদাহরণ (python-telegram-bot স্টাইল না, তোমার বটের মতো):

```python
# Inline button দিয়ে Mini App খোলা
B("🏆 LEADERBOARD", url=None)  # এর বদলে web_app ব্যবহার করতে হবে

# Telegram Bot API তে:
{
  "text": "🏆 LEADERBOARD",
  "web_app": {"url": "https://yourusername.github.io/dem-leaderboard/"}
}
```

অথবা BotFather এ Menu Button সেট করতে পারো।

### ৩. Real data যোগ করতে

এখন `app.js` এ `DEMO_MODE = true` আছে।  
Real data চাইলে:

1. Bot সার্ভারে একটা ছোট API বানাও:
   `GET /api/leaderboard?period=today|week|all`

2. `app.js` এ পরিবর্তন করো:
```js
const API_BASE = "https://your-bot-server.com";
const DEMO_MODE = false;
```

API রেসপন্স ফরম্যাট:
```json
{
  "users": [
    { "id": 123456, "name": "User Name", "otps": 100, "photo": null }
  ]
}
```

## নোট
- প্রোফাইল পিকচার দেখাতে হলে Telegram `getUserProfilePhotos` বা user photo URL লাগবে।
- এখন DEMO ডাটা দিয়ে চলছে, UI টেস্ট করতে পারবে।

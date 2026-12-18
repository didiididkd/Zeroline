export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(200).send("ZEROLINE BOT ONLINE");
  }

  const BOT = process.env.BOT_TOKEN;
  const OWNER = process.env.OWNER_ID;
  const DB = process.env.SUPABASE_URL;
  const KEY = process.env.SUPABASE_SECRET_KEY;

  async function tg(method, data) {
    return fetch(`https://api.telegram.org/bot${BOT}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
const msg = body?.message;;
    if (!msg) {
  return res.status(200).json({
    received: true,
    body: req.body
  });
};

    const chat = msg.chat.id;
    const user = String(msg.from.id);
    const text = msg.text || "";

    await fetch(`${DB}/rest/v1/users`, {
      method: "POST",
      headers: {
        apikey: KEY,
        Authorization: `Bearer ${KEY}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates"
      },
      body: JSON.stringify({ chat_id: chat })
    });

    if (text.startsWith("/broadcast")) {
      if (user !== OWNER) {
        await tg("sendMessage", {
          chat_id: chat,
          text: "Нет доступа."
        });
      } else {
        const announcement = text.replace("/broadcast", "").trim();

        if (!announcement) {
          await tg("sendMessage", {
            chat_id: chat,
            text: "Напиши текст после /broadcast"
          });
        } else {
          const r = await fetch(`${DB}/rest/v1/users?select=chat_id`, {
            headers: {
              apikey: KEY,
              Authorization: `Bearer ${KEY}`
            }
          });

          const users = await r.json();

          for (const u of users) {
            await tg("sendMessage", {
              chat_id: u.chat_id,
              text: announcement
            });
          }

          await tg("sendMessage", {
            chat_id: chat,
            text: "Рассылка отправлена!"
          });
        }
      }
    } else if (text === "/start") {
      await tg("sendMessage", {
        chat_id: chat,
        text: "🎮 Добро пожаловать в ZEROLINE!",
        reply_markup: {
          keyboard: [
            [{ text: "🎮 Играть" }],
            [{ text: "📰 Новости" }, { text: "🛠 Поддержка" }]
          ],
          resize_keyboard: true
        }
      });
    } else if (text === "🎮 Играть") {
      await tg("sendMessage", {
        chat_id: chat,
        text: "🎮 ZEROLINE: https://resilient-sunflower-787f7a.netlify.app"
      });
    } else if (text === "📰 Новости") {
      await tg("sendMessage", {
        chat_id: chat,
        text: "📰 Новости ZEROLINE скоро появятся!"
      });
    } else if (text === "🛠 Поддержка") {
      await tg("sendMessage", {
        chat_id: chat,
        text: "🛠 Напиши владельцу бота."
      });
    }

    return res.status(200).send("OK");
  } catch (e) {
    return res.status(200).send("ERROR");
  }
}

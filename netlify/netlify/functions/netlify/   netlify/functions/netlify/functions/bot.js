const BOT = process.env.BOT_TOKEN;
const OWNER = process.env.OWNER_ID;
const DB = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SECRET_KEY;

const GAME = "https://resilient-sunflower-787f7a.netlify.app";

async function telegram(method, data) {
  return fetch(`https://api.telegram.org/bot${BOT}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
}

async function database(method, body) {
  return fetch(`${DB}/rest/v1/users`, {
    method,
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates"
    },
    body: body ? JSON.stringify(body) : undefined
  });
}

exports.handler = async (event) => {
  try {
    const update = JSON.parse(event.body || "{}");
    const msg = update.message;

    if (!msg) {
      return { statusCode: 200, body: "OK" };
    }

    const chat = msg.chat.id;
    const user = String(msg.from.id);
    const text = msg.text || "";

    await database("POST", { chat_id: chat });

    if (text.startsWith("/broadcast")) {
      if (user !== OWNER) {
        await telegram("sendMessage", {
          chat_id: chat,
          text: "У тебя нет доступа к этой команде."
        });
      } else {
        const announcement = text.replace("/broadcast", "").trim();

        if (!announcement) {
          await telegram("sendMessage", {
            chat_id: chat,
            text: "Напиши сообщение после /broadcast"
          });
        } else {
          const response = await fetch(`${DB}/rest/v1/users?select=chat_id`, {
            headers: {
              apikey: KEY,
              Authorization: `Bearer ${KEY}`
            }
          });

          const users = await response.json();

          for (const u of users) {
            await telegram("sendMessage", {
              chat_id: u.chat_id,
              text: announcement
            });
          }

          await telegram("sendMessage", {
            chat_id: chat,
            text: "Рассылка отправлена!"
          });
        }
      }
    } else if (text === "/start") {
      await telegram("sendMessage", {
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
      await telegram("sendMessage", {
        chat_id: chat,
        text: "Запускай ZEROLINE!\n" + GAME
      });
    } else if (text === "📰 Новости") {
      await telegram("sendMessage", {
        chat_id: chat,
        text: "📰 Новости ZEROLINE скоро появятся!"
      });
    } else if (text === "🛠 Поддержка") {
      await telegram("sendMessage", {
        chat_id: chat,
        text: "🛠 По вопросам поддержки напиши владельцу бота."
      });
    }

    return { statusCode: 200, body: "OK" };
  } catch (error) {
    return { statusCode: 200, body: "OK" };
  }
};

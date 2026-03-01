// ==========================================
// 設定項目：ここを自分の環境に合わせて書き換えてください
// ==========================================

// 1. 監視したいアットウィキのRSS URL / デフォルトはVTwiki
const RSS_URL = "https://w.atwiki.jp/vahren_ency/rss10.xml";

// 2. DiscordのWebhook URL
const DISCORD_WEBHOOK_URL = "";

// 3. 特定のページのみ監視したい場合（例: "更新履歴"）全件なら空文字 ""
const TARGET_PAGE_TITLE = "";

// ==========================================
// 以下、メインロジック（書き換え不要）
// ==========================================

function checkAtWikiUpdate() {
    const response = UrlFetchApp.fetch(RSS_URL);
    const xml = XmlService.parse(response.getContentText());
    const ns = {
        rss: XmlService.getNamespace("http://purl.org/rss/1.0/"),
        dc: XmlService.getNamespace("dc", "http://purl.org/dc/elements/1.1/")
    };

    const items = xml.getRootElement().getChildren("item", ns.rss);
    if (items.length === 0) return;

    const latestItem = items[0];
    const title = latestItem.getChildText("title", ns.rss);
    const link = latestItem.getChildText("link", ns.rss);
    const date = latestItem.getChildText("date", ns.dc);

    const props = PropertiesService.getScriptProperties();
    const lastDate = props.getProperty("LAST_UPDATE_DATE");

    // フィルタリングと更新判定
    if (TARGET_PAGE_TITLE && !title.includes(TARGET_PAGE_TITLE)) return;

    if (date !== lastDate) {
        sendDiscord(title, link, date);
        props.setProperty("LAST_UPDATE_DATE", date);
    }
}

function sendDiscord(title, link, date) {
    const payload = {
        "content": `🔔 **Wiki更新通知**\n**ページ:** ${title}\n**URL:** ${link}`
    };
    UrlFetchApp.fetch(DISCORD_WEBHOOK_URL, {
        "method": "post",
        "contentType": "application/json",
        "payload": JSON.stringify(payload)
    });
}
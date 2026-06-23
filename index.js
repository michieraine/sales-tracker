const axios = require("axios");
const sqlite3 = require("sqlite3").verbose();

const URL = "https://www.kmonstar.com.tw/products/%E6%87%89%E5%8B%9F-260717-nct-jnjm-both-sides-the-1st-mini-album-%E5%B0%88%E8%BC%AF%E7%99%BC%E8%A1%8C%E7%B4%80%E5%BF%B5%E7%B0%BD%E5%90%8D%E6%9C%83-in-kaohsiung.json";

const db = new sqlite3.Database("sales.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS sales_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_name TEXT,
      sold INTEGER,
      increase INTEGER,
      checked_at TEXT
    )
  `);
});

async function checkSales() {
  try {
    const res = await axios.get(URL);
    const sold = res.data.total_sold;
    const name = res.data.title || "KMONSTAR 簽售";

    db.get(
      `SELECT sold FROM sales_history ORDER BY id DESC LIMIT 1`,
      [],
      (err, lastRow) => {
        if (err) {
          console.log("讀取失敗：", err.message);
          return;
        }

        const lastSold = lastRow ? lastRow.sold : sold;
        const increase = sold - lastSold;

        const now = new Date().toLocaleString("zh-TW", {
          timeZone: "Asia/Taipei",
        });

        if (!lastRow || increase > 0) {
          db.run(
            `INSERT INTO sales_history (product_name, sold, increase, checked_at)
             VALUES (?, ?, ?, ?)`,
            [name, sold, increase, now],
            (err) => {
              if (err) {
                console.log("寫入失敗：", err.message);
              } else {
                console.log(`[${now}] 🔥 銷量增加 ${increase} 張，目前：${sold}`);
              }
            }
          );
        } else {
          console.log(`[${now}] 沒變，目前銷量：${sold}`);
        }
      }
    );
  } catch (err) {
    console.log("抓取失敗：", err.message);
  }
}

console.log("🚀 KMONSTAR 銷量監控已啟動，每 1 分鐘檢查一次");

checkSales();

setInterval(() => {
  checkSales();
}, 60000);
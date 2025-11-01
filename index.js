import express from "express";

const app = express();
const PORT = 3000;

let quotesData = { ARS: [], BRL: [] };

function loadMockData() {
  quotesData.ARS = [
    { buy_price: 140.3, sell_price: 144, source: "https://www.ambito.com/contenidos/dolar.html" },
    { buy_price: 141.1, sell_price: 145, source: "https://www.dolarhoy.com" },
    { buy_price: 142, sell_price: 146.2, source: "https://www.cronista.com/MercadosOnline/moneda.html?id=ARSB" }
  ];
  quotesData.BRL = [
    { buy_price: 5.1, sell_price: 5.2, source: "https://wise.com/es/currency-converter/brl-to-usd-rate" },
    { buy_price: 5.05, sell_price: 5.15, source: "https://nubank.com.br/taxas-conversao/" },
    { buy_price: 5.08, sell_price: 5.18, source: "https://www.nomadglobal.com" }
  ];
}

loadMockData();
setInterval(loadMockData, 60000);

app.get("/quotes", (req, res) => {
  const currency = (req.query.currency || "ARS").toUpperCase();
  if (!quotesData[currency]) return res.status(400).json({ error: "Invalid currency" });
  res.json(quotesData[currency]);
});

app.get("/average", (req, res) => {
  const currency = (req.query.currency || "ARS").toUpperCase();
  const data = quotesData[currency];
  if (!data || data.length === 0) return res.status(400).json({ error: "No quotes available" });
  const avgBuy = data.reduce((sum, q) => sum + q.buy_price, 0) / data.length;
  const avgSell = data.reduce((sum, q) => sum + q.sell_price, 0) / data.length;
  res.json({ average_buy_price: avgBuy.toFixed(2), average_sell_price: avgSell.toFixed(2) });
});

app.get("/slippage", (req, res) => {
  const currency = (req.query.currency || "ARS").toUpperCase();
  const data = quotesData[currency];
  if (!data || data.length === 0) return res.status(400).json({ error: "No quotes available" });
  const avgBuy = data.reduce((sum, q) => sum + q.buy_price, 0) / data.length;
  const avgSell = data.reduce((sum, q) => sum + q.sell_price, 0) / data.length;
  const slippage = data.map(q => ({
    source: q.source,
    buy_price_slippage: ((q.buy_price - avgBuy) / avgBuy).toFixed(4),
    sell_price_slippage: ((q.sell_price - avgSell) / avgSell).toFixed(4)
  }));
  res.json(slippage);
});

app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));

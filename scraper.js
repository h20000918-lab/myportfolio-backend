const axios = require('axios');
const cheerio = require('cheerio');

module.exports = async function (code) {
  const url = `https://finance.yahoo.co.jp/quote/${code}.T`;

  try {
    const res = await axios.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0"
      }
    });

    const $ = cheerio.load(res.data);

    // --- 現在値（適応範囲広いセレクタ） ---
    const priceText =
      $('span.StyledNumber__value__3rXW').first().text().trim() ||
      $('span[class*="PriceText"]').first().text().trim() ||
      $('span[class*="price"]').first().text().trim();

    const current_price = parseFloat(priceText.replace(/,/g, "")) || 0;

    // --- 配当利回り（dt:contains("配当利回り") の次の dd） ---
    let dividend_yield = 0;

    $('dt').each((i, el) => {
      const label = $(el).text().trim();
      if (label.includes("配当利回り")) {
        const val = $(el).next('dd').find('span').first().text().trim();
        dividend_yield = parseFloat(val.replace("%", "")) || 0;
      }
    });

    return {
      current_price,
      dividend_yield
    };

  } catch (e) {
    console.error("Yahoo Finance scraping error:", e);
    return {
      current_price: 0,
      dividend_yield: 0
    };
  }
};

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

    // --- 現在値 ---
    const priceText =
      $('span.StyledNumber__value__3rXW').first().text().trim() ||
      $('span[class*="PriceText"]').first().text().trim() ||
      $('span[class*="price"]').first().text().trim();

    const current_price = parseFloat(priceText.replace(/,/g, "")) || 0;

    // --- 配当利回り / PER / PBR ---
    let dividend_yield = 0;
    let per = null;
    let pbr = null;

    $('dt').each((i, el) => {
      const label = $(el).text().trim();
      const value = $(el).next('dd').find('span').first().text().trim();

      // 配当利回り
      if (label.includes("配当利回り")) {
        dividend_yield = parseFloat(value.replace("%", "")) || 0;
      }

      // PER
      if (label.includes("PER")) {
        per = parseFloat(value.replace("倍", "")) || null;
      }

      // PBR
      if (label.includes("PBR")) {
        pbr = parseFloat(value.replace("倍", "")) || null;
      }
    });

    return {
      current_price,
      dividend_yield,
      per,
      pbr
    };

  } catch (e) {
    console.error("Yahoo Finance scraping error:", e);
    return {
      current_price: 0,
      dividend_yield: 0,
      per: null,
      pbr: null
    };
  }
};

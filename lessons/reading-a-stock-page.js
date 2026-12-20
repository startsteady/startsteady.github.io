// ===== Level 19 · Investing basics: Reading a stock page =====
// Matches the stats shown on Start Steady's stock page (stock.js). Definitions follow standard usage;
// market cap per MAS MoneySense (Guide to shares). Examples calculated in code.

registerLesson({
  id: "reading-a-stock-page",

  cards: [
    {
      title: "The top of the page",
      body: `
        <ul>
          <li><strong>Price:</strong> the latest price a share traded at</li>
          <li><strong>Change:</strong> how much it's moved today, in dollars and %. Green is up, red is down.</li>
          <li><strong>Open:</strong> the price when the market opened today</li>
          <li><strong>Chart:</strong> the price over time. Switch between 1D, 1M, 1Y and 5Y to see short- and long-term moves.</li>
        </ul>
        <p>Tap any <strong>ⓘ</strong> on the stock page for a quick reminder of what a number means.</p>`
    },
    {
      title: "Size and yearly range",
      body: `
        <ul>
          <li><strong>Market cap:</strong> share price × number of shares, which is the company's total value on the market</li>
          <li><strong>52-week high / low:</strong> the highest and lowest price in the past year</li>
        </ul>
        <p>The range bar shows where today's price sits between the two. Near the low doesn't automatically mean "cheap", and near the high doesn't mean "too expensive". You need to know <strong>why</strong>.</p>`
    },
    {
      title: "Profits: EPS and P/E",
      body: `
        <ul>
          <li><strong>EPS (earnings per share):</strong> the company's profit over the last 12 months ÷ number of shares</li>
          <li><strong>P/E ratio:</strong> share price ÷ EPS. Roughly, how many dollars investors pay for $1 of yearly profit.</li>
        </ul>
        <p>Example: price $100, EPS $5 → P/E = <strong>20</strong>.</p>
        <p>A high P/E can mean investors expect fast growth, or that the share is expensive. P/E isn't meaningful when a company is losing money. Compare it with similar companies, not across totally different industries.</p>`
    },
    {
      title: "Dividends and beta",
      body: `
        <ul>
          <li><strong>Dividend yield:</strong> yearly dividends per share ÷ share price. A $50 share paying $2 a year yields <strong>4%</strong>. Many growth companies pay little or none.</li>
          <li><strong>Beta:</strong> how much a stock tends to move compared with the overall market. 1 = about the same; above 1 = bigger swings; below 1 = calmer.</li>
        </ul>
        <p>A very high dividend yield can be a warning sign: sometimes it's high because the share price has crashed.</p>`
    },
    {
      title: "Numbers are the start, not the answer",
      body: `
        <p>No single number tells you whether to buy. Use the stock page to ask better questions:</p>
        <ul>
          <li>What does this company actually do, and how does it make money?</li>
          <li>Are its profits growing?</li>
          <li>Is the price high because of real growth, or just hype?</li>
          <li>Could I handle it if this share fell 30%?</li>
        </ul>
        <p>Check the news section too, but remember that headlines move prices short term. The business matters long term.</p>`
    }
  ],

  quiz: [
    {
      q: "A share costs $60 and the company's EPS is $3. What's the P/E ratio?",
      options: ["3", "20", "63", "180"],
      answer: 1,
      explain: "P/E = price ÷ EPS = $60 ÷ $3 = 20."
    },
    {
      q: "A $40 share pays $1.20 in dividends per year. What's its dividend yield?",
      options: ["1.2%", "3%", "12%", "40%"],
      answer: 1,
      explain: "Dividend yield = $1.20 ÷ $40 = 0.03 = 3%."
    },
    {
      q: "A stock has a beta of 1.8. What does that suggest?",
      options: [
        "It moves much less than the market",
        "It tends to swing more than the overall market",
        "It pays a 1.8% dividend",
        "It's 1.8 times bigger than the market"
      ],
      answer: 1,
      explain: "Beta above 1 means bigger swings than the market, both up and down."
    },
    {
      q: "A share's price is right at its 52-week low. What's the sensible conclusion?",
      options: [
        "It's definitely a bargain, buy now",
        "It's definitely going to zero",
        "Find out why it fell before deciding anything",
        "52-week lows never matter"
      ],
      answer: 2,
      explain: "A low price might be an opportunity or a sign of real trouble. The reason matters more than the number."
    },
    {
      q: "Why might a very high dividend yield be a warning sign?",
      options: [
        "Dividends are illegal",
        "The yield may be high because the share price has crashed",
        "High yields always mean the company is growing fast",
        "It means the company has no profits"
      ],
      answer: 1,
      explain: "Yield = dividend ÷ price. If the price collapses, the yield shoots up, and the dividend may be cut next."
    }
  ],

  mission: {
    text: "Open a stock you know on the Markets page. Find its P/E ratio, dividend yield and beta, and tap each ⓘ to check what they mean.",
    link: "markets.html",
    label: "Go to Markets"
  },

  sources: [
    { title: "MoneySense: Guide to shares, what you need to know before you invest", url: "https://www.moneysense.gov.sg/guide-to-shares-what-you-need-to-know-before-you-invest/" },
    { title: "MoneySense: Guide to shares, how to invest", url: "https://moneysense.gov.sg/guide-to-shares-how-to-invest" }
  ]
}); 
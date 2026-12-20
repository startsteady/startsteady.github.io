// ===== Level 15 · Investing basics: What is a stock? =====
// Facts checked against MAS MoneySense (What is investing?; Guide to shares: what you need to know before you invest).

registerLesson({
  id: "what-is-a-stock",

  cards: [
    {
      title: "Owning a slice of a company",
      body: `
        <p>A <strong>stock</strong> (or <strong>share</strong>) is a small piece of ownership in a company. Buy one share of Apple and you own a tiny slice of Apple.</p>
        <p>Companies sell shares to raise money to grow, for new products, factories or hiring, without taking on more debt. When a company first sells shares to the public, it's called an <strong>IPO</strong> (initial public offering).</p>`
    },
    {
      title: "Where shares are traded",
      body: `
        <p>After the IPO, investors buy and sell shares with each other on a <strong>stock exchange</strong>:</p>
        <ul>
          <li><strong>NYSE</strong> and <strong>Nasdaq</strong> in the US: home to Apple, Microsoft, Coca-Cola and thousands more</li>
          <li><strong>SGX</strong> in Singapore: DBS, Singtel and other local companies</li>
        </ul>
        <p>Each company has a short code called a <strong>ticker</strong>, like <strong>AAPL</strong> for Apple. You buy and sell through a <strong>broker</strong>, an app or bank that places your orders on the exchange.</p>`
    },
    {
      title: "Two ways to make money",
      body: `
        <ul>
          <li><strong>Capital gains:</strong> you sell a share for more than you paid. Buy at $100, sell at $130, gain $30.</li>
          <li><strong>Dividends:</strong> some companies share part of their profits with shareholders as regular cash payments.</li>
        </ul>
        <p>Neither is guaranteed. Prices can fall, and companies can cut or stop their dividends.</p>`
    },
    {
      title: "Higher returns, real risk",
      body: `
        <p>Over long periods, shares have historically grown more than bank deposits. That's the reward for taking on <strong>risk</strong>.</p>
        <ul>
          <li>Prices go up and down, sometimes a lot, in a single day</li>
          <li>If a company fails, its shares can become <strong>worthless</strong></li>
          <li>There's no deposit insurance on shares, unlike your bank savings</li>
        </ul>
        <p>That's why you invest money you won't need for years, never your emergency fund.</p>`
    },
    {
      title: "Investing, not gambling",
      body: `
        <p>MoneySense puts it simply: buying shares <strong>without research is gambling, not investing</strong>.</p>
        <p>Before you buy, understand what the company does, how it makes money, and why you think it'll be worth more in the future. On Start Steady, you can practise all of this with <strong>pretend money</strong> first, with no real risk.</p>`
    }
  ],

  quiz: [
    {
      q: "What does owning a share of a company mean?",
      options: [
        "You've lent the company money",
        "You own a small piece of the company",
        "You work for the company",
        "You get a fixed interest payment"
      ],
      answer: 1,
      explain: "A share is a slice of ownership. Lending money to a company is a bond, which you'll learn about soon."
    },
    {
      q: "You buy a share at $50 and sell it at $65. What's this $15 called?",
      options: ["A dividend", "Interest", "A capital gain", "A fee"],
      answer: 2,
      explain: "Selling for more than you paid is a capital gain. A dividend is a cash payment from the company's profits."
    },
    {
      q: "What is \"AAPL\"?",
      options: [
        "A type of bond",
        "Apple's ticker symbol on the stock exchange",
        "A Singapore government scheme",
        "A credit score grade"
      ],
      answer: 1,
      explain: "A ticker is a short code for a company's shares. AAPL is Apple, traded on the Nasdaq in the US."
    },
    {
      q: "Which statement about shares is TRUE?",
      options: [
        "Share prices only go up over time",
        "Shares are protected by deposit insurance",
        "If a company fails, its shares can become worthless",
        "Dividends are guaranteed every year"
      ],
      answer: 2,
      explain: "Shares carry real risk. Prices go up and down, dividends aren't guaranteed, and a failed company's shares can be worth nothing."
    },
    {
      q: "Which money is best suited to investing in shares?",
      options: [
        "Your emergency fund",
        "Money you need next month for rent",
        "Money you won't need for many years",
        "Money borrowed on a credit card"
      ],
      answer: 2,
      explain: "Shares can fall in the short term, so only invest money you won't need for years and can leave alone through the ups and downs."
    }
  ],

  mission: {
    text: "Look up a company you know on the Markets page, like Apple (AAPL), and find its current share price.",
    link: "markets.html",
    label: "Go to Markets"
  },

  sources: [
    { title: "MoneySense: What is investing?", url: "https://moneysense.gov.sg/what-is-investing" },
    { title: "MoneySense: Guide to shares, what you need to know before you invest", url: "https://www.moneysense.gov.sg/guide-to-shares-what-you-need-to-know-before-you-invest/" }
  ]
});
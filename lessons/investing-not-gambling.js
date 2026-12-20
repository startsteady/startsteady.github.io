// ===== Level 27 · Building a portfolio: Investing, not gambling =====
// Facts checked against MAS MoneySense (Guide to shares; Understanding CFDs; Risks of cryptocurrencies) and MAS
// (Guidelines discouraging cryptocurrency trading by the general public, Jan 2022).

registerLesson({
  id: "investing-not-gambling",

  cards: [
    {
      title: "Same app, very different habits",
      body: `
        <p>Buying shares can be investing or gambling. The difference isn't the app you use. It's <strong>how</strong> and <strong>why</strong> you do it.</p>
        <ul>
          <li><strong>Investing:</strong> owning good businesses or diversified funds for years, with a plan, money you can afford to leave alone, and research behind every decision</li>
          <li><strong>Gambling:</strong> chasing quick wins on tips and hype, betting big on one idea, and hoping for luck</li>
        </ul>
        <p>As MoneySense puts it, buying shares without research is gambling, not investing.</p>`
    },
    {
      title: "Warning signs you're gambling",
      body: `
        <ul>
          <li>Buying because a friend, influencer or Telegram group said it will "moon"</li>
          <li><strong>FOMO:</strong> buying only because the price has already shot up</li>
          <li>Checking prices constantly and trading every day</li>
          <li>Trying to "win back" losses with bigger, riskier bets</li>
          <li>Investing money you need for bills, or your emergency fund</li>
        </ul>`
    },
    {
      title: "Leverage: losing more than you put in",
      body: `
        <p>Some products let you trade with <strong>borrowed money</strong> (leverage), like margin trading and <strong>CFDs</strong> (contracts for difference). Leverage magnifies gains, but it magnifies losses too.</p>
        <p>MoneySense warns that with leveraged products like CFDs, you may lose <strong>more than what you originally invested</strong>. That's why, in Singapore, you must pass a Customer Knowledge Assessment before you can trade CFDs.</p>`
    },
    {
      title: "Crypto: highly speculative",
      body: `
        <p>MAS has consistently warned that trading cryptocurrency is <strong>highly risky and not suitable for the general public</strong>, because prices are subject to sharp speculative swings.</p>
        <ul>
          <li>Prices can swing wildly and even go to zero, so you could lose every cent</li>
          <li>Cryptocurrencies aren't legal tender, and there's no deposit insurance if a platform collapses</li>
          <li>Many scams use crypto, especially "guaranteed return" schemes</li>
        </ul>`
    },
    {
      title: "Habits of a good investor",
      body: `
        <ul>
          <li>Have your <strong>emergency fund</strong> sorted first</li>
          <li>Know <strong>why</strong> you own each investment</li>
          <li>Stay <strong>diversified</strong>, with low fees</li>
          <li>Invest <strong>regularly</strong> and think in years, not days</li>
          <li>Stick to your plan when markets get scary</li>
        </ul>
        <p>That's what Start Steady is for: practising these habits with pretend money, so they're second nature when it's real.</p>`
    }
  ],

  quiz: [
    {
      q: "Which of these is most like INVESTING rather than gambling?",
      options: [
        "Buying a coin because an influencer said it will 10x this week",
        "Putting all your savings into one hot stock",
        "Regularly buying a diversified index fund for the long term, with money you won't need soon",
        "Trading in and out of stocks every day based on gut feeling"
      ],
      answer: 2,
      explain: "Investing means a plan, diversification, a long time horizon and money you can afford to leave invested."
    },
    {
      q: "You lost money on a trade. A friend says to bet bigger to win it back quickly. What's the sensible response?",
      options: [
        "Agree and double the bet",
        "Recognise it as gambling behaviour and stick to your plan",
        "Borrow money to bet bigger",
        "Switch to crypto to make it back faster"
      ],
      answer: 1,
      explain: "Chasing losses with bigger bets is a classic gambling pattern that often turns small losses into big ones."
    },
    {
      q: "What's a key danger of leveraged products like CFDs?",
      options: [
        "They're illegal in Singapore",
        "You can lose more than you originally invested",
        "They always pay dividends",
        "They're guaranteed by MAS"
      ],
      answer: 1,
      explain: "Leverage magnifies losses. MoneySense warns you may lose more than your original investment."
    },
    {
      q: "What has MAS said about trading cryptocurrency?",
      options: [
        "It's a safe investment for everyone",
        "It's highly risky and not suitable for the general public",
        "It's protected by deposit insurance",
        "It's guaranteed to rise long term"
      ],
      answer: 1,
      explain: "MAS has consistently warned that crypto trading is highly risky and not suitable for the general public."
    },
    {
      q: "Which is a sign of FOMO (fear of missing out)?",
      options: [
        "Investing the same amount every month",
        "Buying a share only because its price has already shot up and everyone's talking about it",
        "Reading a company's results before investing",
        "Rebalancing once a year"
      ],
      answer: 1,
      explain: "Buying because of hype and rising prices, without your own reasons, often means buying near the top."
    }
  ],

  sources: [
    { title: "MoneySense: Guide to shares, what you need to know before you invest", url: "https://www.moneysense.gov.sg/guide-to-shares-what-you-need-to-know-before-you-invest/" },
    { title: "MoneySense: Understanding contracts for difference", url: "https://www.moneysense.gov.sg/investments/understanding-contracts-for-difference/" },
    { title: "MAS: Guidelines to discourage cryptocurrency trading by the general public (2022)", url: "https://www.mas.gov.sg/news/media-releases/2022/mas-issues-guidelines-to-discourage-cryptocurrency-trading-by-general-public" },
    { title: "MoneySense: Risks of digital tokens", url: "https://moneysense.gov.sg/risks-of-trading-payment-token-derivatives/" }
  ]
});
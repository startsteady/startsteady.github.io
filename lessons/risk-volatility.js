// ===== Level 21 · Building a portfolio: Risk and volatility =====
// Facts checked against MAS MoneySense (Managing investment risk) and Reuters reporting on S&P 500 bear markets
// (2020: −34%; 2007–09: −57%). Recovery maths calculated in code.
// 20 Dec 2026: worked example, key point and practice question added after the first tester round.

registerLesson({
  id: "risk-volatility",

  cards: [
    {
      title: "Risk and return go together",
      body: `
        <p>MoneySense puts it plainly: <strong>generally, the higher the potential returns, the greater the risk</strong>.</p>
        <p>Anyone promising high returns with <strong>no</strong> risk is either mistaken or scamming you. Cash in the bank is very safe but grows slowly. Shares can grow much more, but can also fall a lot.</p>`
    },
    {
      title: "Volatility: how bumpy the ride is",
      body: `
        <p><strong>Volatility</strong> is how much and how quickly a price swings up and down. A volatile stock might move 5% in a day. A steady one might barely move.</p>
        <p>Volatility isn't the same as losing money. Prices can swing a lot and still end up higher years later. But it becomes a real loss if you <strong>sell</strong> during a dip, or need the money at the wrong moment.</p>`
    },
    {
      title: "Crashes do happen",
      body: `
        <p>Even the broad US market has had big falls:</p>
        <ul>
          <li><strong>2007–2009:</strong> the S&amp;P 500 fell about <strong>57%</strong> in the global financial crisis</li>
          <li><strong>2020:</strong> it fell about <strong>34%</strong> in just over a month at the start of the pandemic</li>
        </ul>
        <p>Both times the market eventually recovered, but there's no guarantee of how long recovery takes.</p>`
    },
    {
      title: "Losses are harder to recover than they look",
      body: `
        <ul>
          <li>Fall 34% → you need about a <strong>52%</strong> gain to get back to where you started</li>
          <li>Fall 50% → you need a <strong>100%</strong> gain to break even</li>
        </ul>
        <p>Why isn't it 50%? Because you're growing from a smaller amount. Say you start with <strong>$1,000</strong>:</p>
        <ul>
          <li>It falls 50%, so you have <strong>$500</strong></li>
          <li>It then gains 50%. Half of $500 is only $250, so you have <strong>$750</strong></li>
          <li>To get from $500 back to $1,000, your money has to <strong>double</strong>. That's a 100% gain</li>
        </ul>
        <p>That's why avoiding huge losses, through diversification and not betting everything on one idea, matters so much.</p>`,
      key: "The gain you need is always bigger than the fall, and it grows quickly as falls get deeper.",
      check: {
        q: "Your $200 falls 20%, to $160. What gain do you need to get back to $200?",
        options: ["20%", "25%", "40%", "16%"],
        answer: 1,
        explain: "You need $40 more, and you're starting from $160. $40 ÷ $160 = 25%. A 20% gain would only get you to $192."
      }
    },
    {
      title: "Time is your biggest risk tool",
      body: `
        <p>MoneySense notes that the longer your investment horizon, the more time you have to <strong>ride out market fluctuations</strong>.</p>
        <ul>
          <li>Money needed <strong>within a few years</strong>: keep it in low-risk options like savings accounts or Singapore Savings Bonds</li>
          <li>Money for <strong>10+ years</strong> away: you can generally afford more ups and downs</li>
        </ul>
        <p>Your <strong>risk profile</strong> is about how much you can afford to lose, not just how much you'd like to gain.</p>`
    }
  ],

  quiz: [
    {
      q: "Someone offers an investment with \"high returns and zero risk\". What should you think?",
      options: [
        "Great deal, invest quickly",
        "It's probably a scam or misleading: higher returns come with higher risk",
        "It must be government-backed",
        "Zero-risk investments always pay the most"
      ],
      answer: 1,
      explain: "Risk and return go together. High returns with no risk is a classic red flag."
    },
    {
      q: "What does volatility measure?",
      options: [
        "How much a company earns",
        "How much and how quickly a price swings up and down",
        "How many shares a company has",
        "The dividend a company pays"
      ],
      answer: 1,
      explain: "Volatility is the bumpiness of the ride: the size and speed of price swings."
    },
    {
      q: "Your investment falls 50%. What gain do you need to get back to where you started?",
      options: ["50%", "75%", "100%", "25%"],
      answer: 2,
      explain: "$100 → $50 after a 50% fall. To get back to $100, $50 has to double, which is a 100% gain."
    },
    {
      q: "You need money for a home deposit in 2 years. Where's the most sensible place for it?",
      options: [
        "A single volatile tech stock",
        "Low-risk options like a savings account or Singapore Savings Bonds",
        "Cryptocurrency",
        "Whatever went up most last year"
      ],
      answer: 1,
      explain: "Short time horizon = little time to recover from a fall. Keep near-term money safe."
    },
    {
      q: "Why can younger investors usually afford to take more investment risk?",
      options: [
        "Young people never lose money",
        "They have more years to ride out market falls before they need the money",
        "Risk doesn't apply under 30",
        "Banks give them special protection"
      ],
      answer: 1,
      explain: "A longer horizon gives more time for markets to recover. But it still only applies to money you won't need soon."
    }
  ],

  sources: [
    { title: "MoneySense: Managing investment risk", url: "https://www.moneysense.gov.sg/investments/investment-risk/" },
    { title: "Reuters via Investing.com: The shortest bear market in S&P 500 history (2020)", url: "https://m.investing.com/news/stock-market-news/say-goodbye-to-the-shortest-bear-market-in-sp-500-history-2270085?ampMode=1" },
    { title: "Reuters via Deccan Herald: 2009 and 2002 bear markets", url: "https://www.deccanherald.com/business/say-goodbye-to-the-shortest-bear-market-in-sp-500-history-874985.html" }
  ]
});
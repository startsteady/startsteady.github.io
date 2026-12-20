// ===== Level 25 · Building a portfolio: Fees and costs =====
// Facts checked against MAS MoneySense (Unit trusts: guide to pricing and fees; Guide to shares: how to invest).
// Fee example calculated in code (monthly contributions, 7% before fees).
// 20 Dec 2026: key points and a practice question added after the first tester round (its numbers calculated in code too).

registerLesson({
  id: "fees",

  cards: [
    {
      title: "Fees are a guaranteed loss",
      body: `
        <p>Returns are never guaranteed. Fees almost always are. MoneySense points out that fund fees are usually payable <strong>whether the fund does well or badly</strong>, so your investment only grows if returns beat the fees.</p>
        <p>That makes fees one of the few things in investing you can actually control.</p>`
    },
    {
      title: "Costs when you buy and sell shares",
      body: `
        <ul>
          <li><strong>Brokerage commission:</strong> what your broker charges per trade, often a percentage of the trade or a minimum fee</li>
          <li><strong>Exchange fees:</strong> on SGX, a clearing fee and a trading access fee apply to every trade</li>
          <li><strong>GST</strong> on those fees</li>
          <li><strong>Currency conversion:</strong> buying US shares means converting SGD to USD, and the exchange rate you get usually includes a margin</li>
        </ul>
        <p>Trading often means paying these again and again.</p>`
    },
    {
      title: "Fund fees: one-off and every year",
      body: `
        <ul>
          <li><strong>Sales charge:</strong> a one-off fee when you buy some unit trusts, which can be up to a few percent</li>
          <li><strong>Management fee:</strong> charged <strong>every year</strong>. MoneySense notes actively managed funds often charge 1–2% a year, while passive (index) funds generally charge below 1%.</li>
          <li><strong>Platform or advice fees</strong> may be added on top</li>
        </ul>`,
      key: "Passive (index) funds generally charge <strong>below 1%</strong> a year. Many active funds charge <strong>1–2%</strong>. You pay it every year, in good years and bad."
    },
    {
      title: "1.6% a year doesn't sound like much…",
      body: `
        <p>Invest <strong>$300 a month for 30 years</strong> with investments returning 7% a year before fees:</p>
        <ul>
          <li>Total fees of <strong>0.2%</strong> a year → about <strong>$351,900</strong></li>
          <li>Total fees of <strong>1.8%</strong> a year → about <strong>$259,100</strong></li>
        </ul>
        <p>Same money in, same investments. The higher fee costs you about <strong>$92,800</strong>, because every dollar taken in fees also loses all its future compounding.</p>`,
      key: "A fee that looks small is taken every year, so over decades it becomes a big one.",
      check: {
        q: "Two made-up funds both earn 6% a year before fees. Fund X charges 0.5% a year and Fund Y charges 1.5%. You put $10,000 in each for 20 years. Roughly how much more do you have with Fund X?",
        options: ["About $100", "About $1,000", "About $5,100", "Nothing, they earn the same"],
        answer: 2,
        explain: "Fund X grows at 5.5% a year after fees, to about $29,200. Fund Y grows at 4.5%, to about $24,100. A 1% difference in fees cost about $5,100, which is half of what you first put in."
      }
    },
    {
      title: "How to keep costs low",
      body: `
        <ul>
          <li>Compare the <strong>total yearly cost</strong> (expense ratio plus platform fees), not just the headline</li>
          <li>Consider low-cost index funds for the core of your portfolio</li>
          <li>Don't trade too often. Each trade costs money, and frequent trading rarely helps.</li>
          <li>Ask exactly how your adviser or platform gets paid</li>
        </ul>
        <p>A cheaper fund isn't automatically better, but a more expensive one has to earn back its extra cost every single year.</p>`
    }
  ],

  quiz: [
    {
      q: "Why are fees so important in investing?",
      options: [
        "They're only charged when you make money",
        "They're usually charged whether your investment does well or badly",
        "They're tax-deductible",
        "They make your returns guaranteed"
      ],
      answer: 1,
      explain: "Fees come out regardless of performance, so your returns must beat them before you gain anything."
    },
    {
      q: "Fund A charges 0.2% a year; Fund B charges 1.8% a year. Both earn 7% before fees. Over 30 years, what happens?",
      options: [
        "They end up the same",
        "Fund A ends up with much more, because lower fees leave more to compound",
        "Fund B ends up with more, because higher fees mean better management",
        "Fees don't matter over long periods"
      ],
      answer: 1,
      explain: "In our example, the higher fee cost about $92,800 over 30 years. Small yearly differences compound into big gaps."
    },
    {
      q: "Which fee is charged EVERY year you hold a fund?",
      options: ["The sales charge", "The management fee", "The redemption fee", "The switching fee"],
      answer: 1,
      explain: "Management fees (part of the expense ratio) are charged yearly. Sales charges and redemption fees are one-off."
    },
    {
      q: "You trade the same stocks in and out every few days. What's likely to happen to your costs?",
      options: [
        "They go down",
        "They add up quickly, because every trade has fees",
        "Trading is always free",
        "Frequent trading guarantees bigger profits"
      ],
      answer: 1,
      explain: "Commissions, exchange fees and currency spreads apply to every trade, so frequent trading eats into returns."
    },
    {
      q: "According to MoneySense, how do passive (index) fund management fees generally compare with active funds?",
      options: [
        "Passive funds charge much more",
        "Passive funds generally charge below 1%, versus 1–2% for many active funds",
        "They're always identical",
        "Passive funds charge 5% a year"
      ],
      answer: 1,
      explain: "Index funds follow a list instead of paying for stock-picking research, so they're usually cheaper."
    }
  ],

  sources: [
    { title: "MoneySense: Unit trusts, guide to pricing and fees", url: "https://www.moneysense.gov.sg/unit-trusts-guide/" },
    { title: "MoneySense: Guide to shares, how to invest (transaction costs)", url: "https://moneysense.gov.sg/guide-to-shares-how-to-invest" }
  ]
});
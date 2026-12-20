// ===== Level 22 · Building a portfolio: The power of compounding =====
// All examples calculated in code (monthly contributions, monthly compounding). Returns are illustrative, not
// guaranteed. Investment horizon point per MAS MoneySense (Managing investment risk).

registerLesson({
  id: "compounding",

  cards: [
    {
      title: "Growth on top of growth",
      body: `
        <p>You met compound interest in the banks level. With investing it works the same way: your returns earn returns of their own, and the snowball gets bigger the longer it rolls.</p>
        <p>$10,000 growing at <strong>7% a year</strong>:</p>
        <ul>
          <li>After 10 years: about <strong>$19,700</strong></li>
          <li>After 20 years: about <strong>$38,700</strong></li>
          <li>After 30 years: about <strong>$76,100</strong></li>
          <li>After 40 years: about <strong>$149,700</strong></li>
        </ul>
        <p>Notice how each decade adds more than the one before.</p>`
    },
    {
      title: "Starting early beats starting big",
      body: `
        <p>Two friends each invest <strong>$200 a month</strong>, earning 5% a year, until age 65:</p>
        <ul>
          <li><strong>Mei starts at 25:</strong> puts in $96,000 → ends with about <strong>$305,000</strong></li>
          <li><strong>Jun starts at 35:</strong> puts in $72,000 → ends with about <strong>$166,000</strong></li>
        </ul>
        <p>Jun would need to invest <strong>$400 a month</strong>, double, from 35 just to catch up with Mei. Those extra 10 years are worth a lot.</p>`
    },
    {
      title: "Three things make it work",
      body: `
        <ul>
          <li><strong>Time:</strong> the most powerful ingredient. Start as early as you can.</li>
          <li><strong>Consistency:</strong> adding regularly, even small amounts, keeps the snowball growing</li>
          <li><strong>Leaving it alone:</strong> taking money out, or selling in a panic, breaks the chain</li>
        </ul>
        <p>Reinvesting dividends instead of spending them also helps the snowball grow.</p>`
    },
    {
      title: "It works against you too",
      body: `
        <p>Compounding isn't only for growth:</p>
        <ul>
          <li><strong>Debt:</strong> unpaid credit card interest compounds, which is why balances snowball</li>
          <li><strong>Fees:</strong> a 1–2% yearly fee is taken every year, and the money it removes can't compound for you</li>
          <li><strong>Inflation:</strong> rising prices compound and shrink what your cash can buy</li>
        </ul>`
    },
    {
      title: "Keep expectations realistic",
      body: `
        <p>The 5% and 7% figures here are just examples. Real investments don't grow smoothly every year. Some years are up a lot, some are down. Nothing is guaranteed.</p>
        <p>Compounding rewards patience, not speed. It's the opposite of trying to get rich quickly, and that's exactly the habit Start Steady wants to build.</p>`
    }
  ],

  quiz: [
    {
      q: "What's the most powerful ingredient in compounding?",
      options: ["Luck", "Time", "Picking hot stocks", "Checking prices every day"],
      answer: 1,
      explain: "The longer your money compounds, the bigger the effect. Starting early matters more than starting big."
    },
    {
      q: "Mei invests $200/month from 25; Jun invests $200/month from 35. Both stop at 65 with the same returns. Who likely ends with more?",
      options: [
        "Jun, because he's older and wiser",
        "Mei, because her money has 10 extra years to compound",
        "They end up the same",
        "Neither, investing doesn't grow"
      ],
      answer: 1,
      explain: "Mei's extra 10 years let her returns build on themselves much longer. In the example she ends with nearly twice as much."
    },
    {
      q: "Which habit breaks the compounding chain?",
      options: [
        "Adding a little every month",
        "Reinvesting dividends",
        "Regularly taking money out or panic-selling",
        "Starting early"
      ],
      answer: 2,
      explain: "Withdrawing money or selling in a panic removes the base that future returns grow on."
    },
    {
      q: "How does compounding work AGAINST you?",
      options: [
        "It doesn't, it only helps",
        "Unpaid credit card interest and yearly fees compound too",
        "It makes savings accounts illegal",
        "It only affects people over 65"
      ],
      answer: 1,
      explain: "Debt interest snowballs, and fees taken every year remove money that would otherwise compound for you."
    },
    {
      q: "An investment grows 7% one year. What can you expect next year?",
      options: [
        "Exactly 7% again, guaranteed",
        "It could be higher, lower, or even negative",
        "It will be 14%",
        "It will be 0%"
      ],
      answer: 1,
      explain: "Returns vary every year. Long-term averages are just averages, and no year is guaranteed."
    }
  ],

  sources: [
    { title: "MoneySense: Managing investment risk (investment horizon)", url: "https://www.moneysense.gov.sg/investments/investment-risk/" },
    { title: "MoneySense: What is investing?", url: "https://moneysense.gov.sg/what-is-investing" }
  ]
});
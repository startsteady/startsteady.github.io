// ===== Level 13 · Protecting yourself: Spotting scams =====
// Facts checked against the Singapore Police Force (Annual Scam and Cybercrime Brief 2025; police advisories on
// government officials impersonation scams, 2024–2026).
// 20 Dec 2026: key point and practice question added to card 4 after the first tester round.
// "Go deeper" card (added 6 Dec 2026; cards and quiz untouched for the tester round) checked against ScamShield
// (I've been scammed, last updated 3 Jun 2026: four steps, Police Hotline 1800-255-0000, repeat-scam warning).

registerLesson({
  id: "spotting-scams",

  cards: [
    {
      title: "Scams are a big deal here",
      body: `
        <p>In 2025, people in Singapore lost about <strong>$913 million</strong> to scams, according to the Singapore Police Force. That was down from about $1.1 billion in 2024, but it's still a huge amount.</p>
        <p>Scammers aren't just after older people. Young adults get targeted a lot too, especially through jobs, online shopping and investing.</p>`
    },
    {
      title: "The most common scams",
      body: `
        <p>By number of cases, the top scam types in 2025 were:</p>
        <ul>
          <li><strong>E-commerce:</strong> you pay for an item, like concert tickets or trading cards, and it never arrives</li>
          <li><strong>Phishing:</strong> fake messages or websites that steal your login details or card number</li>
          <li><strong>Job scams:</strong> "easy money" for liking posts or doing tasks, but first you have to pay in</li>
          <li><strong>Investment scams:</strong> promises of high, "guaranteed" returns</li>
          <li><strong>Government officials impersonation:</strong> fake police, MAS or other officers who say you're in trouble</li>
        </ul>`
    },
    {
      title: "Red flags",
      body: `
        <ul>
          <li><strong>Urgency or fear:</strong> "Act now or you'll be arrested", or "only 2 spots left"</li>
          <li><strong>Too good to be true:</strong> big returns with no risk, or easy money for simple tasks</li>
          <li><strong>Asking for secrets:</strong> your OTP, Singpass, or bank login</li>
          <li><strong>Strange payment requests:</strong> transferring money to a "safety account", paying in crypto or gift cards, or paying upfront to get a job</li>
          <li><strong>Moving you elsewhere:</strong> to WhatsApp or Telegram, or asking you to install an app from a link</li>
        </ul>`
    },
    {
      title: "What the government will never do",
      body: `
        <p>Singapore government officials, including the police and MAS, will <strong>never</strong>:</p>
        <ul>
          <li>ask you to transfer or hand over money, gold or cryptocurrency</li>
          <li>ask you to disclose your banking log-in details</li>
          <li>ask you to install apps from unofficial app stores</li>
          <li>transfer your call to the police or another government official</li>
        </ul>
        <p>If someone claiming to be an official does any of these, it's a scam. Hang up.</p>`,
      key: "The police will <strong>never</strong> ask you to move your money, not even to \"keep it safe\". Hang up, then call <strong>1799</strong> to check.",
      check: {
        q: "A \"police officer\" video-calls you in uniform. He knows your full name and shows you a case file. He says your savings are safe only if you move them to a police account today. What do you do?",
        options: [
          "Move the money, because he's in uniform and knows your name",
          "Move half of it, to be careful",
          "Hang up and call 1799 to check",
          "Stay on the call and ask for his badge number"
        ],
        answer: 2,
        explain: "Names, uniforms and documents can all be faked. What gives it away is the request: real officers never ask you to transfer money. Hang up, and call the number yourself so you know who you're talking to."
      }
    },
    {
      title: "Add, Check, Tell",
      body: `
        <ul>
          <li><strong>ADD</strong> the ScamShield app and security features: two-factor authentication, transaction limits, and your bank's <strong>Money Lock</strong> to lock away part of your savings.</li>
          <li><strong>CHECK</strong> for scam signs with official sources. Call the 24/7 <strong>ScamShield Helpline at 1799</strong>, or ask someone you trust.</li>
          <li><strong>TELL</strong> the authorities, your family and friends. If money has gone out, call your bank <strong>immediately</strong>.</li>
        </ul>`
    }
  ],

  quiz: [
    {
      q: "Someone calls saying they're from the police and asks you to move your savings into a \"safety account\" for an investigation. What is it?",
      options: [
        "A normal police procedure",
        "A scam: the police will never ask you to transfer money",
        "Fine if they know your name",
        "Fine if the number looks local"
      ],
      answer: 1,
      explain: "Government officials, including the police, will never ask you to transfer money. Hang up and call 1799 to check."
    },
    {
      q: "Which of these is a classic job scam sign?",
      options: [
        "A formal interview with HR",
        "Being paid for simple tasks, then asked to pay money to unlock bigger earnings",
        "A written employment contract",
        "A company website with a physical address"
      ],
      answer: 1,
      explain: "Real jobs pay you. If you have to pay in to earn, it's a scam."
    },
    {
      q: "A message asks for your bank OTP to \"verify your account\". What should you do?",
      options: [
        "Send it quickly so the account isn't frozen",
        "Never share it: no real bank or agency will ask for your OTP",
        "Share it only if the message has the bank's logo",
        "Reply asking them to call you"
      ],
      answer: 1,
      explain: "Your OTP is the key to your account. Logos and caller IDs can be faked, so never share it."
    },
    {
      q: "What's the 24/7 ScamShield Helpline number in Singapore?",
      options: ["999", "1799", "1800 123 4567", "995"],
      answer: 1,
      explain: "Call 1799 to check if something is a scam. For urgent police help, call 999."
    },
    {
      q: "You realise you've just transferred money to a scammer. What's the FIRST thing to do?",
      options: [
        "Wait a few days to see if they return it",
        "Call your bank immediately, then report it to the police",
        "Send more money to \"unlock\" a refund",
        "Delete the chat and forget about it"
      ],
      answer: 1,
      explain: "Speed matters. Your bank may be able to stop or trace the transfer. Then make a police report."
    }
  ],

  deeper: {
    checked: "2026-12-06",
    title: "What to do if you've been scammed",
    teaser: "The four steps ScamShield says to take straight away, and how to avoid being scammed twice. About 2 minutes.",
    body: `
      <p>Act fast: the sooner you move, the better the chance of limiting your losses. ScamShield's four steps:</p>
      <p><strong>1. Contact your bank immediately</strong></p>
      <ul>
        <li>Call your bank's <strong>anti-scam hotline</strong> (ScamShield lists them all), or use its <strong>Kill Switch</strong> to freeze your accounts quickly.</li>
        <li>Speed matters: it's much harder for the police to recover money once it has been sent out of Singapore.</li>
      </ul>
      <p><strong>2. File a police report</strong></p>
      <ul>
        <li>Report online, or in person at a Neighbourhood Police Centre or Post.</li>
        <li>Include as much detail as you can: the scammer's phone number, account details, and screenshots of chats, posts or ads.</li>
        <li>For urgent help, call <strong>999</strong>. To share information about scams, call the Police Hotline on <strong>1800-255-0000</strong>.</li>
      </ul>
      <p><strong>3. Secure your accounts and tell your contacts</strong></p>
      <ul>
        <li>If your email or social media was hacked, change your password straight away and turn on two-factor authentication.</li>
        <li>Tell all your contacts, and report it to the email or social media provider.</li>
      </ul>
      <p><strong>4. Report to the platform</strong></p>
      <p>For shopping scams, also report the seller to the platform (for example, the marketplace app) so they can act against them.</p>
      <p><strong>Watch out for a second scam</strong></p>
      <p>ScamShield warns that scammers may come back pretending to be the authorities, to try to scam you again. Be extra careful with anyone who contacts you about your case or offers to get your money back, and check with 1799 first.</p>
      <p><strong>Look after yourself too</strong></p>
      <p>Being scammed can happen to anyone, and it's upsetting. Talk to family or friends. ScamShield also lists support services if you need more help.</p>
      <p>Not sure if something is a scam? Call the 24/7 <strong>ScamShield Helpline at 1799</strong>.</p>`,
    sources: [
      { title: "ScamShield: I've been scammed", url: "https://www.scamshield.gov.sg/i-have-been-scammed/" },
      { title: "ScamShield", url: "https://www.scamshield.gov.sg" }
    ]
  },

  sources: [
    { title: "SPF: Annual Scam and Cybercrime Brief 2025", url: "https://www.police.gov.sg/-/media/SPF/Advisories/Scams/Annual-Scam-and-Cybercrime-Brief-2025.pdf" },
    { title: "SPF: Advisory on government officials impersonation scams (Jul 2026)", url: "https://www.police.gov.sg/media-hub/news/2026/07/20260719_police_advisory_on_government_officials_impersonation_scams_involving_telephone_numbers" },
    { title: "SPF & MAS: Joint advisory on impersonation scams (Money Lock)", url: "https://www.police.gov.sg/media-hub/news/2024/20241130_joint_advisory_on_rise_in_government_official_impersonation_scam" },
    { title: "ScamShield", url: "https://www.scamshield.gov.sg" }
  ]
});
// Hall of Blow-ups (museum of famous trading disasters) + On This Day in market history
(() => {
  const A = window.Arcade, CH = A.CH, $ = s => document.querySelector(s);
  const CAUSE = { Leverage: "#D34843", Crowding: "#FF7A3D", "Fat tails": "#C08BFF", Liquidity: "#5BD6D6", Fraud: "#FFD166", "Hidden losses": "#FFD166", "Doubling down": "#FF7A3D", "Tech failure": "#5B9BFF", Concentration: "#D34843", "Short squeeze": "#7BD389", "Selling volatility": "#C08BFF", "Gap risk": "#5B9BFF", "Contract mechanics": "#5BD6D6", "Weak controls": "#FFD166", "Hidden risk": "#FFD166" };

  const HALL = [
    { id: "ltcm", name: "Long-Term Capital Management", short: "LTCM", year: 1998, where: "Greenwich, USA", damage: "About $4.6 billion lost in under four months",
      causes: ["Leverage", "Crowding", "Liquidity", "Fat tails"],
      hook: "Two Nobel Prize winners, the smartest traders on Wall Street, and a model that said this couldn't happen.",
      ch: [["The setup", "John Meriwether, a star bond trader from Salomon Brothers, launched LTCM in 1994. His partners included Myron Scholes and Robert Merton, who shared the 1997 Nobel Prize in economics for their work on pricing options. The fund returned roughly 40% a year after fees in 1995 and 1996."],
        ["The bet", "LTCM's core trades were convergence bets: buy a bond that looked slightly cheap, short a nearly identical one that looked slightly expensive, and wait for the tiny gap to close. Each trade made very little, so the fund used enormous leverage: around $125 billion of assets on under $5 billion of capital, plus derivatives with a face value of over $1 trillion."],
        ["The crack", "On 17 August 1998, Russia defaulted on its domestic debt and devalued the rouble. Investors everywhere ran to the safest, most liquid bonds and sold everything else. The gaps LTCM had bet on narrowing widened instead, in almost every market at the same time, because many other funds held the same trades."],
        ["The collapse", "By September the fund had lost most of its capital, and its positions were too big to sell without crashing the markets it traded in. On 23 September 1998 the Federal Reserve Bank of New York brought 14 banks together to inject $3.6 billion and take control. The fund was wound down by 2000."]],
      timeline: [["1994", "LTCM opens"], ["1995–96", "Roughly 40% a year after fees"], ["1997", "Scholes and Merton win the Nobel"], ["17 Aug 1998", "Russia defaults"], ["Sep 1998", "Capital collapses"], ["23 Sep 1998", "$3.6bn rescue by 14 banks"]],
      stats: [["~25×", "balance-sheet leverage"], ["$1T+", "derivatives face value"], ["4 months", "to lose ~$4.6bn"]],
      lesson: "Many small trades that all depend on calm, liquid markets are really one big trade. Leverage turned tiny gaps into a fatal loss, and the crowd made the exit impossible.",
      mirror: "A trader running many 'different' leveraged positions that all win when markets are calm and all lose when they panic.",
      codes: ["leverage", "correlation-crash", "liquidity-risk", "fat-tails", "margin-call"] },
    { id: "barings", name: "Barings Bank", short: "Barings", year: 1995, where: "Singapore / London", damage: "£827 million lost, more than the bank's entire capital",
      causes: ["Hidden losses", "Doubling down", "Weak controls", "Leverage"],
      hook: "Britain's oldest merchant bank, founded in 1762, was brought down by one trader and an account numbered 88888.",
      ch: [["The setup", "Nick Leeson ran Barings' futures trading in Singapore. Unusually, he also controlled the back office that recorded and settled his own trades. In London he was seen as a star who made large, steady profits."],
        ["The bet", "In reality Leeson was making unauthorised bets on Japan's Nikkei index, including selling options, and hiding the losses in an error account numbered 88888. Each time losses grew, he traded bigger to win them back."],
        ["The crack", "On 17 January 1995 the Kobe earthquake hit Japan and the Nikkei fell sharply. Leeson's option positions lost heavily. Instead of cutting, he bought huge amounts of Nikkei futures, betting the market would bounce."],
        ["The collapse", "It kept falling. Leeson fled Singapore on 23 February 1995, and on 26 February the bank was declared insolvent. Dutch bank ING bought Barings for £1. Leeson was later jailed in Singapore."]],
      timeline: [["1762", "Barings founded"], ["1992", "Account 88888 starts hiding losses"], ["17 Jan 1995", "Kobe earthquake"], ["Feb 1995", "Leeson doubles down on Nikkei futures"], ["23 Feb 1995", "Leeson flees"], ["26 Feb 1995", "Barings collapses; sold to ING for £1"]],
      stats: [["£827m", "total losses"], ["233 years", "of history ended"], ["£1", "sale price to ING"]],
      lesson: "Doubling down to win back losses is a Martingale. And when the person taking the risk also checks the risk, nobody is checking.",
      mirror: "Averaging down on a losing F&O position, again and again, because closing it would make the loss real.",
      codes: ["martingale", "sunk-cost-fallacy", "option-selling", "leverage"] },
    { id: "harshad-mehta", name: "The 1992 Securities Scam", short: "1992 Scam", year: 1992, where: "Bombay, India", damage: "Roughly ₹4,000 crore diverted from the banking system (commonly cited figure)",
      causes: ["Fraud", "Leverage", "Crowding"],
      hook: "The Sensex more than tripled in a year. Much of the fuel turned out to be money that wasn't supposed to be in the stock market at all.",
      ch: [["The setup", "In the early 1990s Indian banks traded government securities through brokers, using short-term 'ready forward' deals and paper bank receipts (BRs), with weak checks on where the money actually went. Broker Harshad Mehta became the most famous name on Dalal Street, nicknamed the Big Bull."],
        ["The bet", "Using these deals, large sums of bank money were routed into brokers' accounts and then into shares. Prices of favourite stocks such as ACC soared, and the Sensex more than tripled in about a year. Many investors piled in, believing the rally reflected India's new economic reforms."],
        ["The crack", "On 23 April 1992, journalist Sucheta Dalal exposed the scheme in The Times of India. Banks discovered that securities they thought they owned weren't there."],
        ["The collapse", "The market fell sharply in the months that followed and many investors were badly hurt. Mehta faced numerous criminal cases and died in judicial custody in 2001. The scandal sped up reforms, including a stronger SEBI and screen-based trading at the new National Stock Exchange, which began trading in 1994."]],
      timeline: [["1991", "Economic reforms; markets start to boom"], ["1991–92", "Sensex more than triples"], ["23 Apr 1992", "Scam exposed in The Times of India"], ["1992", "Market crashes; investigations begin"], ["1994", "NSE launches screen-based trading"], ["2001", "Mehta dies in custody"]],
      stats: [["~₹4,000 cr", "commonly cited size"], ["3×+", "Sensex rise in about a year"], ["1994", "NSE screen trading begins"]],
      lesson: "A rally powered by borrowed (or misused) money ends when the money stops. When everyone is buying because everyone else is buying, ask where the money is coming from.",
      mirror: "Buying a stock because it keeps going up and everyone is talking about it, without knowing what is driving the buying.",
      codes: ["herding", "leverage", "narrative-fallacy", "liquidity-risk"] },
    { id: "amaranth", name: "Amaranth Advisors", short: "Amaranth", year: 2006, where: "Greenwich, USA", damage: "About $6 billion lost, most of it in a few weeks",
      causes: ["Concentration", "Leverage", "Liquidity"],
      hook: "A hedge fund that became so big in one corner of the natural gas market that it couldn't get out.",
      ch: [["The setup", "Amaranth was a multi-strategy hedge fund managing over $9 billion. Its natural gas trader, Brian Hunter, made large profits in 2005, when hurricanes sent gas prices soaring."],
        ["The bet", "Hunter built enormous positions in natural gas futures, mainly spreads between winter and spring contracts, betting that winter gas would stay expensive. In some contracts Amaranth held a very large share of all open positions."],
        ["The crack", "The 2006 hurricane season was calm and gas inventories were high. In September 2006 the winter–spring spreads collapsed."],
        ["The collapse", "Because its positions were so large, selling them pushed prices further against it. Amaranth lost about $6 billion within weeks, transferred its energy book to JPMorgan and Citadel, and shut down."]],
      timeline: [["2005", "Big gains on hurricane-driven gas prices"], ["2006", "Positions grow even larger"], ["Sep 2006", "Gas spreads collapse"], ["Late Sep 2006", "Energy book sold; fund winds down"]],
      stats: [["~$6bn", "lost"], ["Weeks", "for most of the loss"], ["1", "trader's book"]],
      lesson: "If your position is a big part of the market, you don't have a price, you have a problem. Liquidity disappears when everyone knows you need to sell.",
      mirror: "A large position in an illiquid small-cap or a far-out option strike where you are a big share of daily volume.",
      codes: ["liquidity-risk", "market-impact", "leverage", "overconfidence"] },
    { id: "knight-capital", name: "Knight Capital", short: "Knight", year: 2012, where: "New Jersey, USA", damage: "About $440 million lost in 45 minutes",
      causes: ["Tech failure", "Weak controls"],
      hook: "No bad bet, no fraud, no crash. Just old code that woke up at 9:30 in the morning.",
      ch: [["The setup", "Knight Capital was one of the largest market makers in US stocks, handling a large share of retail trading volume."],
        ["The bet", "There wasn't one. Knight was rolling out new software for a new NYSE programme. The update reached seven of its eight servers. On the eighth, a repurposed setting switched on long-dead test code."],
        ["The crack", "When markets opened on 1 August 2012, that server began firing off millions of orders in about 150 stocks, buying high and selling low over and over."],
        ["The collapse", "It took about 45 minutes to stop it. Knight lost around $440 million, more than its capital buffer, and its shares fell about 75% in two days. Investors rescued it, and it merged with another firm in 2013."]],
      timeline: [["31 Jul 2012", "Software update deployed"], ["1 Aug 2012, 9:30", "Rogue orders begin"], ["~10:15", "Systems shut down"], ["Aug 2012", "Emergency rescue"], ["2013", "Merges into KCG"]],
      stats: [["45 min", "of runaway trading"], ["~$440m", "lost"], ["~150", "stocks hit"]],
      lesson: "Operational risk is real risk. Every automated system needs limits, monitoring and a kill switch.",
      mirror: "An algo or bot with no daily loss limit, or a mistyped quantity (a 'fat finger') with no confirmation step.",
      codes: ["market-making", "market-impact"] },
    { id: "swiss-franc", name: "The Swiss Franc Shock", short: "CHF 2015", year: 2015, where: "Zurich / global FX", damage: "The franc jumped about 30% in minutes; several brokers were wiped out",
      causes: ["Gap risk", "Leverage", "Crowding"],
      hook: "The central bank promised a floor. Three days after calling it a cornerstone, it pulled it away without warning.",
      ch: [["The setup", "From September 2011 the Swiss National Bank capped the franc at 1.20 per euro and promised to defend that level with unlimited intervention."],
        ["The bet", "Many traders treated the floor as a safety net, buying euros near 1.20 with high leverage, expecting the SNB to stop any fall."],
        ["The crack", "On 15 January 2015, with no warning, the SNB scrapped the floor."],
        ["The collapse", "The euro fell from 1.20 to around 0.85 francs within minutes before recovering part of the move. Stop-loss orders were filled far below their levels because there were no buyers in between. Some clients lost more than their entire deposits; broker FXCM needed an emergency $300 million loan and Alpari UK became insolvent."]],
      timeline: [["Sep 2011", "SNB sets the 1.20 floor"], ["12 Jan 2015", "SNB official calls the floor a cornerstone"], ["15 Jan 2015", "Floor removed; franc soars"], ["Days after", "Brokers report huge client losses"]],
      stats: [["~30%", "move in minutes"], ["1.20 → ~0.85", "EUR/CHF intraday"], ["$300m", "FXCM rescue loan"]],
      lesson: "A promise is not a law of physics. Stop-losses don't protect you against gaps, and leverage turns a gap into a debt.",
      mirror: "A leveraged position held over a budget, election or policy announcement, trusting a stop-loss to cap the damage.",
      codes: ["stop-loss", "leverage", "black-swan", "fat-tails"] },
    { id: "volmageddon", name: "Volmageddon", short: "XIV 2018", year: 2018, where: "New York, USA", damage: "XIV lost over 90% of its value in an evening",
      causes: ["Selling volatility", "Crowding", "Leverage"],
      hook: "For two years, betting against fear was the easiest trade in the world. Then fear doubled in a day.",
      ch: [["The setup", "2017 was one of the calmest years ever for US stocks. Products that bet against volatility, such as XIV, rose strongly and became popular with retail investors."],
        ["The bet", "These products were short VIX futures and rebalanced every day. They earned money as long as volatility stayed low. In other words, they were selling insurance."],
        ["The crack", "On 5 February 2018 the S&P 500 fell about 4%, and the VIX index jumped about 116% in a single day, its largest one-day percentage rise on record."],
        ["The collapse", "To rebalance, the products had to buy VIX futures late in the day, pushing them even higher. XIV's value collapsed by more than 90% and Credit Suisse announced it would be terminated."]],
      timeline: [["2017", "Record calm; short-vol products boom"], ["2 Feb 2018", "Stocks start to wobble"], ["5 Feb 2018", "VIX +116%; XIV collapses after hours"], ["6 Feb 2018", "Termination announced"]],
      stats: [["+116%", "VIX in one day"], ["−90%+", "XIV value"], ["1 day", "to erase years of gains"]],
      lesson: "Selling insurance pays small and often, then loses big and suddenly. When everyone sells the same insurance, the hedging itself can cause the crash.",
      mirror: "Selling options every week because 'they always expire worthless', with no protection against a big move.",
      codes: ["option-selling", "variance-risk-premium", "skewness", "volatility-clustering"] },
    { id: "oil-negative", name: "Oil at −$37", short: "Oil 2020", year: 2020, where: "Cushing, USA", damage: "A US oil futures contract settled at −$37.63 a barrel",
      causes: ["Contract mechanics", "Liquidity", "Crowding"],
      hook: "Buyers were paid to take oil off sellers' hands, because there was nowhere left to put it.",
      ch: [["The setup", "COVID-19 lockdowns in early 2020 crushed demand for oil. Storage tanks at Cushing, Oklahoma, the delivery point for the main US oil futures contract, filled up fast."],
        ["The bet", "Many investors, including retail buyers of oil funds and bank products, bet that oil was cheap and would bounce, holding the nearest futures contract."],
        ["The crack", "The May 2020 contract was about to expire. Anyone still holding it would have to take physical delivery of oil in Cushing, and there was no storage available."],
        ["The collapse", "On 20 April 2020 holders scrambled to sell at any price, and the contract settled at −$37.63, the first negative close in its history. Some retail investors, including buyers of a Bank of China oil product, lost more than they had invested."]],
      timeline: [["Mar 2020", "Lockdowns crush demand"], ["Apr 2020", "Storage fills up"], ["20 Apr 2020", "May contract settles at −$37.63"], ["21 Apr 2020", "Contract expires"]],
      stats: [["−$37.63", "settlement price"], ["First", "negative close ever"], ["1 day", "before expiry"]],
      lesson: "A futures contract is not a price ticker. Know exactly what you own, how it expires and what happens if you're still holding it.",
      mirror: "Holding a derivative into expiry without understanding settlement, physical delivery or how the price is calculated.",
      codes: ["liquidity-risk", "leverage", "black-swan"] },
    { id: "gamestop", name: "GameStop vs Melvin Capital", short: "GME 2021", year: 2021, where: "Online / New York", damage: "Melvin Capital lost about 53% in January 2021",
      causes: ["Short squeeze", "Crowding", "Concentration"],
      hook: "A hedge fund bet against a struggling video game shop. The internet bet the other way.",
      ch: [["The setup", "GameStop was one of the most heavily shorted stocks in the US, with more shares sold short than freely available to trade. Hedge fund Melvin Capital was a well-known short seller of the stock."],
        ["The bet", "Short sellers profit if a price falls, but their potential loss is unlimited if it rises. They also have to buy shares back to close the position."],
        ["The crack", "In January 2021, retail traders organising on Reddit's WallStreetBets bought the shares and short-dated call options. As the price rose, short sellers had to buy back, and option dealers had to buy shares to hedge, pushing it higher still."],
        ["The collapse", "GameStop went from about $20 at the start of January to an intraday high of $483 on 28 January. Melvin needed a $2.75 billion injection from other firms and ended the month down about 53%. It shut down in 2022. Several brokers restricted buying on 28 January."]],
      timeline: [["Early Jan 2021", "GME around $20"], ["25 Jan 2021", "Melvin gets $2.75bn rescue"], ["28 Jan 2021", "Intraday high of $483; brokers restrict buying"], ["2022", "Melvin closes"]],
      stats: [["~$20 → $483", "GME in January"], ["−53%", "Melvin in a month"], ["$2.75bn", "rescue capital"]],
      lesson: "Short positions can lose without limit, and crowded shorts are fuel for a squeeze. Being right eventually doesn't help if you can't survive the meantime.",
      mirror: "Selling naked calls or shorting a stock that's popular with a crowd, without a stop.",
      codes: ["gamma-squeeze", "herding", "liquidity-risk", "leverage"] },
    { id: "archegos", name: "Archegos Capital", short: "Archegos", year: 2021, where: "New York, USA", damage: "Banks lost over $10 billion; the family office was wiped out in days",
      causes: ["Leverage", "Concentration", "Hidden risk"],
      hook: "A family office that most people had never heard of held positions so large that its collapse cost banks billions.",
      ch: [["The setup", "Archegos was the private family office of Bill Hwang. Because it managed only its own money, it faced few disclosure rules."],
        ["The bet", "Hwang built huge, concentrated positions in a handful of stocks, including ViacomCBS and several Chinese tech companies, using total return swaps with several banks. Each bank saw only its own slice, so nobody saw the full leverage."],
        ["The crack", "On 22 March 2021 ViacomCBS announced a new share sale and its stock started falling. Archegos couldn't meet the banks' margin calls."],
        ["The collapse", "On 26 March 2021 banks raced to sell the shares they held as collateral in huge blocks. Those that moved fastest lost little; Credit Suisse lost about $5.5 billion and Nomura about $2.9 billion. Hwang was convicted of fraud and market manipulation in 2024."]],
      timeline: [["2020", "Positions grow through swaps"], ["22 Mar 2021", "ViacomCBS share sale"], ["26 Mar 2021", "Fire sales by banks"], ["Apr 2021", "Bank losses revealed"], ["2024", "Hwang convicted"]],
      stats: [["$10bn+", "total bank losses"], ["~$5.5bn", "Credit Suisse loss"], ["Days", "from peak to zero"]],
      lesson: "Leverage plus concentration plus nobody seeing the whole picture is how fortunes vanish in days.",
      mirror: "Borrowing from several places (margin, loans, F&O) so no one, including you, sees the full risk.",
      codes: ["leverage", "margin-call", "liquidity-risk", "market-impact"] },
    { id: "nickel", name: "The Nickel Squeeze", short: "Nickel 2022", year: 2022, where: "London Metal Exchange", damage: "Nickel more than doubled in about a day; the exchange cancelled billions of dollars of trades",
      causes: ["Short squeeze", "Concentration", "Liquidity"],
      hook: "The world's biggest nickel producer was short nickel. Then the price went past $100,000 a tonne.",
      ch: [["The setup", "Tsingshan, the world's largest nickel producer, held a very large short position on the London Metal Exchange, partly to hedge its own production."],
        ["The bet", "A producer shorting what it makes is normal hedging. But the position was huge, and much of it was held through banks and brokers outside the exchange."],
        ["The crack", "Russia's invasion of Ukraine in February 2022 raised fears about supply, as Russia is a major nickel producer. Prices climbed, and shorts rushed to buy back."],
        ["The collapse", "On 8 March 2022 nickel briefly topped $100,000 a tonne, more than double its level days earlier. The LME suspended trading and cancelled that morning's trades, an extraordinary step that angered traders on the winning side. Nickel trading stayed suspended for about a week."]],
      timeline: [["24 Feb 2022", "Russia invades Ukraine"], ["7 Mar 2022", "Nickel surges"], ["8 Mar 2022", "Above $100,000/t; trading halted"], ["16 Mar 2022", "Trading resumes with limits"]],
      stats: [["$100k+", "per tonne, intraday"], ["~2×", "in about a day"], ["~1 week", "market closed"]],
      lesson: "Big short positions can be squeezed, and when things get extreme, exchanges can change the rules mid-game.",
      mirror: "A short position in an illiquid market, assuming you can always buy back.",
      codes: ["liquidity-risk", "margin-call", "black-swan"] }
  ];

  // On this day: date → event. Month is 1-12.
  const DAYS = [
    [1, 1, 1999, "The euro launches as an electronic currency for 11 countries.", null],
    [1, 15, 2015, "The Swiss National Bank scraps its franc cap; the franc jumps about 30% in minutes.", "swiss-franc"],
    [1, 17, 1995, "The Kobe earthquake hits Japan. Nick Leeson's Nikkei bets start to unravel Barings.", "barings"],
    [1, 21, 2008, "The Sensex falls about 1,400 points, its biggest point fall at the time.", null],
    [1, 22, 2008, "Indian markets halt trading after a 10% fall in the morning session.", null],
    [1, 24, 2023, "Hindenburg Research publishes its report on the Adani Group; the group's shares fall sharply in the weeks after.", null],
    [1, 28, 2021, "GameStop hits an intraday high of $483 and several brokers restrict buying.", "gamestop"],
    [2, 5, 2018, "Volmageddon: the VIX jumps about 116% and short-volatility products collapse.", "volmageddon"],
    [2, 24, 2022, "Russia invades Ukraine; the Sensex falls about 2,700 points in a day.", null],
    [2, 26, 1995, "Barings, Britain's oldest merchant bank, is declared insolvent.", "barings"],
    [3, 8, 2022, "Nickel tops $100,000 a tonne; the LME halts trading and cancels trades.", "nickel"],
    [3, 9, 2009, "The S&P 500 hits its financial-crisis low.", null],
    [3, 10, 2000, "The Nasdaq peaks at the height of the dot-com bubble. It would fall nearly 80% over the next two and a half years.", null],
    [3, 10, 2023, "Silicon Valley Bank collapses after a run on deposits.", null],
    [3, 13, 2020, "Indian markets hit a 10% lower circuit soon after the open, then rebound sharply the same day.", null],
    [3, 16, 2008, "JPMorgan agrees to buy Bear Stearns in a Fed-backed rescue.", null],
    [3, 19, 2023, "UBS agrees to take over Credit Suisse in a government-brokered deal.", null],
    [3, 23, 2020, "The Nifty falls about 13% in a day as COVID lockdowns spread.", null],
    [3, 26, 2021, "Banks dump billions of dollars of Archegos-linked shares in block sales.", "archegos"],
    [4, 20, 2020, "A US oil futures contract settles at −$37.63 a barrel.", "oil-negative"],
    [4, 23, 1992, "Sucheta Dalal exposes the securities scam in The Times of India.", "harshad-mehta"],
    [5, 6, 2010, "The Flash Crash: US stocks plunge and rebound within minutes.", null],
    [5, 18, 2009, "The Sensex jumps about 17% after election results; trading is halted after the upper circuit is hit.", null],
    [6, 4, 2024, "Indian election results day: the Sensex falls about 5.7%.", null],
    [6, 24, 2016, "The UK votes to leave the EU; the pound falls to a 31-year low.", null],
    [7, 24, 1991, "India's landmark 1991 Union Budget is presented, a key step in the economic reforms.", null],
    [8, 1, 2012, "Knight Capital loses about $440 million in 45 minutes to a software glitch.", "knight-capital"],
    [8, 5, 2024, "A global sell-off: Japan's Nikkei falls about 12% as the yen carry trade unwinds.", null],
    [8, 9, 2007, "BNP Paribas freezes three funds over US subprime exposure, in the same week as the Quant Quake.", null],
    [8, 15, 1971, "President Nixon ends the US dollar's convertibility into gold.", null],
    [8, 17, 1998, "Russia defaults on its domestic debt, the shock that sinks LTCM.", "ltcm"],
    [9, 15, 2008, "Lehman Brothers files for bankruptcy, the largest in US history.", null],
    [9, 16, 1992, "Black Wednesday: the pound leaves the European exchange-rate mechanism; George Soros's bet against it pays off.", null],
    [9, 23, 1998, "The New York Fed brings 14 banks together to rescue LTCM with $3.6 billion.", "ltcm"],
    [9, 29, 2008, "The Dow falls about 778 points after the US House rejects the bank bailout bill.", null],
    [10, 19, 1987, "Black Monday: the Dow falls 22.6% in a single day.", null],
    [10, 24, 1929, "Black Thursday: panic selling begins the Wall Street Crash.", null],
    [10, 29, 1929, "Black Tuesday: the worst day of the 1929 crash.", null],
    [11, 8, 2016, "India announces demonetisation of ₹500 and ₹1,000 notes.", null],
    [12, 11, 2008, "Bernie Madoff is arrested; his decades-long Ponzi scheme collapses.", null]
  ];
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const today = () => { const d = new Date(); return [d.getMonth() + 1, d.getDate()]; };
  const dayNum = (m, d) => (m - 1) * 31 + d;
  function pickToday() {
    const [m, d] = today(), t = dayNum(m, d);
    const exact = DAYS.filter(e => e[0] === m && e[1] === d);
    if (exact.length) return { label: "On this day", items: exact };
    const near = DAYS.map(e => ({ e, k: (dayNum(e[0], e[1]) - t + 372) % 372 })).sort((a, b) => a.k - b.k)[0].e;
    return { label: "Coming up in market history", items: [near] };
  }
  const fmtDate = e => `${e[1]} ${MON[e[0] - 1]} ${e[2]}`;
  const ago = e => { const y = new Date().getFullYear() - e[2]; return y > 0 ? `${y} years ago` : ""; };

  // pixel tombstone
  const stone = (h, big) => `<svg class="stone${big ? " big" : ""}" viewBox="0 0 40 44" aria-hidden="true"><path d="M6 44V14Q6 2 20 2T34 14V44Z" fill="#23252c" stroke="${h.causes.length ? CAUSE[h.causes[0]] : "#555"}" stroke-width="1.5"/><path d="M17 9h6M20 6v8" stroke="#6c6c75" stroke-width="1.6"/><text x="20" y="26" text-anchor="middle" font-family="Silkscreen,monospace" font-size="6" fill="#9A9AA3">RIP</text><text x="20" y="35" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="6.5" fill="#F2F0EA">${h.year}</text><path d="M0 44h40" stroke="#3a3d47" stroke-width="2"/></svg>`;
  const tag = c => `<span class="ctag" style="--c:${CAUSE[c] || "#9A9AA3"}">${c}</span>`;

  function hallPage(view) {
    let filt = "All";
    const causes = ["All", ...new Set(HALL.flatMap(h => h.causes))];
    view.innerHTML = `<section class="band"><div class="wrap">
      <div class="hud mono"><a href="#">← Home</a><span>HALL OF BLOW-UPS</span><span>${HALL.length} exhibits</span></div>
      <h1 class="h1">The Hall of <em>Blow-ups</em></h1>
      <p class="lede">Famous funds, banks and traders that went to zero, or close to it. Pick a tombstone to read the autopsy: what they bet on, what cracked and what killed them.</p>
      <div class="chips hall-chips" role="toolbar" aria-label="Filter by cause">${causes.map(c => `<button class="chip${c === "All" ? " on" : ""}" data-c="${c}">${c}</button>`).join("")}</div>
      <div class="grave" id="grave"></div>
      <div class="hall-foot"><a class="btn" href="#persona">Find your trader persona →</a><a class="btn ghost" href="#history">Browse the market-history calendar</a></div>
      <p class="muted" style="margin-top:18px">Stories are summarised from widely reported public accounts. Figures are approximate and rounded. Educational only.</p>
    </div></section>`;
    const draw = () => { view.querySelector("#grave").innerHTML = HALL.filter(h => filt === "All" || h.causes.includes(filt)).sort((a, b) => a.year - b.year).map(h => `<a class="tomb" href="#blowup-${h.id}" data-sfx="hover">${stone(h)}<b>${h.short}</b><span class="mono">${h.year} · ${h.where.split(/[,/]/)[0].trim()}</span><span class="tomb-cause">${h.causes.slice(0, 2).join(" + ")}</span></a>`).join(""); };
    view.querySelectorAll(".hall-chips .chip").forEach(b => b.onclick = () => { filt = b.dataset.c; view.querySelectorAll(".hall-chips .chip").forEach(x => x.classList.toggle("on", x === b)); draw(); });
    draw(); document.title = "Hall of Blow-ups · @iamskewed";
  }

  function exhibit(view, h) {
    const i = HALL.indexOf(h), prev = HALL[(i - 1 + HALL.length) % HALL.length], next = HALL[(i + 1) % HALL.length];
    const codes = h.codes.map(id => CH.CODES.find(c => c.id === id)).filter(Boolean);
    view.innerHTML = `<section class="band"><div class="wrap code-grid">
      <article class="exhibit">
        <div class="hud mono"><a href="#blowups">← Hall of Blow-ups</a><span>EXHIBIT ${String(i + 1).padStart(2, "0")}</span><span>${h.year} · ${h.where}</span></div>
        <div class="ex-head">${stone(h, true)}<div><h1 class="h1">${h.name}</h1><p class="hook">${h.hook}</p></div></div>
        <div class="damage"><span class="mono">DAMAGE</span><b>${h.damage}</b></div>
        <div class="cod"><span class="mono">CAUSE OF DEATH</span>${h.causes.map(tag).join("")}</div>
        <div class="readout ex-stats">${h.stats.map(([b, l]) => `<div class="stat"><span>${l}</span><b>${b}</b></div>`).join("")}</div>
        ${h.ch.map(([t, p], k) => `<div class="blk"><span class="k mono">${String(k + 1).padStart(2, "0")} · ${t.toUpperCase()}</span><p>${p}</p></div>`).join("")}
        <div class="blk"><span class="k mono">TIMELINE</span><ol class="tline">${h.timeline.map(([d, t]) => `<li><b class="mono">${d}</b><span>${t}</span></li>`).join("")}</ol></div>
        <div class="blk catch"><span class="k mono">THE LESSON</span><p>${h.lesson}</p></div>
        <div class="blk"><span class="k mono">THE RETAIL VERSION</span><p>${h.mirror}</p></div>
        ${A.sayBox("ex-say")}
        <div class="pn"><a href="#blowup-${prev.id}"><span class="mono">← PREVIOUS</span><b>${prev.short}</b></a><a href="#blowup-${next.id}"><span class="mono">NEXT →</span><b>${next.short}</b></a></div>
        <p class="muted" style="margin-top:14px">Summarised from widely reported public accounts; figures approximate. Educational only, not investment advice.</p>
      </article>
      <aside class="panel rules"><h2>Learn the maths behind it</h2><div class="more">${codes.map(c => `<a class="mrow" href="#code-${c.id}"><b>${c.t}</b><span>${c.hook}</span></a>`).join("")}
        </div><h2 style="margin-top:18px">Could this be you?</h2><div class="more"><a class="mrow" href="#persona"><b>Find your trader persona</b><span>10 questions. See which famous trader you trade like, and your risk check.</span></a></div></aside>
    </div></section>`;
    document.title = h.name + " · Hall of Blow-ups · @iamskewed";
    setTimeout(() => A.type(document.getElementById("ex-say"), h.lesson.split(". ")[0] + "."), 500);
  }

  function historyPage(view) {
    const [m] = today();
    view.innerHTML = `<section class="band"><div class="wrap">
      <div class="hud mono"><a href="#">← Home</a><span>MARKET HISTORY</span><span>${DAYS.length} dates</span></div>
      <h1 class="h1">This day in <em>market history</em></h1>
      <p class="lede">Crashes, squeezes, rescues and turning points, by calendar date. This month is highlighted.</p>
      <div class="hist">${MON.map((mn, k) => { const ev = DAYS.filter(e => e[0] === k + 1); return ev.length ? `<div class="hmon${k + 1 === m ? " now" : ""}"><h3 class="mono">${mn.toUpperCase()}</h3>${ev.map(e => `<div class="hev"><b class="mono">${e[1]} ${mn} ${e[2]}</b><p>${e[3]}${e[4] ? ` <a href="#blowup-${e[4]}">Read the exhibit →</a>` : ""}</p></div>`).join("")}</div>` : ""; }).join("")}</div>
    </div></section>`;
    document.title = "Market history calendar · @iamskewed";
  }

  function homeWidget() {
    const box = document.getElementById("otd"); if (!box) return;
    const p = pickToday();
    box.innerHTML = `<div class="otd-card"><div class="otd-date pix"><span>${MON[p.items[0][0] - 1].toUpperCase()}</span><b>${p.items[0][1]}</b></div><div class="otd-body"><span class="mono k2">${p.label.toUpperCase()}${p.label === "On this day" ? "" : " · " + fmtDate(p.items[0])}</span>${p.items.map(e => `<p><b>${e[2]}${ago(e) ? ` · ${ago(e)}` : ""}.</b> ${e[3]}${e[4] ? ` <a href="#blowup-${e[4]}">Read the autopsy →</a>` : ""}</p>`).join("")}<a class="mono otd-more" href="#history">Full market-history calendar →</a></div></div>`;
  }

  A.registerPage({ match: id => id === "blowups" || id === "history" || (id.startsWith("blowup-") && HALL.some(h => "blowup-" + h.id === id)),
    render(view, id) { if (id === "blowups") return hallPage(view); if (id === "history") return historyPage(view); exhibit(view, HALL.find(h => "blowup-" + h.id === id)); } });
  window.BLOWUPS = { HALL, DAYS };
  homeWidget();
})();

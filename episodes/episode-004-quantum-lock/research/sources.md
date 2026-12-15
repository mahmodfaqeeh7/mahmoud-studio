# Sources — Episode 4: القفل اللي حامي الإنترنت (quantum + AI + encryption)
Checked again 15 Dec 2026 (Mahmoud: "تأكد من كل معلومة مرة ثانية").

## The week of panic (late Nov – early Dec 2026)
1. **Anthropic lattice papers (30 Nov 2026).** Four theoretical papers; an internal research Claude model found a *theoretical quantum* attack on the math (structured lattices) behind NIST standards ML-KEM (FIPS 203) and ML-DSA. Anthropic: results "do not have practical, real-world consequences for today's security systems"; at standardized parameters the attack is slower than known attacks; ML-KEM/ML-DSA still "two of the strongest public key algorithms available"; migration should continue.
   - The Hacker News https://thehackernews.com/2026/12/anthropics-ai-discovers-new-attack-on.html
   - The Next Web https://thenextweb.com/news/anthropic-claude-theoretical-attack-post-quantum-encryption
   - postquantum.com https://postquantum.com/post-quantum/anthropic-lattice-attack-ml-kem/
   - Malwarebytes https://www.malwarebytes.com/blog/ai/2026/12/can-ai-break-post-quantum-encryption-heres-what-anthropic-found
2. **NSA advisory (2 Dec 2026)** + joint NSA/ONCD/CISA statement: "frontier … companies" reported findings affecting some cryptographic systems in use today; owners of US national security systems must "immediately accelerate" the move to post-quantum cryptography; adversaries are collecting encrypted data to decrypt later; the advances "do not present an immediate and widespread threat".
   - Euronews https://www.euronews.com/2026/12/03/bitcoin-plunges-to-two-year-low-after-nsa-warns-ai-discoveries-threaten-cryptography
   - Webull/24-7 Wall St. (date 2 Dec) https://www.webull.com/news/16029744008750080
3. **Joint statement of 8 companies (2 Dec 2026):** Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI, Oracle — "strongly support" US guidance to move to NIST PQC standards "as soon as possible". (One Japanese outlet lists 9 incl. Meta; majority + the statement page list 8 → we say 8.)
   - SiliconANGLE https://siliconangle.com/2026/12/03/tech-giants-ai-labs-back-push-to-accelerate-post-quantum-cryptography-adoption/
   - IBTimes https://www.ibtimes.co.uk/big-tech-backs-post-quantum-cryptography-shift-1836698
4. **Bitcoin price.** 3 Dec: ~$51,600, lowest in 2+ years, ~−12% in 24 h (Euronews, #2). 5 Dec: $40,833 on Binance at 13:09 UTC, lowest since January 2024 (Cryptonews https://cryptonews.com/exclusives/bitcoin-falls-40833-lowest-since-january-2024/ ; Bitstamp low $40,782 per Bitcoin.com). Script says "قريب من 40 ألف" / "أقل سعر من يناير 2024".
5. **"Satoshi moved coins" = rumor.** 5 Dec: a 50 BTC reward from block 30,178 (mined 18 Dec 2009) moved for the first time — TRUE. That Satoshi moved it — UNPROVEN; Arkham: most likely another early miner; "Arkham was hacked" claim = misinformation; ~130 old 50-BTC rewards moved since 3 Dec.
   - SpazioCrypto fact check https://en.spaziocrypto.com/technical-analysis/satoshi-50-bitcoin-arkham-patoshi-fact-check/
   - CoinStats/Arkham https://coinstats.app/news/e7536e28adc1051dd76763691fc1a8afe8b791d9695178ac6b87812c9b2810a7_Satoshi-Bitcoin-Move-Arkham-Points-to-Early-Miner-Denies-Hack/
   - Forklog https://forklog.com/en/old-bitcoin-transfers-mistaken-for-satoshi-nakamoto-activity/
6. **Elon Musk, 3 Dec 2026 on X:** "Ur btc is safe (for now) 😂". (6 Dec "True" reply exists but one outlet says not independently confirmed → we use only 3 Dec.)
   - Crypto-Economy https://crypto-economy.com/elon-musk-says-bitcoin-is-safe-for-now/
   - CoinTribune https://www.cointribune.com/en/musk-says-bitcoin-remains-safe-from-quantum-attacks-for-now/

## How big a quantum computer is needed
7. **Google Quantum AI et al. (30 Mar 2026; PRX Quantum 2026):** Shor's algorithm for 256-bit elliptic curves (Bitcoin/Ethereum) with <1,200 logical qubits & <90M Toffoli gates (or <1,450 / <70M); on superconducting hardware <500,000 physical qubits, minutes. ~20× fewer resources than earlier estimates. Google preparing its own transition by 2029.
   - arXiv https://arxiv.org/abs/2603.28846 · The Block https://www.theblock.co/news/regulation/2026-03-31-google-quantum-computing-earlier-395814
8. **Best hardware in 2026:** ~1,000–1,200 physical qubits (IBM Condor 1,121; Atom Computing 1,180); demonstrated logical qubits only tens to ~100; "No cryptographically-relevant quantum computer exists today, and the gap to one is large." Threat is to signatures, not mining.
   - "Quantum Horizon" (arXiv 2606.14484) https://arxiv.org/pdf/2606.14484
9. Shor's algorithm (1994) breaks RSA and elliptic-curve cryptography on a large fault-tolerant quantum computer — textbook fact (Veritasium explainer for background: https://www.veritasium.com/videos/2023/4/14/how-quantum-computers-break-the-internet-starting-now).

## Bitcoin specifics
10. **Coins with visible public keys:** ~7.18M BTC (1.70M early P2PK, 5.28M reused addresses, ~201K Taproot/bare multisig) — not stealable today. **BIP-360 / BIP-361** proposed by nine developers, target end of January 2027. Bitcoin Security Consortium (BlackRock, Fidelity, Coinbase) pledged funding/testing 7 Dec.
    - FXStreet (9 Dec 2026) https://www.fxstreet.com/cryptocurrencies/news/bitcoins-quantum-reckoning-the-40-000-scare-and-the-race-to-protect-digital-wealth-202612091557
11. Fireblocks "Post-Quantum Bitcoin" (1 Dec 2026, open source, no soft fork) — Webull/24-7 Wall St. (#2). X Money hybrid post-quantum encryption (6 Dec 2026) — GadgetReview https://www.gadgetreview.com/elon-musk-says-bitcoin-is-extremely-safe-as-his-own-x-money-prepares-for-the-quantum-era

## The good news (neutral/positive ending)
12. NIST finalized its first PQC standards in 2024 (FXStreet #10; NIST FIPS 203/204/205, Aug 2024).
13. Signal PQXDH (2023) and Apple iMessage PQ3 (iOS 17.4, 2024), hybrid design "never less safe than the classical protocol"; Apple names "Harvest Now, Decrypt Later".
    - Apple Security https://security.apple.com/blog/imessage-pq3/ · Apple Platform Security https://support.apple.com/en-au/guide/security/quantum-secure-cryptography-apple-devices-secc7c82e533/web
14. Bitcoin hit harder than other assets in 2025–26 while traditional markets made highs — CryptoNews https://cryptonews.com/exclusives/the-sovereign-poison-pill-quantum-computing-and-the-crisis-of-bitcoins-immutability/
15. Classical supercomputers would need thousands of years to break RSA/AES by computation — IBM https://www.ibm.com/qa-ar/think/topics/quantum-cryptography
16. BTC down ~47% from 4 Nov ($77,384) to the 5 Dec low — FourWeekMBA (CoinGecko data) https://fourweekmba.com/ai-bitcoin-falls-below-41000-down-47-since-4-november/ ("خسر تقريباً نص قيمته خلال شهر")
17. Forecasts for a cryptographically relevant quantum computer: wide, bimodal distribution — Quantum Horizon (#8). Google targets its own PQC transition by 2029 — The Block (#7).

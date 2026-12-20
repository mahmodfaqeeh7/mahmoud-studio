# Episode 2 — YouTube package

## Titles (A/B test all 3 with the thumbnails)
1. أزمة الهوية الجديدة… هل الذكاء الاصطناعي عم يفكّر عنك؟
2. كلنا صرنا نسخة من نفس الجواب | الذكاء الاصطناعي وأزمة الهوية
3. ٠ من ١٨ قدروا يقتبسوا من مقالهم… شو عم يعمل ChatGPT بدماغك؟

## Thumbnails (Test & Compare: picks the winner by watch time share, not CTR)
- `thumbnail_brain.jpg` + title 1
- `thumbnail_fingerprint.jpg` + title 2

## Description (paste as is)
هل الذكاء الاصطناعي عم يفكّر عنك؟ آخر مرة كتبت رأيك أو نشرت post… كان فعلًا رأيك إنت؟

أهلنا كانوا يحذرونا من أزمة الهوية: ما تصيروا نسخة من غيركم. اليوم في أزمة أكبر، وبتمرق من شاشة كل واحد فينا: الذكاء الاصطناعي.

بهالحلقة منحكي عن دراسة نزلت بمجلة Science Advances لقت إنه القصص اللي استعانت بالـ AI صارت أحلى… بس صارت شبه بعض. وعن دراسة أولية من MIT قاست نشاط الدماغ وإحنا بنكتب مع ChatGPT. ومنحكي كمان عن الوجه التاني: وين الـ AI فعلًا بيساعد، وكيف تستعمله… وتضل إنت.

والسؤال اللي بدي إياه منك بالتعليقات: شو الإشي اللي بطّلت تعمله بنفسك من يوم ما صار عندك AI؟

⏱️ الفصول
0:00 افتتاحية
0:33 التحذير القديم
1:07 نفس العادة، أداة جديدة
1:43 مية شخص، فكرة وحدة
3:06 بوستات بلا روح
4:09 مين بقرر عنك؟
4:29 دماغك على ChatGPT
5:46 الوجه التاني
6:29 كيف تضل إنت؟
7:24 حافظ على هويتك

📚 المصادر
• Doshi & Hauser (2024), Generative AI enhances individual creativity but reduces the collective diversity of novel content — Science Advances
  https://doi.org/10.1126/sciadv.adn5290
• Kosmyna et al. (2025), Your Brain on ChatGPT — MIT Media Lab (preprint, not peer reviewed)
  https://arxiv.org/abs/2506.08872

🎙️ الصوت بهالحلقة نسخة من صوتي معمولة بالذكاء الاصطناعي، والرسوم والمقاطع بمساعدة أدوات AI. الفكرة والرأي والقصة… من عندي.

#الذكاء_الاصطناعي #أزمة_الهوية #ChatGPT

## Tags
الذكاء الاصطناعي, أزمة الهوية, ChatGPT, AI, الإبداع, التفكير النقدي, دراسة MIT, Your Brain on ChatGPT, Science Advances, محمود, Mahmoud.exe

## Shorts (3) — goal: long-form funnel (claude-youtube/shorts)
| # | Hook | From | Length | YouTube title |
|---|---|---|---|---|
| 1 | «شو بصير لدماغك… لما ChatGPT يكتب عنك؟» (new hook) | MIT study, c6 | ~52 s | دماغك على ChatGPT: ٠ من ١٨ 🧠 |
| 2 | «تخيل مية شخص، طلبوا من ChatGPT نفس الطلب…» (episode line) | Science Advances, c3 | ~53 s | مية شخص سألوا الـ AI نفس السؤال 🤖 |
| 3 | «في اختبار بسيط… بيكشف إذا الذكاء الاصطناعي عم يفكّر عنك.» (new hook) | practical tips, c8 | ~47 s | اختبار بيكشف إذا الـ AI بيفكّر عنك |
- Make: `npm run voice:shorts` (2 new hooks ≈ 150 credits) → `npm run shorts`.
- Post: one Short every 2–3 days after the episode, each with the **Related video** field set to the episode.
- Pinned comment on each Short: «الحلقة كاملة 👈 أزمة الهوية الجديدة… هل الذكاء الاصطناعي عم يفكّر عنك؟»

## Cards & end screen
- Card at ~20% (≈1:45, the stories study): link to episode 1 (Theranos) — "قصة نصب بالأمل".
- Card at ~70% (≈6:00): poll card «بتكتب فكرتك قبل ما تسأل الـ AI؟ آه / لأ / أحيانًا».
- End screen (last 20 s): episode 1 + subscribe.

## Settings
- Altered or synthetic content: **Yes** (AI-generated realistic clips + AI music).
- Subtitles: upload `subtitles.ar.srt` (Arabic).
- Pinned comment: «شو الإشي اللي بطّلت تعمله بنفسك من يوم ما صار عندك AI؟ 👇»
- Category: Science & Technology · Language: Arabic · Not made for kids.
- First 48 h: reply to early comments (the pinned question invites them), then check the **Intro** retention metric (still watching at 0:30).

⚠️ The chapter times and the .srt are from the render before your hand edits. If your edits change the length, tell me the new cut points and I'll shift them (or regenerate with `npm run exports` after updating).

## v2 relaunch (Dec 20) — CTR was 1.3% on 873 impressions
Run **Test & Compare** on the published video with these (YouTube allows 3 titles + 3 thumbnails):
- Thumbnails: `thumbnail_v2_opinion_night.jpg` (first) · `thumbnail_v2_opinion_paper.jpg` · keep the current one as the control.
- Titles:
  1. رأيك… ولا رأي ChatGPT؟ أزمة الهوية الجديدة
  2. الذكاء الاصطناعي عم يفكّر عنك؟ أزمة الهوية اللي ما حدا حذّرنا منها
  3. (current title as control)
- Also: Studio → Editor → Trim & cut **0:28–0:33** (silent channel intro, where viewers drop).

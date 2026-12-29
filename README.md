# BeforeYes

Nobody reads the terms. Paste them here, open the PDF, or let the browser extension speak up by itself when a site asks you to agree, and see what matters: **in English or Bangla, always with the original sentence next to it.** For apps and websites, and also for a loan, a flat or a job.

![The page: points to think about on the left, the marked text on the right](docs/page.png)

**[Open BeforeYes](https://tirbik-apps.github.io/BeforeYes/)** on a phone or computer. Free, no account, always the newest version, and after the first visit it also opens without internet.

## What it does

- **Think about these** (pink): it charges by itself, no refund, your data goes to advertisers, they may call your family, you cannot go to court, and more. **In your favour** (green): how to cancel, delete your data, say no to arbitration. **Not found:** what a good text should have.
- **Your question first:** "How do I get out?", "Do I get my money back?", "Who gets my data?" One press shows only the points for it.
- **Do not miss the day:** pick when the trial starts or the next payment comes, and save the last day in your calendar.
- **Write to them:** a ready letter to cancel, get money back, delete your data, refuse arbitration, or ask about what is missing.
- **Compare two versions:** what is new, what is gone, which words changed. Keep the old text on your device and look again when they send "we have updated our terms".
- **Hard words** such as indemnify or irrevocable in plain words. Read aloud, print, share, dark mode.
- **Files:** PDF, Word (.docx), OpenDocument, web pages, text.

It looks for 56 things with fixed rules. There is no AI in it, so the same text always gives the same answer and a sentence is never made up. There is no grade either: one number would hide what matters to you.

## It can show itself: Chrome or Edge on a computer

Nobody copies terms into a page before pressing "I agree". So the extension watches for that place: when a site asks you to agree, it fetches the terms from that site, reads them in your browser and shows the points in the corner. The same on a page that is terms.

![A sign-up page with the note in the corner](docs/note.png)

1. Green **Code** button, **Download ZIP**, unpack it.
2. Open `chrome://extensions` (or `edge://extensions`), switch on **Developer mode**, press **Load unpacked**, choose the folder.
3. BeforeYes opens. Press **Switch on**. The browser asks if it may read all sites; without that it cannot notice such a place.

"Not on this site" keeps it quiet there. You can also leave it off and press the button yourself (Alt+Shift+Y, or mark a part first): then it can read one page only, at the moment you press.

Tried on real pages: it came up at sign-up on Discord, LinkedIn, Notion, Pinterest, Coursera, Trello and Tumblr, and stayed quiet on Wikipedia, YouTube, BBC, Amazon and Prothom Alo. It takes a few seconds. Some sites build their terms with a program or keep them at another address; then it only says so and gives you the link. It does not see phone apps.

## For programmers

```
node cli.js terms.pdf                     # the points with their sentences
node cli.js new.txt --old old.txt         # what changed
node cli.js new.txt --old old.txt --fail sell,ai,arbitration   # exit code 1 if one of these is new
node cli.js contract.docx --json
```

Nothing to install but Node 22 or newer. `require('./read.js').read(text)` gives the same as an object: every point with its place in the text.

## Your text stays with you

Nothing about you is sent anywhere. The page forbids itself every connection (`connect-src 'none'` in `index.html`), and the tests check that. The extension fetches one kind of thing, the terms of the site you are on, without your cookies, and only if you switched that on. A text is kept only if you press "Keep on this device", and only in this browser. Read aloud uses only voices that are on your device. If you press "Share" or "Open in my mail app", the text goes to the app you choose.

## How good is it?

Measured in December 2026. The first two rows come from 18 services whose texts had not been used for writing the rules. What was wrong in them was repaired afterwards; the numbers are the ones from before those repairs.

| | |
|---|---|
| Terms and privacy policies of 18 services, against the marks of [ToS;DR](https://tosdr.org) volunteers | found 156 of 180 (87 %) |
| Of 348 findings in them, read one by one | about 300 (86 %) were right |
| Contracts between companies, against the marks of lawyers ([CUAD](https://www.atticusprojectai.org/cuad)) | governing law: 97 %, limit of liability: 71 %, renewal: 64 %, notice, not competing and who owns the work: only about half. The rules were adjusted with the help of these same contracts, so on new ones expect less |

The rules for rent, job and loan papers are the youngest and were tried on only a few real ones. So: read the sentence, not only the title. **It is not legal advice, and "nothing found" does not mean harmless.** It reads English texts only; the explanations are in English and Bangla. A PDF that is only a picture of the page has no text to read.

## Others that do this

[ToS;DR](https://tosdr.org) (people read the terms for you), [ClauseGuard](https://github.com/amoddhopavkar2/ClauseGuard) and [Fineprint](https://github.com/Justdan111/Fineprint) (extensions with rules; Fineprint also watches pages for changes). Good ideas such as comparing, letters and reminders are theirs too. BeforeYes is for people who would rather have it explained in Bangla, on a phone, without an account or a key, and it says openly how often it is wrong.

## Help

It missed something, or showed nonsense? Open an issue with the sentence and a link to the terms. Each rule is one line in `read.js`, its words are in `words.js`, and every rule has examples in `test.js`.

`node test.js` checks the rules, tools, odd texts and the speed. `node browser-test.js` is a pretend visitor and also tries the extension (needs `playwright-core`, Chrome and Playwright's Chromium).

`vendor/` holds [pdf.js](https://github.com/mozilla/pdf.js) 6.5.438 by Mozilla, unchanged (Apache-2.0). Built with the help of AI (Claude); the page itself has none.

## বাংলায়

শর্ত আর প্রাইভেসি পলিসি কেউ পড়ে না। [এই পাতায়](https://tirbik-apps.github.io/BeforeYes/) লেখাটা পেস্ট করলে, বা PDF বা Word ফাইল খুললে, বাংলায় বলে দেবে কোন কথাগুলো ভেবে দেখা দরকার: নিজে নিজে টাকা কাটবে কি না, ফেরত আছে কি না, আপনার তথ্য কার কাছে যায়, পরিবারকে ফোন করতে পারে কি না, কীভাবে বাতিল করবেন। পাশে আসল ইংরেজি বাক্যটাও থাকে।

শেষ তারিখ ক্যালেন্ডারে রাখা যায়, বাতিল বা টাকা ফেরতের চিঠি রেডি পাওয়া যায়, আর পুরোনো শর্তের সাথে নতুনটা মিলিয়ে দেখা যায়। কম্পিউটারের Chrome বা Edge-এ এক্সটেনশন হিসেবে বসালে, কোনো সাইট রাজি হতে বললে কথাগুলো কোনায় নিজেই চলে আসে। আপনার কোনো তথ্য কোথাও পাঠায় না, AI নেই, অ্যাকাউন্ট লাগে না।

আপাতত শুধু ইংরেজি লেখা পড়তে পারে। যা ধরার কথা তার কিছু বাদ পড়ে, আর ৭টার মধ্যে প্রায় ১টা কথা অদরকারি বা ভুল হতে পারে, তাই বাক্যটা নিজে পড়ে নিন। এটা আইনি পরামর্শ না।

MIT license.

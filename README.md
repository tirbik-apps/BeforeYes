# BeforeYes

Nobody reads the terms. Paste them here, or press one button in the browser, and see what matters: **in English or Bangla, always with the original sentence next to it.**

![The page: points to think about on the left, the marked text on the right](docs/page.png)

**[Open BeforeYes](https://tirbik-apps.github.io/BeforeYes/)** on a phone or computer. Free, no account, always the newest version, and after the first visit it also opens without internet.

- **Think about these** (pink): it charges by itself, no refund, your data goes to advertisers, you cannot go to court, they may close your account, and more.
- **In your favour** (green): how to cancel, delete your data, take a copy, say no to arbitration.
- **Not found:** things a good text should have, such as how to get your money back.
- **Times and sums** are pulled out: 30 days, 24 hours, $50.

It looks for 41 things with fixed rules. There is no AI in it, so the same text always gives the same answer and a sentence is never made up.

## As a button in Chrome or Edge

1. Green **Code** button, **Download ZIP**, unpack it.
2. Open `chrome://extensions` (or `edge://extensions`), switch on **Developer mode**, press **Load unpacked**, choose the folder.
3. Open any terms page and press the BeforeYes button. Mark a part first if you only want that part.

It asks for no right to read your pages. It can read one page, at the moment you press the button.

## Your text stays with you

Nothing is sent anywhere: the page forbids itself every connection (`connect-src 'none'` in `index.html`), and the tests check that. The extension keeps the text only until the result opens.

## How good is it?

Measured on 29 December 2026 with 38 texts of companies that were not used while writing the rules (a few small repairs came after reading the results), against what volunteers of [ToS;DR](https://tosdr.org) had marked by hand:

- It found **138 of 168** marked things (82 %). Some of the marks are older than the text, so a part of the misses are not real ones.
- We read 100 of its findings from these companies: about **9 in 10** were right. The others showed a sentence that did not matter.

So: read the sentence, not only the title. It is not legal advice, and "nothing found" does not mean harmless. It reads **English texts only**; the explanations are in English and Bangla. PDFs: open them, copy the text and paste it.

## Others that do this

There are good tools for English readers: [ToS;DR](https://tosdr.org) (people read the terms for you), [ClauseGuard](https://github.com/amoddhopavkar2/ClauseGuard) and [Fineprint](https://github.com/Justdan111/Fineprint) (extensions with rules, also offline). BeforeYes is for people who would rather have it explained in Bangla, on a phone too, and it says openly how often it is wrong.

## Help

It missed something, or showed nonsense? Open an issue with the sentence and a link to the terms. Each rule is one line in `read.js`, its words are in `words.js`, and every rule has examples in `test.js`.

`node test.js` checks the rules, odd texts and the speed. `node browser-test.js` is a pretend visitor and also tries the extension (needs `playwright-core`, Chrome and Playwright's Chromium).

Built with the help of AI (Claude); the page itself has none.

## বাংলায়

শর্ত আর প্রাইভেসি পলিসি কেউ পড়ে না। [এই পাতায়](https://tirbik-apps.github.io/BeforeYes/) লেখাটা পেস্ট করলে বাংলায় বলে দেবে কোন কথাগুলো ভেবে দেখা দরকার: নিজে নিজে টাকা কাটবে কি না, ফেরত আছে কি না, আপনার তথ্য কার কাছে যায়, কীভাবে বাতিল করবেন। পাশে আসল ইংরেজি বাক্যটাও থাকে। কোথাও কিছু পাঠায় না, AI নেই, অ্যাকাউন্ট লাগে না। আপাতত শুধু ইংরেজি লেখা পড়তে পারে, আর ১০টার মধ্যে প্রায় ১টা কথা অদরকারি হতে পারে, তাই বাক্যটা নিজে পড়ে নিন। এটা আইনি পরামর্শ না।

MIT license.

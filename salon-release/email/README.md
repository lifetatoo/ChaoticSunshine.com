# Sunshine Mail in Kit

Every letter has the same five parts: a letter from Amy, a Bible discovery with good questions, a creative experiment, a side quest, and a verse to carry.

## Files

- `kit-template.html`: the frame (masthead, cream paper, footer with unsubscribe and address). Paste it into Kit once.
- `kit-issue-content.html`: the sample letter's content. Paste it into one HTML block in a broadcast.
- `preview.html`: how the finished email looks.
- `images/`: masthead, the four section banners, the sign-off and the issue art. These are published at `https://chaoticsunshine.com/email/` once this branch is live.
- `../sunshine-sample-issue.json`: the words. The web sample page and the email are both built from it.

Rebuild after changing the words: `node salon-release/email/build-email.cjs`.
Rebuild banners after changing their wording: `node salon-release/email/render-banners.cjs`.

## One-time setup in Kit

1. Send > Email Templates > New email template > Create HTML template. Name it "Sunshine Mail".
2. Paste all of `kit-template.html`. Save, then Preview Layout. Set it as the default.
3. Settings > General: confirm your mailing address. The footer pulls it in with `{{ address }}`.

## Each month

1. Duplicate last month's broadcast. The banners and layout come with it.
2. Edit the words inside the HTML block, or rebuild the issue from the JSON and paste the new `kit-issue-content.html`.
3. Upload the month's illustration to the same spot (600px wide shows best; JPG or PNG).
4. Subject line and preview text are in the JSON (`subject`, `preview`).
5. Send yourself a test and open it on your phone before scheduling.

## What Kit and email apps can and can't do

- Handwriting fonts, painted brush bands and watercolor edges don't survive Gmail or Outlook. That's why the masthead, section banners and sign-off are images.
- Headlines use Fraunces where the email app allows it (Apple Mail, iPhone) and fall back to Georgia everywhere else.
- Gmail and Outlook ignore page backgrounds, so the jewel colors come from images and solid table colors.
- One column, 600px wide. It stacks cleanly on phones without extra work.
- No forms, buttons that run code, video or animation inside the email. Link out to the site for those.
- Every image has alt text, so the letter still reads if images are blocked.
- `{{ subscriber.first_name | default: "Sunshine Friend" }}` greets people by name and falls back to "Sunshine Friend".

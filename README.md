# StoryHarbour – static website

ICT726 Web Development, Assessment 3 (Static website, 30%)
Student: Parth Pravin Kerai (20037757)
Topic: Online Subscription Service

StoryHarbour is a **fictional** online subscription service for ebooks and audiobooks.
The site is built with plain HTML, CSS and JavaScript. It has no frameworks, no build
step and no server-side code, so it can be hosted on any static host.

Live website: https://parth-kerai.github.io/storyharbour/
Source code: https://github.com/Parth-Kerai/storyharbour

---

## 1. Folder structure

```
storyharbour-website/
├── index.html        Home
├── plans.html        Plans & Pricing (pricing toggle, comparison table)
├── features.html     How It Works
├── about.html        About
├── gallery.html      Gallery (media page with a lightbox)
├── faq.html          FAQ (accordion and search)
├── contact.html      Contact / Sign-up (two validated forms)
├── privacy.html      Privacy, terms, accessibility statement and credits
├── 404.html          Custom "page not found" page
├── README.md         This file
├── .nojekyll         Tells GitHub Pages to serve the files as they are (optional)
├── css/
│   └── styles.css    One mobile-first stylesheet for the whole site
├── js/
│   └── main.js       One script, loaded with "defer"
├── fonts/            Two open-licence fonts (WOFF2) and their licence files
├── images/           Logo, icons and illustrations in AVIF, WebP and JPEG
│   └── covers/       Six book covers
└── media/            Promo video (WebM and MP4) and captions (WebVTT)
```

Every link and file path is **relative** (for example `css/styles.css`), so the site
works in a sub-folder such as `https://username.github.io/storyharbour/`.

---

## 2. View the site on your own computer

Double-click `index.html`. Everything works, with one known browser limit: video
captions do not load from a `file://` address. To test captions before hosting, run
a small local server from this folder:

- VS Code: install the **Live Server** extension, then right-click `index.html` and
  choose **Open with Live Server**; or
- Terminal: `python -m http.server 8000`, then open `http://localhost:8000`.

---

## 3. Make it your own (personalisation)

Search the project for the word **PERSONALISE**. Each comment marks something you
should review or change so that the final site reflects your own decisions.

| What | Where |
|---|---|
| Brand colours and fonts | `css/styles.css`, section 1 (custom properties) |
| Brand name and logo | header and footer of every `.html` file, `images/favicon.svg` |
| Page titles and descriptions | `<head>` of every `.html` file |
| Headline, benefits, book titles, testimonials | `index.html` |
| Plan names, prices and features | `plans.html`, `index.html`, `contact.html` (keep all three the same) |
| Feature text and images | `features.html` |
| Business story, numbers and team | `about.html` |
| Questions and answers | `faq.html` |
| Contact details | `contact.html` and the footer |
| Credits | `privacy.html` |
| Breakpoint used by the script | `js/main.js` (must match `css/styles.css`) |

If you change a price, change it in **all** of these places: the plan card and the
comparison table in `plans.html`, the teaser in `index.html`, and the `<option>`
elements in `contact.html`.

If you replace an image, export it in the same sizes and formats and keep the
`width`, `height` and `alt` attributes up to date.

---

## 4. Deploy on GitHub Pages (free, HTTPS included)

1. Create a free account at <https://github.com> and sign in.
2. Select **New repository**. Name it, for example, `storyharbour`. Choose **Public**
   (GitHub Pages needs a public repository on the free plan). Select **Create repository**.
3. On the new repository page, choose **uploading an existing file**
   (or **Add file > Upload files**).
4. Upload in **two steps**, because GitHub accepts up to 100 files at a time:
   - First drag in everything **except** the `images` folder
     (the eight `.html` files, `README.md`, and the `css`, `js`, `fonts` and `media` folders).
     Select **Commit changes**.
   - Then choose **Add file > Upload files** again, drag in the `images` folder and
     select **Commit changes**.
   - Check that `index.html` is at the top level of the repository, not inside another folder.
5. Open **Settings > Pages**.
6. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
7. Choose the **main** branch and the **/ (root)** folder, then select **Save**.
8. Wait up to 10 minutes, refresh **Settings > Pages**, and select **Visit site**.
   The address looks like `https://YOUR-USERNAME.github.io/storyharbour/`.
9. On the same settings page, make sure **Enforce HTTPS** is ticked.
10. Test the custom 404 page by visiting an address that does not exist, for example
    `https://YOUR-USERNAME.github.io/storyharbour/nothing-here.html`.
11. Paste the live address into the report and into Moodle.

To update the site later, upload the changed file again with the same name and commit.

Alternative: Netlify (<https://www.netlify.com>) can also host this folder as a
static site with HTTPS. The site needs no changes for that.

---

## 5. Post-deployment test checklist

Run these checks on the **live** address and record the results in the report.

**Links and pages**
- [ ] All seven navigation links, the logo and the footer links open the right page.
- [ ] The current page is highlighted in the navigation on every page.
- [ ] Each "Choose plan" button opens the sign-up form with that plan selected.
- [ ] A wrong address shows the custom 404 page.
- [ ] The address starts with `https://` and the browser shows no security warning.

**Features**
- [ ] The Menu button opens and closes the navigation on a phone.
- [ ] Monthly / Yearly changes every price on the Plans page, and the choice is remembered.
- [ ] The comparison table hides a plan and shows "only the differences".
- [ ] FAQ questions open and close; search and "Open all answers" work.
- [ ] Both forms show errors when empty and a success message when filled in correctly.
- [ ] The back-to-top button appears after scrolling and returns to the top.
- [ ] On the Gallery page, each thumbnail opens a larger picture; Previous, Next, arrow keys and Escape work.

**Media**
- [ ] All images load, with no broken-image icons.
- [ ] The video plays, shows its poster first, does not autoplay, and captions can be turned on (CC).

**Responsive design**
- [ ] In browser DevTools (F12 > device toolbar), test 320, 375, 768, 1024, 1280 and 1920 pixels wide. There is no sideways scrolling.
- [ ] Test on a real phone in portrait and landscape.

**Accessibility**
- [ ] Use only the keyboard: Tab, Shift+Tab, Enter, Space, arrow keys and Escape reach and operate everything, and the focus outline is always visible.
- [ ] The first Tab press shows "Skip to main content".
- [ ] Zoom the browser to 200%. Nothing is cut off.
- [ ] Run WAVE (<https://wave.webaim.org>) and Lighthouse (Chrome DevTools) on each page.
- [ ] Listen to one page with a screen reader (NVDA on Windows or VoiceOver on Mac/iPhone).

**Code**
- [ ] Check each page at <https://validator.w3.org> and `css/styles.css` at <https://jigsaw.w3.org/css-validator/>.

---

## 6. Test record

Checks run on a **local copy** on 11 and 13 December 2026, with the help of
an AI assistant (see the AI Use and Customization section of the report). Repeat the
checks in section 5 on the live site.

| Check | Tool | Local result |
|---|---|---|
| HTML (9 pages) | Nu Html Checker 26.11.28 (the engine behind validator.w3.org) | 0 errors, 0 warnings |
| CSS | Nu Html Checker 26.11.28 | 0 errors, 0 warnings |
| Accessibility (9 pages, 375px and 1280px wide) | axe-core 4.14.1, WCAG 2.2 A and AA rules | 0 violations |
| Accessibility, best practices, SEO (Home, Plans, Contact) | Lighthouse 13.7.0, mobile | 100 on all three pages |
| Performance (Home, Plans, Contact) | Lighthouse 13.7.0, mobile | 90 to 100 across runs |
| Layout at 13 widths from 320px to 1920px | Automated browser test (Chromium) | No sideways scrolling |
| Links, images, forms, menu, toggle, FAQ, gallery lightbox, keyboard focus | Automated browser test (Chromium) | All checks passed |
| Menu and sign-up form with the keyboard only | Automated browser test (Chromium) | Passed |

Automated tools cannot find every accessibility problem. A test with real screen
reader users has not been done.

---

## 7. Credits and licences

- **Fonts:** Literata (TypeTogether) and Atkinson Hyperlegible Next (Braille Institute),
  both under the SIL Open Font License 1.1. The licence texts are in `fonts/`.
- **Images, icons and video:** original work made for this project with the help of
  a generative AI assistant. No stock photos or third-party artwork are used.
- **Code:** first drafted with a generative AI assistant. The student's own
  review and changes are described in the AI Use and Customization section of the report.
- All people, books, prices, reviews and contact details on the site are fictional.

---

## 8. Website plan

The website follows the official ICT726 Assessment 3 specification (home page,
contact page with a validated form and social links, at least three more pages, a
media page with thumbnails that open larger, header, navigation, footer, external CSS,
CSS3 effects, responsive design, accessibility and hosting). The plan below adds the
business details for the topic "Online Subscription Service". It is based on the
specification, the unit lectures and a study of four real subscription websites
(Spotify, Netflix, Audible and HelloFresh).

**Business**

- Name: StoryHarbour (fictional), based in Sydney, Australia.
- What it sells: an online subscription that gives unlimited access to ebooks and
  audiobooks on phone, tablet and computer, for one monthly or yearly price.
- Target customers: adults aged 18 to 45 who commute, students, and busy families.
  It also serves people who prefer listening, and readers with low vision or dyslexia
  who need adjustable text or audio.

**Business goals of the website**

1. Explain the service in under one minute.
2. Help visitors compare the plans and choose one.
3. Turn visitors into 14-day free-trial sign-ups.
4. Answer common questions without a support call.
5. Build trust with clear prices, a "cancel anytime" message and member reviews.
6. Work for every visitor, on any device.

**Required pages**

| Page | Purpose |
|---|---|
| Home (`index.html`) | Introduce the service, show popular books and the promotional video, and lead to plans and sign-up. |
| Plans & Pricing (`plans.html`) | Show three plans with monthly and yearly prices and a comparison table. |
| How It Works (`features.html`) | Explain the three sign-up steps and the main features. |
| About (`about.html`) | Tell the business story, values and team. |
| Gallery (`gallery.html`) | Media page: photos and the video, with thumbnails that open a larger view. |
| FAQ (`faq.html`) | Answer common questions about plans, reading and accounts. |
| Contact / Sign-up (`contact.html`) | Free-trial sign-up form, contact form, contact details and social media links. |
| Privacy, terms and credits (`privacy.html`) | Explain data use, state that the business is fictional, and credit fonts and media. |
| 404 (`404.html`) | Help visitors who follow a broken link get back to the site. |

**Required features and functionality**

1. The same header, navigation and footer on every page, with a mobile menu and an
   active-page highlight.
2. Three plans in Australian dollars: Read ($9.99 a month), Read & Listen ($14.99 a
   month) and Family ($22.99 a month).
3. A monthly and yearly pricing toggle. Yearly billing costs the same as ten months
   (two months free) and updates every price on the page.
4. "Choose plan" buttons that pre-select the plan and billing period in the sign-up form.
5. A plan comparison table in which the visitor chooses the plans to compare and can
   show only the differences.
6. An FAQ accordion with a search box and an "open all" button.
7. A sign-up form and a contact form with validation, clear error messages and
   success messages.
8. Member testimonials and trust signals (14-day free trial, cancel anytime).
9. A back-to-top link and a custom 404 page.
10. A media page whose thumbnails open a larger picture in a lightbox, with Previous,
    Next and Close buttons and keyboard support.
11. Social media links on the contact page and in the footer.

**Rich media**

- Original illustrations: one hero image, four feature images, one About image and six
  book covers, in AVIF and WebP with a JPEG fallback and several widths.
- An SVG logo and SVG icons.
- One 20-second promotional video in WebM and MP4 with a poster image, controls,
  captions (WebVTT) and a transcript. No autoplay.

**Accessibility, responsiveness, code and hosting**

- Accessibility: meet WCAG 2.2 Level AA (keyboard access, visible focus, 4.5:1 text
  contrast, alt text, labelled forms, skip link, landmarks, reduced motion).
- Responsiveness: mobile-first CSS that works from 320 to 1,920 pixels, using the
  breakpoints from Lecture 2b (481, 769 and 1,280 pixels).
- Code: semantic HTML5, one external stylesheet, one external script loaded with
  `defer`, no inline styles or scripts, valid HTML and CSS.
- Hosting: GitHub Pages with HTTPS, relative paths and a custom 404 page. ZIP file
  under 20 MB.

# Deploying cupkeylist.com

This folder is a plain static site — `index.html`, `styles.css`, `app.js`.
No build step, no framework, no server code. Any static host can serve it
as-is.

## Hosting choices that fit

All four serve a static site free or near-free and provide HTTPS
automatically:

1. **Cloudflare Pages** — connect the folder or a Git repo, or direct-upload
   the three files. Custom domain support is built in; the apex domain works
   through Cloudflare's DNS flattening.
2. **Netlify** — drag-and-drop deploy of this folder, then attach the custom
   domain. Handles the apex through its own DNS or an ALIAS-style record.
3. **GitHub Pages** — push the files to a repo, enable Pages, add the custom
   domain. Apex needs A records pointing at GitHub's published addresses.
4. **Vercel** — import the folder as a static project and attach the domain.

Pick one. Do not run two at once.

## DNS records that must NOT be touched

cupkeylist.com email depends on records already in the domain's DNS at
Spaceship. Changing or deleting any of these breaks mail or email sending:

- **MX records → Spacemail** (`mx1.spacemail.com`, `mx2.spacemail.com`).
  These deliver all mail for `hello@cupkeylist.com`. Never replace them with
  a host's mail or "website" defaults.
- **EmailOctopus verification records** (CNAME and TXT entries created during
  domain verification, including the DKIM/domainkey CNAME). These keep
  list email sending as `hello@cupkeylist.com` authenticated. Never delete
  them.
- Any **SPF / DMARC TXT records** present for the domain. Same reason.

The only records a website launch may ADD are the ones the chosen host asks
for: typically an A/AAAA or ALIAS/ANAME record for the apex (`@`) and a
CNAME for `www`. Add website records alongside the email records — never in
place of them.

## Go-live steps (once the owner provides account access)

1. Choose one host from the list above and create the site/project there.
2. Upload or connect the contents of this folder exactly as-is
   (`index.html`, `styles.css`, `app.js`).
3. In the host's dashboard, attach the custom domain `cupkeylist.com`
   (and `www.cupkeylist.com` if offered).
4. The host will state the exact DNS records it needs. In Spaceship's DNS
   panel for cupkeylist.com, ADD only those records. Before saving, confirm
   the MX records and the EmailOctopus records are untouched.
5. Wait for DNS to propagate and for the host to issue the HTTPS
   certificate (minutes to a few hours).
6. Open https://cupkeylist.com and verify on the live page:
   - headline and both sentences read exactly as in `index.html`;
   - "Get the PDF" opens the Drive PDF;
   - "Open the Google sheet" opens the Google Sheet;
   - "Sign up" opens the EmailOctopus page;
   - the footer email and phone links work.
7. Send one test email to `hello@cupkeylist.com` and one list email through
   EmailOctopus to confirm mail still flows after the DNS change.

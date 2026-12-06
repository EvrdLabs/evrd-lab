# Launch checklist

Go through this list before and after every launch. Don't skip lines because "it worked last time".

## A few days before launch

- [ ] Client has approved the staging site in writing (logged in the Decisions log)
- [ ] Final payment terms are clear: is the site launched before or after the final payment?
- [ ] **Lower the DNS TTL** to 300 seconds, at least 24 hours before switching
- [ ] **Write down the current DNS records**, especially **MX** (email). Breaking the client's email is the worst launch mistake
- [ ] If there is an old site: list its important URLs for redirects
- [ ] Pick a launch time. Not Friday afternoon, and not before a holiday

## Content & SEO

- [ ] No "Lorem ipsum", test text or test images left
- [ ] Every page has a unique `<title>` and meta description
- [ ] One `<h1>` per page
- [ ] Open Graph image and texts (how the link looks when shared)
- [ ] Favicon and app icons
- [ ] `sitemap.xml` exists
- [ ] `robots.txt` allows search engines. **Remove the staging "noindex"!**
- [ ] 301 redirects from the old site's URLs to the new ones
- [ ] Custom 404 page

## Legal

- [ ] Privacy policy page
- [ ] Cookie banner, if the site uses analytics or marketing cookies (needed for EU visitors)
- [ ] Company details in the footer or on an imprint page, if required

## Security

- [ ] HTTPS works and HTTP redirects to HTTPS
- [ ] `www` and non-`www` both work and redirect to one of them
- [ ] Admin/CMS passwords are strong and saved in the password manager
- [ ] Test users and test data deleted
- [ ] Debug mode off and no error details shown to visitors
- [ ] CMS, plugins and dependencies up to date
- [ ] Forms have spam protection
- [ ] No secrets in the Git repo

## Launch day

- [ ] Take a backup of the staging site
- [ ] Deploy to production
- [ ] Switch DNS
- [ ] Check that the site opens on mobile data too (not only on our Wi-Fi)
- [ ] Check the MX records are unchanged and **send a test email to the client's address**
- [ ] Submit every form once and check the emails arrive
- [ ] Click through every page

## Right after launch

- [ ] Google Search Console: add the site and submit the sitemap
- [ ] Analytics working (open the site and check the visit appears)
- [ ] Uptime monitor added ([UptimeRobot / other])
- [ ] Automatic backups running, and checked that one backup actually exists
- [ ] Raise the DNS TTL back to normal
- [ ] Tell the client it's live 🎉
- [ ] Add the site to **Servers & hosting**

## One week after launch

- [ ] Search Console: any errors or pages not indexed?
- [ ] Uptime monitor: any downtime?
- [ ] Forms still arriving?
- [ ] Ask the client if anything is wrong

# YV Films website

Website for YV (Yodhan Vijay) Films and Associations, built with Next.js. The public site shows films, photos and videos from a database, and a private `/admin` page lets the team add, edit and delete them.

## What is where

- `/` the public website (updates itself within a minute of any change in admin)
- `/admin` password-protected area to manage featured films, short films, photos and videos
- `lib/content.js` news, company profile, team and services text
- `lib/site.js` email, phone, WhatsApp and social links (can also be set with environment variables)

## Put it online with Vercel

1. Create a free account at vercel.com and choose **Add New > Project**, then import this GitHub repository. Click **Deploy**.
2. In the project, open **Storage**. Add a **Postgres** database (Neon, from the Marketplace) and a **Blob** store. Both connect themselves and add `DATABASE_URL` and `BLOB_READ_WRITE_TOKEN`.
3. Open **Settings > Environment Variables** and add:
   - `ADMIN_PASSWORD` a long password only the team knows
   - `SESSION_SECRET` any long random text (keeps the admin login safe)
   - `NEXT_PUBLIC_FACEBOOK_URL` the Facebook page link, when ready
   - Optional: `NEXT_PUBLIC_ADDRESS`, and `NEXT_PUBLIC_SITE_URL` (the final website address, for search engines)
4. **Redeploy** from the Deployments tab. Visit `/admin`, sign in, and start uploading.

The database tables are created automatically on first use.

## Run it on your own computer

```
npm install
cp .env.example .env.local      # then edit the values
LOCAL_DB=1 npm run dev          # LOCAL_DB=1 uses a small local test database, no setup needed
```

Uploading files needs a Blob token; without one you can still paste YouTube/Vimeo links and test everything else.

## Notes

- Enquiry forms open the visitor's email app with the message ready, addressed to the company email. Nothing is stored and no payments are taken.
- Uploaded files go straight from the browser to Vercel Blob, so large videos work. Deleting an item in admin also deletes its files.

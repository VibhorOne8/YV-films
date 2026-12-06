# YV Films website

Website for YV (Yodhan Vijay) Films and Associations, built with Next.js. The public site shows films, photos and videos from a database, and a private `/admin` page lets the team add, edit and delete them.

## What is where

- `/` the public website (updates itself within a minute of any change in admin)
- `/admin` password-protected area with these tabs: Featured films, Short films, Photos, Videos, Team members, Cast & crew, News, Film updates, Events, Announcements and Company profile
- `lib/content.js` the list of services, plus placeholder text shown only while no database is connected
- `lib/site.js` email, phone, WhatsApp and social links (can also be set with environment variables)

## Put it online with Vercel

1. Create a free account at vercel.com and choose **Add New > Project**, then import this GitHub repository. Click **Deploy**.
2. In the project, open **Storage** and add **Supabase** (Marketplace). It provides both the Postgres database and the file storage, and adds the settings `POSTGRES_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` for you. The storage bucket (`yv-media`) is created automatically on the first upload.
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

Uploading files needs the three Supabase values from `.env.example`; without them you can still paste YouTube/Vimeo links and test everything else.

## Notes

- Enquiry forms open the visitor's email app with the message ready, addressed to the company email. Nothing is stored and no payments are taken.
- Uploaded files go straight from the browser to Supabase Storage. Supabase's free plan accepts files up to 50 MB each and 1 GB in total, so for long films upload to YouTube and paste the link in admin. Deleting an item in admin also deletes its files.

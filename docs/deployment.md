# Static Deployment

The frontend can still be served statically for a local IndexedDB demo, but cloud upload/search/folder functionality requires the Vercel serverless API.

## Vercel deployment

The deployed project is available at `https://bucket-storage.vercel.app`.


```bash
cd /home/akuseptian/bucket-repo
npm install
npx vercel dev
```

Open the URL shown by Vercel. Configure the four variables from `.env.example` in the Vercel project settings.

## GitHub Pages

1. Create a new GitHub repository and push the project files to its `main` branch.
2. In the repository, open **Settings → Pages**.
3. Select **Deploy from a branch**, branch `main`, folder `/ (root)`, then save.
4. Wait for the Pages build and open the URL shown by GitHub.
5. Test the deployed URL in a private browser window: login, verify the five buckets, create a folder, upload a test file, and search for it.

The public site stores file objects in Cloudinary and metadata in Neon. Cloudinary and database credentials are server-side environment variables only.

## Pre-deployment checks

```bash
test -f index.html
test -f app.js
test -f styles.css
grep -q 'bucket-akademik' README.md
```

All four commands must exit with status `0`.

# Static Deployment

This project can be deployed to GitHub Pages because it uses only HTML, CSS, JavaScript, and browser IndexedDB.

## Vercel deployment

The deployed project is available at `https://bucket-storage.vercel.app`.


```bash
cd /home/akuseptian/bucket-repo
python3 -m http.server 8080
```

Open `http://127.0.0.1:8080/index.html`. Stop the server with `Ctrl+C`.

## GitHub Pages

1. Create a new GitHub repository and push the project files to its `main` branch.
2. In the repository, open **Settings → Pages**.
3. Select **Deploy from a branch**, branch `main`, folder `/ (root)`, then save.
4. Wait for the Pages build and open the URL shown by GitHub.
5. Test the deployed URL in a private browser window: login, verify the five buckets, create a folder, upload a test file, and search for it.

The public site hosts the application code. Files and accounts remain local to each browser because the application has no backend or shared object storage. Do not claim centralized cloud persistence.

## Pre-deployment checks

```bash
test -f index.html
test -f app.js
test -f styles.css
grep -q 'bucket-akademik' README.md
```

All four commands must exit with status `0`.

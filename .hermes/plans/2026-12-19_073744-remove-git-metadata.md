# UAS Cloud Computing — Bucket Storage Project

## Goal
Transform the cloned static file-manager project into a public-facing Bucket Storage simulation that satisfies the UAS requirements, then remove the inherited `.git` metadata so the worktree can become a new repository.

## Current context / assumptions

- Workspace: `/home/akuseptian/bucket-repo`.
- Source repository was cloned from `https://github.com/dgx-spark/browser-file-storage.git`.
- The worktree is currently clean on branch `main` tracking `origin/main`.
- Existing files include:
  - `/home/akuseptian/bucket-repo/index.html`
  - `/home/akuseptian/bucket-repo/file-manager.html`
  - `/home/akuseptian/bucket-repo/app.js`
  - `/home/akuseptian/bucket-repo/styles.css`
  - `/home/akuseptian/bucket-repo/README.md`
- The existing application is a vanilla HTML/CSS/JavaScript file manager using IndexedDB, with authentication, upload/download, folder operations, search, import/export, and responsive UI.
- The existing model does not yet expose the UAS-required bucket workflow as a first-class feature. The implementation must add buckets while preserving working authentication and file operations.
- The UAS PDF requires:
  1. At least five buckets with exact names and functions:
     - `bucket-akademik` — data mahasiswa
     - `bucket-dosen` — data dosen
     - `bucket-materi` — materi perkuliahan
     - `bucket-administrasi` — dokumen administrasi
     - `bucket-arsip` — arsip akademik
  2. Folders inside buckets. Required examples include:
     - `bucket-akademik`: `Data_Mahasiswa`, `Data_Nilai`, `Kartu_Rencana_Studi`, `Transkrip_Nilai`
     - `bucket-dosen`: `Data_Dosen`, `RPS`, `Materi_Pengajaran`
  3. At least three uploaded files per bucket, using PDF, DOCX, XLSX, or JPG, stored in the correct folders.
  4. Search by file name and verification that matching results are correct.
  5. Public deployment through a cloud/static hosting provider.
  6. ZIP source code and a PDF report containing architecture, implementation explanation, and screenshots of each tested stage.
- Because the existing application is client-side IndexedDB, “public” deployment means the application URL is publicly accessible; each browser still has its own local simulation data unless a backend is added. Do not claim centralized multi-user cloud persistence without implementing a backend.

## Architecture / proposed approach

Keep the project as a static vanilla JavaScript application and extend its IndexedDB model with `buckets`, `folders`, and bucket-scoped `files` stores. Add a bucket selector and bucket dashboard to the existing file-manager interface, while reusing existing authentication, upload, search, download, delete, and import/export code wherever possible. Seed the five required buckets and their folders on first initialization, use deterministic demo metadata only for empty buckets, and provide a deployment-ready README plus a report artifact without committing credentials or generated user files.

## Step-by-step tasks

### 1. Preserve a recovery copy, then detach the inherited repository metadata

1. From `/home/akuseptian/bucket-repo`, confirm the current directory and clean state:

   ```bash
   cd /home/akuseptian/bucket-repo
   pwd
   git status --short --branch
   test -d .git && printf '.git present\n'
   ```

   Expected output includes:

   ```text
   /home/akuseptian/bucket-repo
   ## main...origin/main
   .git present
   ```

2. Before deletion, make a recovery archive outside the project directory:

   ```bash
   tar -czf /home/akuseptian/bucket-repo-git-metadata-backup.tgz -C /home/akuseptian/bucket-repo .git
   test -s /home/akuseptian/bucket-repo-git-metadata-backup.tgz
   ```

   Expected output: no command error; the archive exists and is non-empty.

3. Remove only the inherited metadata:

   ```bash
   rm -rf -- /home/akuseptian/bucket-repo/.git
   test ! -e /home/akuseptian/bucket-repo/.git && printf '.git removed\n'
   ```

   Expected output:

   ```text
   .git removed
   ```

   Do not run `git init`, create a commit, or push until the implementation is complete and the destination repository is explicitly chosen.

### 2. Establish the data contract before changing the UI

1. Add `/home/akuseptian/bucket-repo/docs/data-model.md` documenting these records:

   ```text
   Bucket:
     id: string
     name: string
     description: string
     createdAt: ISO timestamp

   Folder:
     id: string
     bucketId: string
     name: string
     parentId: string|null
     createdAt: ISO timestamp

   File:
     id: string
     bucketId: string
     folderId: string|null
     name: string
     type: string
     size: number
     blob: Blob or existing storage representation
     uploadedAt: ISO timestamp
     starred: boolean
   ```

2. Define the exact bucket seed list in the document and keep the names unchanged. Use stable IDs derived from the bucket names, not random IDs, so seeding is idempotent.

3. Validation command after the document is written:

   ```bash
   test -f /home/akuseptian/bucket-repo/docs/data-model.md && grep -c 'bucket-akademik' /home/akuseptian/bucket-repo/docs/data-model.md
   ```

   Expected output: the file test succeeds and the final count is at least `1`.

### 3. Add failing unit tests for bucket seed and search behavior

1. Create a minimal Node test setup only if the repository has no test runner:

   ```bash
   cd /home/akuseptian/bucket-repo
   test -f package.json || printf '{"name":"bucket-storage","private":true,"type":"module","scripts":{"test":"node --test tests/**/*.test.js"}}\n' > package.json
   mkdir -p tests
   ```

2. Add `/home/akuseptian/bucket-repo/tests/bucket-model.test.js` with tests that initially fail because the bucket model module does not exist yet:

   ```js
   import test from 'node:test';
   import assert from 'node:assert/strict';
   import {
     REQUIRED_BUCKETS,
     REQUIRED_FOLDERS,
     seedRequiredBuckets,
     searchFiles
   } from '../src/bucket-model.js';

   test('defines the five required UAS buckets', () => {
     assert.deepEqual(REQUIRED_BUCKETS.map((bucket) => bucket.name), [
       'bucket-akademik',
       'bucket-dosen',
       'bucket-materi',
       'bucket-administrasi',
       'bucket-arsip'
     ]);
   });

   test('seeding is idempotent and creates required folders', () => {
     const first = seedRequiredBuckets([], []);
     const second = seedRequiredBuckets(first.buckets, first.folders);
     assert.equal(second.buckets.length, 5);
     assert.equal(second.folders.length, first.folders.length);
     assert.ok(second.folders.some((folder) => folder.name === 'Data_Mahasiswa'));
     assert.ok(second.folders.some((folder) => folder.name === 'RPS'));
   });

   test('search is case-insensitive and scoped to a bucket', () => {
     const files = [
       { id: 'a', bucketId: 'bucket-akademik', name: 'Data_Mahasiswa.pdf' },
       { id: 'b', bucketId: 'bucket-dosen', name: 'Data_Dosen.docx' }
     ];
     assert.deepEqual(searchFiles(files, 'mahasiswa', 'bucket-akademik').map((file) => file.id), ['a']);
     assert.deepEqual(searchFiles(files, 'mahasiswa', 'bucket-dosen'), []);
   });
   ```

3. Run the tests before implementing the module:

   ```bash
   npm test
   ```

   Expected result: the test command fails because `src/bucket-model.js` is not present. This is the required RED phase.

### 4. Implement the pure bucket model and make the tests pass

1. Add `/home/akuseptian/bucket-repo/src/bucket-model.js` with:
   - `REQUIRED_BUCKETS` containing the five exact bucket names and descriptions.
   - `REQUIRED_FOLDERS` containing the required folder mappings and sensible folders for the remaining buckets.
   - `seedRequiredBuckets(existingBuckets, existingFolders)` that adds only missing records and returns `{ buckets, folders }`.
   - `searchFiles(files, query, bucketId)` that performs case-insensitive file-name search and optional bucket scoping.
   - No DOM access or IndexedDB calls in this module so Node tests remain deterministic.

2. Keep the implementation minimal and copy the exact bucket names from the UAS PDF. Do not add unrelated storage providers or backend abstractions at this stage.

3. Run:

   ```bash
   npm test
   ```

   Expected result: all bucket-model tests pass. This is the GREEN phase.

### 5. Add IndexedDB stores and idempotent first-run seeding

1. In `/home/akuseptian/bucket-repo/app.js`, locate `AuthManager.init()` and the existing IndexedDB `onupgradeneeded` handler.

2. Increase the database version and add object stores/indexes for:
   - `buckets`, key path `id`;
   - `folders`, key path `id`, indexes for `bucketId` and `parentId`;
   - update the existing file store or file records so every file has `bucketId` and `folderId`.

3. After the database opens and the current user is known, call the pure `seedRequiredBuckets` logic and persist only missing bucket/folder records. Do not recreate or duplicate records on refresh.

4. Keep data isolation consistent with the existing authentication design. Buckets, folders, and files for one user must not appear for another user unless the application explicitly documents them as shared demo data.

5. Run the unit tests:

   ```bash
   npm test
   ```

   Expected result: all model tests pass.

6. Add a browser smoke checklist at `/home/akuseptian/bucket-repo/tests/bucket-smoke.md` covering first load, refresh, logout/login, and browser storage reset. The checklist must require verifying exactly five seeded bucket names and no duplicate folders after refresh.

### 6. Add bucket navigation without breaking the existing file manager

1. In `/home/akuseptian/bucket-repo/index.html`, add a bucket area before the existing file area with:
   - a heading `BUCKETS`;
   - a bucket list container with a stable ID such as `bucketList`;
   - a button `NEW_BUCKET`;
   - a visible current bucket name and description;
   - a folder breadcrumb scoped to the selected bucket.

2. In `/home/akuseptian/bucket-repo/app.js`, add handlers for:
   - selecting a bucket;
   - creating a bucket with a unique name and description;
   - creating a folder under the selected bucket;
   - deleting a bucket only after confirmation, including its folders/files according to the project’s existing delete policy;
   - navigating between bucket and folder scopes;
   - rendering empty states that identify the current bucket.

3. Preserve existing handlers for upload, download, rename, delete, star, grid/list view, theme, and authentication. Refactor duplicated rendering logic into small functions instead of adding parallel versions of the same behavior.

4. In `/home/akuseptian/bucket-repo/styles.css`, add bucket cards/list styles that use the existing terminal theme and responsive behavior. Do not introduce a second unrelated design system.

5. Browser verification using the existing page:

   ```bash
   cd /home/akuseptian/bucket-repo
   python3 -m http.server 8080
   ```

   Open `http://127.0.0.1:8080/index.html` in a modern browser and verify:
   - the five required buckets appear after first load;
   - selecting a bucket changes the visible folder/file scope;
   - creating a folder keeps it inside the selected bucket;
   - refresh does not duplicate seeded buckets/folders.

   Stop the server after verification with `Ctrl+C`. Do not claim this validation passed without actually performing the browser steps.

### 7. Implement the UAS upload requirement and search verification

1. Ensure the upload modal accepts multiple files and records each file under the selected bucket and selected folder.

2. Validate the required file types in `/home/akuseptian/bucket-repo/app.js`:
   - PDF: `application/pdf`;
   - DOCX: `application/vnd.openxmlformats-officedocument.wordprocessingml.document`;
   - XLSX: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`;
   - JPG/JPEG: `image/jpeg`.

   Reject unsupported files with a visible message and leave existing valid files unchanged.

3. Ensure search uses the selected bucket scope and matches file names case-insensitively. Show an empty result state for no matches.

4. Add a test case to `/home/akuseptian/bucket-repo/tests/bucket-model.test.js` for three files in one bucket and a search query that returns only the expected file.

5. Run:

   ```bash
   npm test
   ```

   Expected result: all tests pass.

6. Browser acceptance checklist:
   - Upload at least three allowed-format files into every required bucket.
   - Place each file in an appropriate folder.
   - Search for a known file name and verify the result is correct.
   - Search for a name that belongs to another bucket and verify the scoped result is empty.
   - Delete one test file and verify it disappears after refresh.

### 8. Prepare deployment as a public static application

1. Update `/home/akuseptian/bucket-repo/README.md` so it documents:
   - the five bucket names;
   - the folder examples required by the UAS;
   - IndexedDB/browser-local persistence limitation;
   - local run command;
   - public deployment steps for one selected provider;
   - how to reset demo data by clearing the site’s IndexedDB;
   - the exact smoke-test checklist.

2. Add `/home/akuseptian/bucket-repo/docs/deployment.md` with one concrete deployment path. Prefer GitHub Pages, Cloudflare Pages, or Vercel for this static project; do not describe a backend deployment that the application does not have.

3. The deployment instructions must include these exact checks:

   ```bash
   test -f index.html
   test -f app.js
   test -f styles.css
   grep -q 'bucket-akademik' README.md
   ```

   Expected result: all commands exit with code `0`.

4. Do not include private credentials, browser database contents, or user-uploaded files in the repository.

### 9. Prepare the required documentation and evidence package

1. Create `/home/akuseptian/bucket-repo/docs/report-outline.md` with these sections:
   - problem background;
   - requirements mapping to the UAS PDF;
   - system architecture diagram;
   - IndexedDB data model;
   - implementation explanation for authentication, buckets, folders, upload, search, and deployment;
   - black-box test table;
   - screenshot checklist for every required stage;
   - public deployment URL placeholder to be filled only after successful deployment.

2. Capture actual screenshots during browser acceptance testing for:
   - login screen;
   - five seeded buckets;
   - bucket folder structure;
   - upload modal/progress;
   - files inside a bucket folder;
   - search results;
   - delete bucket confirmation/result;
   - deployed public URL.

3. Do not use fabricated screenshots. If a stage was not tested, label it as pending rather than claiming success.

4. Package the source only after tests and browser verification pass:

   ```bash
   cd /home/akuseptian
   zip -r bucket-storage-uas.zip bucket-repo -x 'bucket-repo/.git/*' 'bucket-repo/node_modules/*'
   unzip -l bucket-storage-uas.zip
   ```

   Expected archive contents include `bucket-repo/index.html`, `bucket-repo/app.js`, `bucket-repo/styles.css`, `bucket-repo/README.md`, `bucket-repo/docs/`, and `bucket-repo/tests/`.

### 10. Initialize the new repository only after implementation approval

This is a separate final step and must not be done until the user confirms the project is ready:

```bash
cd /home/akuseptian/bucket-repo
git init -b main
git add .
git status --short
git commit -m "Build cloud bucket storage UAS project"
git status --short --branch
```

Expected final status after the commit:

```text
## main
```

Do not add a remote or push until the user supplies or confirms the destination repository URL.

## Tests / validation

- **Model TDD:** write failing Node tests for exact bucket names, idempotent seed, and bucket-scoped search; implement `src/bucket-model.js`; run `npm test` until green.
- **IndexedDB validation:** start from a cleared browser database, verify five buckets and required folders, refresh, and verify no duplication.
- **Upload validation:** upload at least three allowed-format files into every required bucket and verify each file appears in the correct folder.
- **Search validation:** test a matching file name, a case variation, a no-match query, and a name from another bucket.
- **Delete validation:** delete a bucket only after confirmation and verify the resulting state after refresh.
- **Deployment validation:** open the public URL in a clean/private browser session, confirm the app loads, authenticate, verify bucket seeding, and record the URL.
- **Packaging validation:** inspect the ZIP listing and confirm no `.git`, `node_modules`, credentials, or private uploaded files are included.
- **Repository validation:** only after approval, run `git status --short --branch` and confirm the new repository has one initial commit.

## Risks, tradeoffs, and open questions

- **Browser-local storage limitation:** the existing app uses IndexedDB, so public hosting does not create shared cloud storage. A true multi-user cloud bucket requires a backend and object storage, which is outside the current static architecture unless explicitly requested.
- **File quota:** large uploads may exceed browser storage. The UI should show a clear quota error and retain already-uploaded files.
- **Data migration:** increasing IndexedDB schema version must preserve existing users/files. Test migration from a populated database, not only a fresh browser profile.
- **Deletion semantics:** deleting a bucket can remove many files. Require an explicit confirmation and document whether deletion is recursive.
- **Security:** the current authentication/password approach is a client-side demonstration, not production authentication. State this limitation in README and report.
- **Deployment provider:** the final provider and public URL are not yet chosen. Do not invent a URL; leave a documented placeholder until deployment is actually completed.
- **Repository ownership:** removing `.git` destroys local history and remote configuration. The backup archive must exist before deletion, and a new remote must be confirmed before any push.

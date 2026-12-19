# Browser Smoke Checklist

Run from `/home/akuseptian/bucket-repo` with `python3 -m http.server 8080`, then open `http://127.0.0.1:8080/index.html`.

- [ ] Register or use the default demo account and log in.
- [ ] Verify exactly five seeded buckets appear: `bucket-akademik`, `bucket-dosen`, `bucket-materi`, `bucket-administrasi`, `bucket-arsip`.
- [ ] Select each bucket and verify its description changes.
- [ ] Verify required folders appear in the selected bucket.
- [ ] Refresh the page and verify no duplicate buckets or folders appear.
- [ ] Create a custom folder and verify it remains inside the selected bucket after refresh.
- [ ] Upload allowed PDF, DOCX, XLSX, and JPG/JPEG files into the selected folder.
- [ ] Search by a partial filename and verify matching results are scoped to the selected bucket.
- [ ] Search for a file that belongs to another bucket and verify it is not shown in the current bucket.
- [ ] Delete a test bucket after confirmation and verify its files disappear after refresh.
- [ ] Clear the site's IndexedDB and verify first-run bucket seeding starts again.

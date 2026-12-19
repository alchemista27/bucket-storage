# Data Model

The application is a static client-side simulation. Records are stored in IndexedDB and scoped by the authenticated username.

## Bucket

- `id`: stable bucket identifier
- `name`: visible bucket name
- `description`: bucket function
- `createdAt`: ISO timestamp
- `userId`: owning browser user

Required seed buckets:

- `bucket-akademik` — data mahasiswa
- `bucket-dosen` — data dosen
- `bucket-materi` — materi perkuliahan
- `bucket-administrasi` — dokumen administrasi
- `bucket-arsip` — arsip akademik

## Folder

- `id`: stable folder identifier
- `folderId`: stable folder identifier used by the UI
- `bucketId`: owning bucket
- `name`: folder name
- `parentId`: parent folder identifier or `null`
- `createdAt`: ISO timestamp
- `userId`: owning browser user

Required seeded folder examples include `Data_Mahasiswa`, `Data_Nilai`, `Kartu_Rencana_Studi`, `Transkrip_Nilai`, `Data_Dosen`, `RPS`, and `Materi_Pengajaran`.

## File

- `id`: IndexedDB key
- `bucketId`: owning bucket
- `folderId`: owning folder or `null` for the bucket root
- `name`: original filename
- `type`: UI file category
- `size`: formatted display size
- `sizeBytes`: numeric size
- `blob`: binary content in the `fileData` store
- `modified`: ISO timestamp
- `starred`: boolean
- `checksum`: SHA-256 checksum
- `userId`: owning browser user

Seeding is idempotent: stable bucket and folder identifiers are written with `put`, so refreshes do not duplicate the required records.

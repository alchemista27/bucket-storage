# UAS Report Outline — Bucket Storage

## 1. Problem Background

Explain the need for organized academic file storage and the limitations of unmanaged local folders.

## 2. Requirements Mapping

Map the UAS requirements to the five buckets, seeded folders, allowed file formats, upload evidence, search evidence, deployment, and ZIP packaging.

## 3. System Architecture

Describe the static HTML/CSS/JavaScript client, authentication demo, IndexedDB stores (`users`, `files`, `fileData`, `buckets`, `folders`), and browser-local persistence limitation.

## 4. Data Model

Use `docs/data-model.md` and explain the relationships between bucket, folder, file metadata, and file blob records.

## 5. Implementation

Cover authentication, bucket seeding, bucket navigation, folder creation, allowed-format validation, upload progress, search, download, delete, and import/export.

## 6. Black-Box Testing

Record test cases for first load, refresh idempotency, bucket selection, folder creation, valid/invalid uploads, scoped search, deletion, and public deployment.

## 7. Screenshot Evidence Checklist

- Login screen
- Five seeded buckets
- Bucket folder structure
- Upload modal and progress
- Files inside a bucket folder
- Search result
- Delete bucket confirmation/result
- Public deployment URL

Only include screenshots captured from an actual browser test. Untested stages must be marked pending.

## 8. Deployment URL

`PENDING — fill only after a real public deployment has been completed and verified.`

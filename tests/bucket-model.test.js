import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REQUIRED_BUCKETS,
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

test('search returns all matching files when no bucket is selected', () => {
  const files = [
    { id: 'a', bucketId: 'bucket-akademik', name: 'Materi.pdf' },
    { id: 'b', bucketId: 'bucket-materi', name: 'Materi.docx' },
    { id: 'c', bucketId: 'bucket-dosen', name: 'RPS.pdf' }
  ];
  assert.deepEqual(searchFiles(files, 'materi').map((file) => file.id), ['a', 'b']);
});

test('search returns only the expected file among three files in one bucket', () => {
  const files = [
    { id: 'a', bucketId: 'bucket-materi', name: 'Materi_Basis_Data.pdf' },
    { id: 'b', bucketId: 'bucket-materi', name: 'Tugas_Basis_Data.docx' },
    { id: 'c', bucketId: 'bucket-materi', name: 'Referensi_Jaringan.xlsx' }
  ];
  assert.deepEqual(searchFiles(files, 'referensi', 'bucket-materi').map((file) => file.id), ['c']);
});

export const REQUIRED_BUCKETS = [
  { id: 'bucket-akademik', name: 'bucket-akademik', description: 'Penyimpanan data mahasiswa' },
  { id: 'bucket-dosen', name: 'bucket-dosen', description: 'Penyimpanan data dosen' },
  { id: 'bucket-materi', name: 'bucket-materi', description: 'Penyimpanan materi perkuliahan' },
  { id: 'bucket-administrasi', name: 'bucket-administrasi', description: 'Dokumen administrasi' },
  { id: 'bucket-arsip', name: 'bucket-arsip', description: 'Penyimpanan arsip akademik' }
];

export const REQUIRED_FOLDERS = {
  'bucket-akademik': ['Data_Mahasiswa', 'Data_Nilai', 'Kartu_Rencana_Studi', 'Transkrip_Nilai'],
  'bucket-dosen': ['Data_Dosen', 'RPS', 'Materi_Pengajaran'],
  'bucket-materi': ['Materi_Kuliah', 'Tugas', 'Referensi'],
  'bucket-administrasi': ['Surat_Masuk', 'Surat_Keluar', 'Laporan'],
  'bucket-arsip': ['Arsip_Akademik', 'Arsip_Kegiatan', 'Arsip_Lainnya']
};

export function seedRequiredBuckets(existingBuckets = [], existingFolders = []) {
  const buckets = [...existingBuckets];
  const folders = [...existingFolders];
  const bucketIds = new Set(buckets.map((bucket) => bucket.id));

  for (const bucket of REQUIRED_BUCKETS) {
    if (!bucketIds.has(bucket.id)) {
      buckets.push({ ...bucket, createdAt: new Date().toISOString() });
      bucketIds.add(bucket.id);
    }
    const folderNames = REQUIRED_FOLDERS[bucket.id] || [];
    const folderKeys = new Set(
      folders
        .filter((folder) => folder.bucketId === bucket.id)
        .map((folder) => folder.name)
    );
    for (const name of folderNames) {
      if (!folderKeys.has(name)) {
        folders.push({
          id: `${bucket.id}/${name}`,
          bucketId: bucket.id,
          name,
          parentId: null,
          createdAt: new Date().toISOString()
        });
        folderKeys.add(name);
      }
    }
  }
  return { buckets, folders };
}

export function searchFiles(files, query = '', bucketId = null) {
  const needle = String(query).trim().toLowerCase();
  return files.filter((file) => {
    const inBucket = !bucketId || file.bucketId === bucketId;
    const matchesName = !needle || String(file.name || '').toLowerCase().includes(needle);
    return inBucket && matchesName;
  });
}

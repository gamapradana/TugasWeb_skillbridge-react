export const VALID = ['low', 'medium', 'high'] as const;

export type Priority = (typeof VALID)[number];

export function normalizePriority(value: unknown): Priority {
    
  
  if (typeof value !== 'string') {
    return 'medium';
  }

  
  const teks = value.trim().toLowerCase();

  
  if ((VALID as readonly string[]).includes(teks)) {
    return teks as Priority;
  }


  return 'medium';
}


export interface SuggestedPriority {
  priority: Priority;
  reason: string;
}

export function parseAiPriority(data: any): SuggestedPriority {
 
  const content = data?.choices?.[0]?.message?.content;

  if (typeof content !== 'string') {
    throw new Error('Respons AI kosong');
  }


  let parsed: any;

  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Respons AI tidak valid');
  }


  const reason =
    typeof parsed?.reason === 'string'
      ? parsed.reason.trim().slice(0, 200)
      : '';

  return {
    priority: normalizePriority(parsed?.priority),
    reason: reason || 'Tidak ada alasan',
  };
}
export const VALID_TYPES = [
  'Full-time',
  'Part-time',
  'Internship',
  'Contract',
] as const;

export type JobType = (typeof VALID_TYPES)[number];

export interface GeneratedJobDraft {
  posisi: string;
  perusahaan: string;
  lokasi: string;
  tipe: JobType;
  gaji: number;
  deskripsi: string;
}

export function normalizeJobDraft(data: any): GeneratedJobDraft {
  const posisi =
    typeof data?.posisi === 'string'
      ? data.posisi.trim().slice(0, 100)
      : '';

  const perusahaan =
    typeof data?.perusahaan === 'string'
      ? data.perusahaan.trim().slice(0, 100)
      : '';

  const lokasi =
    typeof data?.lokasi === 'string'
      ? data.lokasi.trim().slice(0, 100)
      : '';

  const tipe: JobType = VALID_TYPES.includes(data?.tipe)
    ? data.tipe
    : 'Full-time';

  const rawGaji = data?.gaji;

  const gaji =
    typeof rawGaji === 'number' &&
    Number.isFinite(rawGaji) &&
    rawGaji >= 0
      ? Math.floor(rawGaji)
      : 0;

  const deskripsi =
    typeof data?.deskripsi === 'string'
      ? data.deskripsi.trim().slice(0, 2000)
      : '';

  return {
    posisi,
    perusahaan,
    lokasi,
    tipe,
    gaji,
    deskripsi,
  };
}

export function parseGeneratedJob(content: unknown): GeneratedJobDraft {
  if (typeof content !== 'string') {
    throw new Error('Respons AI kosong');
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Respons AI tidak valid');
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    Array.isArray(parsed)
  ) {
    throw new Error('Format data AI tidak valid');
  }

  return normalizeJobDraft(parsed);
}

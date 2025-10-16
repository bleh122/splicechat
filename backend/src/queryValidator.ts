export function isValidVariant(query: string): boolean {
  if (!query || typeof query !== 'string') return false;

  // Expect "chr1:123456:A:G"
  const regex = /^(chr)?(?:[1-9]|1[0-9]|2[0-2]|X|Y|M):[1-9]\d*:[ACGTN]+:[ACGTN]+$/i;
  return regex.test(query.trim());
}

export function normalizeVariant(query: string) {
  if (!isValidVariant(query)) return null;

  const [chromRaw, posRaw, refRaw, altRaw] = query.split(':');
  const chrom = chromRaw.startsWith('chr') ? chromRaw : `chr${chromRaw}`;
  return {
    chrom: chrom,
    pos: parseInt(posRaw, 10),
    ref: refRaw.toUpperCase(),
    alt: altRaw.toUpperCase(),
  };
}
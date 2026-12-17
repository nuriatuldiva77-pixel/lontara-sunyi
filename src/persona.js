// Persona tokoh: cerita mengikuti pilihan tokoh di dashboard.
// Laki-laki  -> "Kakek" (Kakek muda, Kakek tua)
// Perempuan  -> "Nenek" (Nenek muda, Nenek tua), cucu memanggil "Nek"
let gender = 'male';

export const setGender = (g) => { gender = g === 'female' ? 'female' : 'male'; };
export const getGender = () => gender;
export const isFemale = () => gender === 'female';

// Ganti sebutan pada teks cerita sesuai tokoh. Laki-laki: teks apa adanya.
export function tx(s) {
  if (gender !== 'female' || typeof s !== 'string') return s;
  return s
    .replace(/\bKAKEK\b/g, 'NENEK')
    .replace(/\bKakek\b/g, 'Nenek')
    .replace(/\bkakek\b/g, 'nenek')
    .replace(/\bKek\b/g, 'Nek')
    .replace(/\bkek\b/g, 'nek');
}

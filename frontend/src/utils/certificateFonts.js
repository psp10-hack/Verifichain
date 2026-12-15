/** CSS font stack for live certificate preview. */
export function certificateFontFamily(fontStyle) {
  const key = String(fontStyle || '').trim();
  const map = {
    'Playfair Display': '"Playfair Display", Georgia, "Times New Roman", serif',
    Georgia: 'Georgia, "Times New Roman", serif',
    'Times New Roman': '"Times New Roman", Georgia, serif',
    Helvetica: 'Helvetica, Arial, sans-serif',
    Montserrat: 'Montserrat, Helvetica, Arial, sans-serif',
  };
  return map[key] || map['Playfair Display'];
}
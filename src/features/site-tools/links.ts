// Links in the tools row of the footer. Each tool adds one line.
export interface ToolLink { hash: string; en: string; ar: string }

export const toolLinks: ToolLink[] = [
  { hash: '#/comfort', en: 'Comfort settings', ar: 'إعدادات الراحة' },
  { hash: '#/offline', en: 'Use offline', ar: 'الاستخدام دون إنترنت' },
  { hash: '#/privacy', en: 'Your data', ar: 'بياناتك' },
  { hash: '#/plans', en: 'Treatment plan', ar: 'خطة العلاج' },
  { hash: '#/claims', en: 'Insurance claims', ar: 'مطالبات التأمين' },
  { hash: '#/year', en: 'Year in smiles', ar: 'عامك في الابتسامة' },
  { hash: '#/sessions', en: 'Open sessions', ar: 'جلسات مفتوحة' },
  { hash: '#/manage', en: 'My session booking', ar: 'حجز الجلسة' },
  { hash: '#/desk', en: 'Team sign-in', ar: 'دخول الفريق' },
];

import type { DemoMeta } from '../types';

export const meta: DemoMeta = {
  slug: 'dar-smile',
  domain: 'darsmile.jo',
  name: { en: 'Dar Smile Dental Clinic', ar: 'عيادة دار سمايل لطب الأسنان' },
  type: { en: 'Dental clinic', ar: 'عيادة أسنان' },
  tagline: {
    en: 'Unhurried dentistry for smiles worth keeping.',
    ar: 'طبّ أسنان بلا استعجال، لابتسامة تستحق أن تدوم.',
  },
  brief: {
    en: 'A boutique clinic in Abdoun was losing new patients to phone tag: appointments could only be made by calling during working hours, and prices stayed a mystery until patients were in the chair.',
    ar: 'كانت عيادة صغيرة في عبدون تخسر مرضى جدداً بسبب الاتصالات الفائتة: الحجز لا يتم إلا هاتفياً خلال الدوام، والأسعار تبقى مجهولة حتى يجلس المريض على الكرسي.',
  },
  solution: {
    en: 'A calm, bilingual site with clear "from" prices and a five-step booking flow that shows each dentist\'s real availability, so a patient can book at midnight in under a minute.',
    ar: 'موقع هادئ بلغتين، بأسعار تبدأ من مبالغ واضحة، وحجز من خمس خطوات يعرض المواعيد المتاحة لكل طبيب، ليحجز المريض في منتصف الليل خلال أقل من دقيقة.',
  },
  features: {
    en: [
      'Five-step online booking with live availability',
      'Treatment menu with durations and starting prices',
      'Category filters for check-ups, cosmetic, orthodontics and kids',
      'Dentist profiles with languages and clinic days',
      'Every "Book" button preselects the treatment or dentist',
      'Fully bilingual, with mirrored right-to-left Arabic',
      'Confirmation codes and a downloadable calendar invite',
      'My appointments: reschedule or cancel up to 24 hours before',
      'Cost estimator with insurance cover and visit count',
      'Three-question guide that suggests the right first visit',
      'Dentist comparison with each next free visit',
      'Brushing and flossing journal with streaks and a brush-change reminder',
      'Search across treatments, dentists, questions and pages (Ctrl K)',
    ],
    ar: [
      'حجز إلكتروني من خمس خطوات مع المواعيد المتاحة',
      'قائمة علاجات بالمدة والسعر الابتدائي',
      'تصفية حسب الفئة: فحص، تجميل، تقويم، أطفال',
      'ملفات الأطباء مع اللغات وأيام الدوام',
      'كل زر «احجز» يختار العلاج أو الطبيب مسبقاً',
      'ثنائي اللغة بالكامل مع عربية من اليمين إلى اليسار',
      'رموز تأكيد مع ملف تقويم قابل للتنزيل',
      'مواعيدي: إعادة الجدولة أو الإلغاء حتى 24 ساعة قبل الزيارة',
      'حاسبة تكلفة مع تغطية التأمين وعدد الزيارات',
      'دليل من ثلاثة أسئلة يقترح الزيارة الأولى المناسبة',
      'مقارنة بين الأطباء مع أقرب موعد متاح لكل منهم',
      'يوميات للتفريش والخيط مع سلسلة متواصلة وتذكير بتغيير الفرشاة',
      'بحث في العلاجات والأطباء والأسئلة والصفحات (Ctrl K)',
    ],
  },
  views: ['', 'treatments', 'doctors', 'book', 'my', 'costs', 'guide'],
  pages: {
    en: ['Home', 'Treatments', 'Doctors', 'Book a visit', 'My appointments', 'Costs', 'Treatment guide'],
    ar: ['الرئيسية', 'العلاجات', 'الأطباء', 'احجز موعداً', 'مواعيدي', 'التكاليف', 'دليل العلاج'],
  },
  palette: [
    { name: { en: 'Deep teal', ar: 'أخضر مزرق عميق' }, hex: '#0f766e' },
    { name: { en: 'Mint', ar: 'نعناعي' }, hex: '#d6eee5' },
    { name: { en: 'Mint white', ar: 'أبيض نعناعي' }, hex: '#f4f7f2' },
    { name: { en: 'Soft coral', ar: 'مرجاني ناعم' }, hex: '#ee8a6f' },
    { name: { en: 'Ink', ar: 'حبر' }, hex: '#0b2b29' },
  ],
  fonts: [
    { role: { en: 'Headings', ar: 'العناوين' }, family: 'Fraunces' },
    { role: { en: 'Body', ar: 'النصوص' }, family: 'Manrope' },
    { role: { en: 'Arabic headings', ar: 'العناوين العربية' }, family: 'Readex Pro' },
    { role: { en: 'Arabic body', ar: 'النصوص العربية' }, family: 'IBM Plex Sans Arabic' },
  ],
  fontsUrl:
    'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Manrope:wght@400;500;600;700&family=Readex+Pro:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap',
  themeColor: '#f4f7f2',
};

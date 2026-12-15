import type { Guide } from './logic';

// General guidance written by the clinic team. It is not a diagnosis; say when to call a professional.
const en = {
  kicker: 'Aftercare',
  title: 'After your visit',
  lead: 'Pick a treatment to see what to expect, hour by hour, and when to call us. These are general notes. Your dentist may give you different advice.',
  pick: 'Treatment',
  timeline: 'Hour by hour',
  callTitle: 'Call us if',
  print: 'Print this guide',
  sheetNote: 'General guidance from the Dar Smile team, not a diagnosis. If something worries you, call us or your doctor.',
  phone: 'Phone',
  urgent: 'Trouble breathing or swallowing, swelling that spreads towards your eye or neck, or bleeding that will not stop is an emergency. Go to the nearest emergency department or call your local emergency number.',
  footer: 'Aftercare guides',
  when: {
    0: 'Right after',
    1: 'One hour later',
    2: 'Two hours later',
    4: 'Four hours later',
    12: 'That evening',
    24: 'The next day',
    48: 'Two days later',
  } as Record<number, string>,
  guides: [
    {
      id: 'fillings',
      steps: [
        { h: 0, text: 'Your mouth may stay numb for two to three hours. Do not eat until the feeling is back, and take care not to bite your cheek, lip or tongue.' },
        { h: 2, text: 'Start with soft food and sip water. Chew on the other side for the rest of the day.' },
        { h: 24, text: 'The tooth can feel sensitive to cold or pressure for a few days. Brush gently with a soft brush.' },
        { h: 48, text: 'Things should be back to normal. Floss gently around the filling as usual.' },
      ],
      call: ['Pain that gets worse, or is still there after three days.', 'A bite that feels too high or uneven.', 'Swelling of the gum or face, or a fever.'],
    },
    {
      id: 'whitening',
      steps: [
        { h: 0, text: 'Mild sensitivity is common for up to 48 hours. Teeth stain easily at first, so avoid coffee, tea, red wine, curry, berries, cola and smoking for two days.' },
        { h: 4, text: 'If your teeth ache, drink cool water and avoid very hot or very cold food and drinks.' },
        { h: 24, text: 'Use take-home trays or gel only as your dentist told you. Do not use them more often or for longer.' },
        { h: 48, text: 'Sensitivity should fade. Keep brushing gently with a soft brush. A toothpaste for sensitive teeth can help.' },
      ],
      call: ['Sharp pain that lasts longer than 48 hours.', 'Gums or lips that burn, blister or stay sore.'],
    },
    {
      id: 'bonding',
      steps: [
        { h: 0, text: 'For the first day, avoid biting hard food such as nuts, ice or hard bread. Do not bite your nails or pens while the bonding lasts.' },
        { h: 2, text: 'Hot and cold drinks may feel different for a few days. This usually settles.' },
        { h: 24, text: 'Brush gently with a fluoride toothpaste. Bonding can stain, so go easy on coffee, tea and red wine for two days.' },
        { h: 48, text: 'If an edge chips, tell us early, because a small repair is simpler. Ask us before whitening: it does not change the colour of bonding.' },
      ],
      call: ['A piece of the bonding breaks off.', 'Your teeth touch on one side only when you bite.', 'Pain that gets worse or does not settle after three days.'],
    },
    {
      id: 'veneers',
      steps: [
        { h: 0, text: 'Your teeth may feel tender for a day or two. Any numbness fades within a few hours, so take care not to bite your cheek or lip.' },
        { h: 2, text: 'Sip water and eat soft food until your bite feels normal. Do not bite nails, ice or other hard things.' },
        { h: 24, text: 'Brush twice a day with a soft brush, angled along the gum line, and clean between your teeth daily. Wear a night guard if we gave you one.' },
        { h: 48, text: 'Keep your follow-up visit. We check your bite and your gum line.' },
      ],
      call: ['Pain when you bite that does not ease within three days.', 'A veneer that feels loose, moves or has chipped.', 'Gums that bleed or stay swollen for more than a week.'],
    },
    {
      id: 'sealants',
      steps: [
        { h: 0, text: 'The sealant sets during the visit, so you can usually eat and drink as normal. Follow any different advice your dentist gives you.' },
        { h: 24, text: 'Brush as usual. Run your tongue over the sealed tooth. It should feel smooth.' },
        { h: 48, text: 'Keep your usual routine and regular check-ups. Sealants help, but they do not replace brushing.' },
      ],
      call: ['The sealant feels rough or high, or part of it has come off.', 'Pain or sensitivity that lasts more than two days.'],
    },
    {
      id: 'fluoride',
      steps: [
        { h: 0, text: 'Ask us how long to wait before eating or drinking. It is often around 30 minutes.' },
        { h: 1, text: 'Soft food and cool drinks are fine for the rest of the day. Avoid hot drinks, and hard, crunchy or sticky food.' },
        { h: 12, text: 'Wait until tomorrow morning before brushing, unless we told you otherwise. Then brush as usual.' },
      ],
      call: ['A rash, itching, or swelling of the lips or face.', 'Stomach upset that does not pass.'],
    },
  ] as Guide[],
};

const ar: typeof en = {
  kicker: 'العناية بعد الزيارة',
  title: 'بعد زيارتك',
  lead: 'اختر علاجاً لترى ما الذي تتوقعه ساعة بساعة، ومتى تتصل بنا. هذه إرشادات عامة، وقد يعطيك طبيبك نصيحة مختلفة.',
  pick: 'العلاج',
  timeline: 'ساعة بساعة',
  callTitle: 'اتصل بنا إذا',
  print: 'اطبع هذا الدليل',
  sheetNote: 'إرشادات عامة من فريق دار سمايل، وليست تشخيصاً. إذا أقلقك شيء، اتصل بنا أو بطبيبك.',
  phone: 'الهاتف',
  urgent: 'صعوبة التنفس أو البلع، أو تورّم ينتشر نحو العين أو الرقبة، أو نزف لا يتوقف، حالة طارئة. توجّه إلى أقرب قسم طوارئ أو اتصل برقم الطوارئ المحلي.',
  footer: 'دليل العناية بعد الزيارة',
  when: {
    0: 'فوراً',
    1: 'بعد ساعة',
    2: 'بعد ساعتين',
    4: 'بعد أربع ساعات',
    12: 'مساء اليوم',
    24: 'اليوم التالي',
    48: 'بعد يومين',
  } as Record<number, string>,
  guides: [
    {
      id: 'fillings',
      steps: [
        { h: 0, text: 'قد يبقى فمك مخدّراً لساعتين أو ثلاث. لا تأكل حتى يعود الإحساس، وانتبه كي لا تعضّ خدّك أو شفتك أو لسانك.' },
        { h: 2, text: 'ابدأ بطعام لين واشرب الماء. امضغ من الجهة الأخرى لبقية اليوم.' },
        { h: 24, text: 'قد يحسّ السنّ بحساسية للبارد أو للضغط لبضعة أيام. نظّف أسنانك بلطف بفرشاة ناعمة.' },
        { h: 48, text: 'يُفترض أن تعود الأمور إلى طبيعتها. استخدم الخيط بلطف حول الحشوة كالمعتاد.' },
      ],
      call: ['ألم يزداد، أو ما زال موجوداً بعد ثلاثة أيام.', 'إحساس بأن العضّ مرتفع أو غير متساوٍ.', 'تورّم في اللثة أو الوجه، أو ارتفاع في الحرارة.'],
    },
    {
      id: 'whitening',
      steps: [
        { h: 0, text: 'الحساسية الخفيفة شائعة حتى 48 ساعة. تتلوّن الأسنان بسهولة في البداية، فتجنّب القهوة والشاي والنبيذ الأحمر والكاري والتوت والمشروبات الغازية والتدخين ليومين.' },
        { h: 4, text: 'إذا آلمتك أسنانك فاشرب ماءً بارداً، وتجنّب الأطعمة والمشروبات الساخنة جداً أو الباردة جداً.' },
        { h: 24, text: 'استخدم القوالب أو الجل المنزلي كما أوصاك طبيبك فقط، ولا تزد عدد المرات أو مدة الاستخدام.' },
        { h: 48, text: 'يُفترض أن تخفّ الحساسية. تابع تنظيف أسنانك بلطف بفرشاة ناعمة. وقد يفيدك معجون للأسنان الحساسة.' },
      ],
      call: ['ألم حادّ يستمر أكثر من 48 ساعة.', 'لثة أو شفاه تحترق أو تتقرّح أو تبقى موجوعة.'],
    },
    {
      id: 'bonding',
      steps: [
        { h: 0, text: 'في اليوم الأول تجنّب العضّ على طعام قاسٍ مثل المكسّرات والثلج والخبز اليابس. ولا تقضم أظافرك أو الأقلام ما دام الترميم في فمك.' },
        { h: 2, text: 'قد تبدو المشروبات الساخنة والباردة مختلفة لبضعة أيام. وغالباً يزول ذلك.' },
        { h: 24, text: 'نظّف أسنانك بلطف بمعجون يحتوي على الفلورايد. قد يتلوّن الترميم، فخفّف من القهوة والشاي والنبيذ الأحمر ليومين.' },
        { h: 48, text: 'إذا تشظّت حافة فأخبرنا مبكراً، فالإصلاح الصغير أسهل. اسألنا قبل أي تبييض، لأنه لا يغيّر لون الترميم.' },
      ],
      call: ['انكسار جزء من الترميم.', 'إحساس بأن أسنانك تتلامس من جهة واحدة فقط عند العضّ.', 'ألم يزداد أو لا يهدأ بعد ثلاثة أيام.'],
    },
    {
      id: 'veneers',
      steps: [
        { h: 0, text: 'قد تحسّ أسنانك بألم خفيف ليوم أو يومين. يزول أي تخدير خلال ساعات قليلة، فانتبه كي لا تعضّ خدّك أو شفتك.' },
        { h: 2, text: 'اشرب الماء وكل طعاماً ليّناً حتى يعود العضّ إلى طبيعته. لا تعضّ الأظافر أو الثلج أو الأشياء القاسية.' },
        { h: 24, text: 'نظّف أسنانك مرتين يومياً بفرشاة ناعمة مائلة نحو خط اللثة، ونظّف ما بين الأسنان كل يوم. ارتدِ واقي الأسنان الليلي إن أعطيناك واحداً.' },
        { h: 48, text: 'احرص على موعد المتابعة. نفحص فيه العضّ وخط اللثة.' },
      ],
      call: ['ألم عند العضّ لا يخفّ خلال ثلاثة أيام.', 'قشرة تبدو مرتخية أو تتحرك أو تشظّت.', 'لثة تنزف أو تبقى متورمة لأكثر من أسبوع.'],
    },
    {
      id: 'sealants',
      steps: [
        { h: 0, text: 'تتصلّب مادة السدّ أثناء الزيارة، فيمكنك عادةً الأكل والشرب كالمعتاد. اتبع أي نصيحة مختلفة يعطيها لك طبيبك.' },
        { h: 24, text: 'نظّف أسنانك كالمعتاد. مرّر لسانك على السنّ المسدود شقوقه، فيجب أن يبدو ناعماً.' },
        { h: 48, text: 'واصل روتينك المعتاد وفحوصاتك الدورية. السدّ الوقائي يفيد، لكنه لا يغني عن تنظيف الأسنان.' },
      ],
      call: ['مادة السدّ تبدو خشنة أو مرتفعة، أو انفصل جزء منها.', 'ألم أو حساسية تستمر أكثر من يومين.'],
    },
    {
      id: 'fluoride',
      steps: [
        { h: 0, text: 'اسألنا كم تنتظر قبل الأكل والشرب. غالباً تكون المدة نحو 30 دقيقة.' },
        { h: 1, text: 'الطعام اللين والمشروبات الباردة مناسبة لبقية اليوم. تجنّب المشروبات الساخنة والأطعمة القاسية أو المقرمشة أو اللزجة.' },
        { h: 12, text: 'انتظر حتى صباح الغد قبل تنظيف أسنانك، إلا إذا قلنا لك غير ذلك. بعدها نظّفها كالمعتاد.' },
      ],
      call: ['طفح جلدي أو حكّة أو تورّم في الشفاه أو الوجه.', 'اضطراب في المعدة لا يزول.'],
    },
  ] as Guide[],
};

export const strings = { en, ar };

// What can be booked here, when, for how many people and for how much.
export interface Item {
  id: string;
  name: { en: string; ar: string };
  about: { en: string; ar: string };
  minutes: number;
  /** people per session */
  places: number;
  /** price for one person, in fils (1000 fils = 1 JOD) */
  fils: number;
  /** 0 is Sunday */
  weekdays: number[];
  /** start times in Amman, HH:MM */
  times: string[];
}
export interface Site {
  /** first letters of every booking code */
  code: string;
  /** where the demo keeps its data in the browser */
  store: string;
  name: { en: string; ar: string };
  desk: { en: string; ar: string };
  items: Item[];
}
export const site: Site = {
  code: 'DS',
  store: 'dar-smile:api:',
  name: { en: 'Dar Smile Dental Clinic', ar: 'عيادة دار سمايل لطب الأسنان' },
  desk: { en: 'Front desk', ar: 'الاستقبال' },
  items: [
    {
      id: 'ask',
      name: { en: 'Ask a dentist', ar: 'اسأل طبيب الأسنان' },
      about: { en: 'Fifteen quiet minutes for the question you keep putting off.', ar: 'ربع ساعة هادئة للسؤال المؤجّل منذ فترة.' },
      minutes: 15,
      places: 2,
      fils: 0,
      weekdays: [0, 1, 3, 4],
      times: ['13:00', '13:30', '17:00'],
    },
    {
      id: 'brushing-club',
      name: { en: 'Brushing club', ar: 'نادي تنظيف الأسنان' },
      about: { en: 'Children aged 4 to 9 learn to brush with a model and a timer.', ar: 'للأطفال من 4 إلى 9 سنوات: تعلّم التنظيف بالمجسّم والمؤقّت.' },
      minutes: 40,
      places: 8,
      fils: 5000,
      weekdays: [2, 6],
      times: ['11:00', '16:00'],
    },
    {
      id: 'calm-visit',
      name: { en: 'Calm first look', ar: 'زيارة هادئة أولى' },
      about: { en: 'See the room, hear the sounds and meet the team before any treatment.', ar: 'رؤية الغرفة وسماع الأصوات ولقاء الفريق قبل أي علاج.' },
      minutes: 30,
      places: 3,
      fils: 0,
      weekdays: [0, 3],
      times: ['12:00', '18:00'],
    },
  ],
};

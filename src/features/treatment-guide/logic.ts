// Turns a few plain answers into a suggested treatment and dentist.

export type Who = 'adult' | 'child';
export type Concern = 'routine' | 'pain' | 'colour' | 'shape' | 'straight';
export type Extent = 'small' | 'large';

export interface Answers {
  who: Who;
  concern: Concern;
  extent: Extent;
}

export interface Suggestion {
  treatment: string;
  alternative: string | null;
  doctor: 'khoury' | 'saleh' | 'odeh';
  /** Pain should be seen quickly, so the page shows the phone number as well. */
  urgent: boolean;
}

const ADULT: Record<Concern, Record<Extent, [string, string | null]>> = {
  routine: { small: ['cleaning', 'checkup'], large: ['checkup', 'cleaning'] },
  pain: { small: ['checkup', 'fillings'], large: ['checkup', null] },
  colour: { small: ['cleaning', 'whitening'], large: ['whitening', 'veneers'] },
  shape: { small: ['bonding', 'veneers'], large: ['veneers', 'bonding'] },
  straight: { small: ['aligners', 'retainers'], large: ['braces', 'aligners'] },
};

const CHILD: Record<Concern, [string, string | null]> = {
  routine: ['kids-visit', 'sealants'],
  pain: ['kids-visit', null],
  colour: ['kids-visit', 'fluoride'],
  shape: ['kids-visit', null],
  straight: ['checkup', 'braces'],
};

export function suggest({ who, concern, extent }: Answers): Suggestion {
  const [treatment, alternative] = who === 'child' ? CHILD[concern] : ADULT[concern][extent];
  const doctor = concern === 'straight' ? 'saleh' : who === 'child' ? 'odeh' : 'khoury';
  return { treatment, alternative, doctor, urgent: concern === 'pain' };
}

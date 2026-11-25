import type { LmsCurriculum, LmsText } from '../../src/modules/lms-live/types/lmsLive.types';

const t = (en: string, mr?: string): LmsText => ({ text: en, languages: mr ? { en, mr } : { en } });

/* A synthetic curriculum: a module with every part, a track module with few, and one with nothing at all. */
export const CURRICULUM: LmsCurriculum = {
  courseCode: 'SYN-COURSE',
  entityCode: 'SBX-02',
  title: t('Synthetic Course', 'कृत्रिम अभ्यासक्रम'),
  languages: ['en', 'mr'],
  versionNo: 4,
  publishedAt: '2026-11-20T00:00:00Z',
  modules: [
    {
      moduleNo: 1,
      trackCode: null,
      title: t('Foundation'),
      mandatory: true,
      hours: { core: 60, trainingMin: 10, trainingMax: 20 },
      units: [
        {
          code: 'U-1',
          title: t('First unit'),
          lessons: [
            { title: t('Welcome'), type: 'VIDEO', required: true },
            { title: t('More reading'), type: 'DOCUMENT', required: false },
          ],
        },
      ],
      training: [{ code: 'OJT-1', title: t('Shop visit'), kind: 'ON_THE_JOB', hoursMin: 5, hoursMax: 5 }],
      assessments: [{ title: t('Unit test'), type: 'FORMAL' }],
      gates: [{ no: 1, title: t('Ready to begin') }],
    },
    {
      moduleNo: 7,
      trackCode: 'T-NEW',
      title: t('Track work'),
      mandatory: false,
      hours: { core: null, trainingMin: null, trainingMax: null },
      units: [],
      training: [],
      assessments: [{ title: null, type: null }],
      gates: [],
    },
    {
      moduleNo: null,
      trackCode: null,
      title: null,
      mandatory: null,
      hours: { core: null, trainingMin: null, trainingMax: null },
      units: [],
      training: [],
      assessments: [],
      gates: [],
    },
  ],
};

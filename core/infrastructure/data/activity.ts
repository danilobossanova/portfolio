import type { ActivitySnapshot } from '@core/domain/entities/Activity'

/**
 * Seed data for the Activity section.
 *
 * MOCK — stands in for WakaTime, GitHub and Spotify until the CMS exposes
 * them. Swapping in the real providers means implementing `ActivityRepository`
 * against the CMS and registering it in `buildContainer`; nothing in the
 * application or presentation layers has to change.
 *
 * Heatmap dates are frozen literals rather than values derived from
 * `new Date()`: a computed window would drift between the SSG build and the
 * visit, producing a hydration mismatch (the same trap the footer copyright
 * year already guards against).
 */
type LocalizedActivity = Record<string, ActivitySnapshot>

const CONTRIBUTIONS = [
  { date: '11/10', commits: 2, level: 1 },
  { date: '13/10', commits: 7, level: 2 },
  { date: '15/10', commits: 4, level: 1 },
  { date: '17/10', commits: 0, level: 0 },
  { date: '19/10', commits: 6, level: 2 },
  { date: '21/10', commits: 7, level: 2 },
  { date: '23/10', commits: 2, level: 1 },
  { date: '25/10', commits: 9, level: 2 },
  { date: '27/10', commits: 4, level: 1 },
  { date: '29/10', commits: 0, level: 0 },
  { date: '31/10', commits: 8, level: 2 },
  { date: '02/11', commits: 9, level: 2 },
  { date: '04/11', commits: 6, level: 2 },
  { date: '06/11', commits: 3, level: 1 },
  { date: '08/11', commits: 8, level: 2 },
  { date: '10/11', commits: 9, level: 2 },
  { date: '12/11', commits: 3, level: 1 },
  { date: '14/11', commits: 0, level: 0 },
  { date: '16/11', commits: 8, level: 2 },
  { date: '18/11', commits: 9, level: 2 },
  { date: '20/11', commits: 4, level: 1 },
  { date: '22/11', commits: 7, level: 2 },
  { date: '24/11', commits: 3, level: 1 },
  { date: '26/11', commits: 9, level: 2 },
  { date: '28/11', commits: 0, level: 0 },
  { date: '30/11', commits: 7, level: 2 },
  { date: '02/12', commits: 4, level: 1 },
  { date: '04/12', commits: 9, level: 2 },
  { date: '06/12', commits: 6, level: 2 },
  { date: '08/12', commits: 4, level: 1 },
  { date: '10/12', commits: 8, level: 2 },
  { date: '12/12', commits: 0, level: 0 },
  { date: '14/12', commits: 6, level: 2 },
  { date: '16/12', commits: 2, level: 1 },
  { date: '18/12', commits: 8, level: 2 },
  { date: '20/12', commits: 9, level: 2 },
] as const

const REPOSITORIES = [
  {
    name: 'outbox-spring-starter',
    language: 'Java',
    stars: 42,
    url: 'https://github.com/danilobossanova',
  },
  {
    name: 'settlement-engine-demo',
    language: 'Java',
    stars: 28,
    url: 'https://github.com/danilobossanova',
  },
] as const

const CODING_LANGUAGES = [
  { name: 'Java', duration: '20h 54m', percent: 54 },
  { name: 'TypeScript', duration: '8h 07m', percent: 21 },
  { name: 'SQL', duration: '5h 25m', percent: 14 },
  { name: 'Docker & YAML', duration: '4h 16m', percent: 11 },
] as const

export const activityData: LocalizedActivity = {
  'pt-BR': {
    coding: {
      total: '38h 42m',
      languages: [...CODING_LANGUAGES],
    },
    code: {
      commitsPerYear: 1248,
      contributions: [...CONTRIBUTIONS],
      repositories: [
        {
          ...REPOSITORIES[0],
          description: 'Implementação resiliente de Outbox Pattern para Spring Boot 3.',
        },
        {
          ...REPOSITORIES[1],
          description: 'Arquitetura orientada a eventos com Quarkus, Kafka e PostgreSQL.',
        },
      ],
    },
    tracks: [
      {
        id: 'wave',
        title: 'Wave',
        artist: 'Antônio Carlos Jobim',
        duration: '2:56',
        mood: 'Trilha de foco durante o desenvolvimento',
      },
      {
        id: 'agua-de-beber',
        title: 'Água de Beber',
        artist: 'Stan Getz & João Gilberto',
        duration: '2:20',
        mood: 'Sessão de arquitetura e code review',
      },
      {
        id: 'blue-in-green',
        title: 'Blue in Green',
        artist: 'Miles Davis',
        duration: '5:27',
        mood: 'Debugging profundo e testes de integração',
      },
    ],
  },
  en: {
    coding: {
      total: '38h 42m',
      languages: [...CODING_LANGUAGES],
    },
    code: {
      commitsPerYear: 1248,
      contributions: [...CONTRIBUTIONS],
      repositories: [
        {
          ...REPOSITORIES[0],
          description: 'Resilient Outbox Pattern implementation for Spring Boot 3.',
        },
        {
          ...REPOSITORIES[1],
          description: 'Event-driven architecture with Quarkus, Kafka, and PostgreSQL.',
        },
      ],
    },
    tracks: [
      {
        id: 'wave',
        title: 'Wave',
        artist: 'Antônio Carlos Jobim',
        duration: '2:56',
        mood: 'Focus soundtrack while coding',
      },
      {
        id: 'agua-de-beber',
        title: 'Água de Beber',
        artist: 'Stan Getz & João Gilberto',
        duration: '2:20',
        mood: 'Architecture and code review session',
      },
      {
        id: 'blue-in-green',
        title: 'Blue in Green',
        artist: 'Miles Davis',
        duration: '5:27',
        mood: 'Deep debugging and integration tests',
      },
    ],
  },
}

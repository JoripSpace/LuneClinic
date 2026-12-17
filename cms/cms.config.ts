export const cmsConfig = {
  id: 'lune-beauty-clinic',
  name: 'JORIP · JoripCMS',
  adminTitle: 'JORIP · JoripCMS',
  adminDescription: '홈페이지 운영 및 콘텐츠 관리',
  adminBaseUrl: 'https://lune-beauty-clinic.joripspace.run/admin',
  emailDomain: 'lune-beauty-clinic.joripspace.run',
  lmsVideoProviders: ['youtube', 'vimeo', 'cloudflare-stream'],
  modules: [
    'dashboard',
    'users',
    'inquiries',
    'cases',
    'faqs',
    'posts',
    'forms',
    'shop',
    'lms',
    'media',
    'audit',
    'operations',
    'modules',
    'settings',
  ],
} as const;

export type CmsModuleId = (typeof cmsConfig.modules)[number];


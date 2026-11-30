/*
 * UI access rules, expressed in the backend's permission codes (backend/src/constants/permission.constants.ts).
 * Every menu has `<menu>.view|create|update|delete|approve`; the signed-in user's effective codes and
 * hidden menus come from GET /api/v1/auth/me.
 *
 * This only hides screens and buttons. The backend enforces the same permissions on every API call,
 * so a hidden button is never the only protection.
 */

export const MENU_ACTIONS = ['view', 'create', 'update', 'delete', 'approve'] as const;
export type MenuAction = (typeof MENU_ACTIONS)[number];
export const MENU_ACTION_LABEL: Record<MenuAction, string> = {
  view: 'View',
  create: 'Add',
  update: 'Update',
  delete: 'Delete',
  approve: 'Approve',
};

/* Sidebar key → the screen opens if the user holds ANY of these codes. Keys without an entry are open to every signed-in user. */
const MENU_KEYS = [
  'dashboard',
  'exec',
  'today',
  'candidates',
  'lifecycle',
  'atrisk',
  'imports',
  'registrations',
  'ipp-approvals',
  'ipp-officers',
  'districts',
  'map',
  'centres',
  'onboarding',
  'batches',
  'trainers',
  'tot',
  'live',
  'offline',
  'online',
  'attendance',
  'progress',
  'assessments',
  'certification',
  'marketing',
  'mobilization',
  'comms',
  'reports',
  'finance',
  'pmo',
  'qa',
  'tasks',
  'documents',
  'lms',
  'app',
  'cms-contact',
  'cms-footer',
  'cms-pagebanners',
  'cms-modules',
  'cms-faqs',
  'cms-eligibility',
  'cms-apply',
  'cms-topbar',
  'cms-brandbar',
  'cms-navmenu',
  'cms-announcements',
  'cms-hero',
  'cms-quickactions',
  'cms-livedashboard',
  'cms-highlight',
  'cms-board',
  'cms-ecosystem',
  'cms-schemes',
  'cms-impact',
  'cms-about',
  'cms-advisory',
  'cms-programme',
  'cms-states',
  'cms-districts',
  'cms-talukas',
  'cms-departments',
  'cms-colleges',
  'cms-centres',
  'cms-documents',
  'cms-batches',
  'cms-batch-assignments',
  'cms-centre-types',
  'cms-training-centres',
  'cms-centre-locations',
  'cms-centre-infrastructure',
  'lms-entities',
  'lms-branding',
  'lms-calendars',
  'lms-learning-config',
  'lms-form-fields',
  'lms-reference',
  'lms-courses',
  'lms-course-modules',
  'lms-track-variants',
  'admin',
  'audit',
  'settings',
];
/*
 * Sidebar entries that gather other menus on one page: Home Page Management, whose tabs are the twelve home page
 * menus (constants/navigation.ts: HOME_PAGE_TABS), and the IPP Approvals Dashboard, the counts of the Applications
 * lists. Such an entry has no permission codes or Menu Visibility row of its own; it opens when any of its menus
 * opens (canOpen below, the IPP officers' workspace included), and each tab and each menu's own pages still check
 * their own menu.
 */
export const MENU_GROUPS: Readonly<Record<string, readonly string[]>> = {
  'cms-home-page': [
    'cms-topbar',
    'cms-brandbar',
    'cms-navmenu',
    'cms-announcements',
    'cms-hero',
    'cms-quickactions',
    'cms-livedashboard',
    'cms-highlight',
    'cms-board',
    'cms-impact',
    'cms-ecosystem',
    'cms-schemes',
    'cms-about',
  ],
  'ipp-dashboard': ['ipp-approvals'],
};

export const SCREEN_ACCESS: Record<string, string[]> = {
  ...Object.fromEntries(MENU_KEYS.map((k) => [k, [`${k}.view`]])),
  ...Object.fromEntries(Object.entries(MENU_GROUPS).map(([k, menus]) => [k, menus.map((m) => `${m}.view`)])),
  users: ['users.view', 'roles.view', 'permissions.view'],
  /* Reference-data masters (Region, Caste, Document type, Education, Blood group): opens with any one view code. */
  masters: ['regions.view', 'castes.view', 'document-types.view', 'education.view', 'blood-groups.view'],
  regions: ['regions.view'],
  castes: ['castes.view'],
  'document-types': ['document-types.view'],
  education: ['education.view'],
  'blood-groups': ['blood-groups.view'],
  /* M3 Attendance reports (sarthi-api ATTENDANCE_REPORT_PERMISSIONS): Attendance, Reports & MIS or LMS Integration. */
  'attendance-reports': ['attendance.view', 'reports.view', 'lms.view'],
  /* Entity-owned LMS tracks and districts (sarthi-api LMS_READ_PERMISSIONS tracks / districts): as Training Centres. */
  'lms-live-tracks': ['centres.view', 'lms.view'],
  'lms-live-districts': ['centres.view', 'lms.view'],
  /* The LMS curriculum (amrut-kalash-api LMS_READ_PERMISSIONS curriculum): as the Course, Module and Track Variant masters. */
  'lms-curriculum': ['lms-courses.view', 'lms-course-modules.view', 'lms-track-variants.view', 'lms.view'],
};

/*
 * Menus the server's switches hide for everyone, on top of Menu Visibility. Dynamic modules on (GET /auth/me
 * features.dynamicModules): the curriculum is changed only in the LMS, so the Course, Module and Track Variant masters
 * are hidden and the read-only LMS curriculum is shown. Off, or a server without the switch: the other way round.
 */
const CURRICULUM_MASTERS = ['lms-courses', 'lms-course-modules', 'lms-track-variants'];
export const isCurriculumMaster = (navKey: string): boolean => CURRICULUM_MASTERS.includes(navKey);
export const featureHiddenMenus = (dynamicModules: boolean): string[] => (dynamicModules ? CURRICULUM_MASTERS : ['lms-curriculum']);

/* Every menu hidden for the signed-in user: by Menu Visibility, and by the server's switches. */
export const hiddenMenusOf = (user: { hiddenMenus?: string[]; features?: { dynamicModules?: boolean } } | null): Set<string> =>
  new Set([...(user?.hiddenMenus ?? []), ...featureHiddenMenus(user?.features?.dynamicModules === true)]);

/* Named actions → the action is available if the user holds ANY of these codes. */
export const ACTION_ACCESS = {
  /* programme modules (mock data for now) */
  createTask: ['tasks.create'],
  updateTask: ['tasks.update'],
  createBatch: ['batches.create'],
  markAttendance: ['attendance.create', 'attendance.update'],
  closeSession: ['batches.update'],
  createCandidate: ['candidates.create'],
  updateCandidate: ['candidates.update'],
  messageCandidate: ['comms.create'],
  manageCentre: ['centres.create', 'centres.update', 'onboarding.approve'],
  manageTrainers: ['trainers.create', 'trainers.update'],
  inspect: ['qa.create', 'qa.update'],
  scheduleAssessment: ['assessments.create'],
  issueCertificates: ['certification.create', 'certification.approve'],
  manageCampaigns: ['marketing.create', 'marketing.update'],
  sendCommunication: ['comms.create'],
  syncLms: ['lms.update'],
  editSettings: ['settings.update'],
  manageDocuments: ['documents.create', 'documents.update'],
  /* student data import (live backend) */
  createImport: ['imports.create'],
  resolveImport: ['imports.update'],
  cancelImport: ['imports.delete'],
  finaliseImport: ['imports.approve'],
  /* identity & access (live backend) */
  viewUsers: ['users.view'],
  createUser: ['users.create'],
  updateUser: ['users.update'],
  deleteUser: ['users.delete'],
  assignRoles: ['users.assign-roles'],
  viewRoles: ['roles.view'],
  createRole: ['roles.create'],
  updateRole: ['roles.update'],
  deleteRole: ['roles.delete'],
  assignPermissions: ['permissions.assign'],
  viewPermissions: ['permissions.view'],
  updatePermission: ['permissions.update'],
  /* CMS content and geography masters (live backend). Seeded to Super Admin only; other roles need an explicit grant. */
  viewContactPage: ['cms-contact.view'],
  updateContactPage: ['cms-contact.update'],
  viewFooter: ['cms-footer.view'],
  updateFooter: ['cms-footer.update'],
  viewPageBanners: ['cms-pagebanners.view'],
  updatePageBanners: ['cms-pagebanners.update'],
  viewModulesPage: ['cms-modules.view'],
  updateModulesPage: ['cms-modules.update'],
  viewFaqs: ['cms-faqs.view'],
  createFaq: ['cms-faqs.create'],
  updateFaq: ['cms-faqs.update'],
  deleteFaq: ['cms-faqs.delete'],
  viewEligibility: ['cms-eligibility.view'],
  createEligibility: ['cms-eligibility.create'],
  updateEligibility: ['cms-eligibility.update'],
  deleteEligibility: ['cms-eligibility.delete'],
  viewApplyPage: ['cms-apply.view'],
  createApplyItem: ['cms-apply.create'],
  updateApplyPage: ['cms-apply.update'],
  deleteApplyItem: ['cms-apply.delete'],
  viewTopBar: ['cms-topbar.view'],
  createTopBarLink: ['cms-topbar.create'],
  updateTopBar: ['cms-topbar.update'],
  deleteTopBarLink: ['cms-topbar.delete'],
  viewBrandBar: ['cms-brandbar.view'],
  updateBrandBar: ['cms-brandbar.update'],
  viewNavMenu: ['cms-navmenu.view'],
  updateNavMenu: ['cms-navmenu.update'],
  viewAnnouncements: ['cms-announcements.view'],
  createAnnouncement: ['cms-announcements.create'],
  updateAnnouncement: ['cms-announcements.update'],
  deleteAnnouncement: ['cms-announcements.delete'],
  viewHero: ['cms-hero.view'],
  updateHero: ['cms-hero.update'],
  viewQuickActions: ['cms-quickactions.view'],
  createQuickAction: ['cms-quickactions.create'],
  updateQuickAction: ['cms-quickactions.update'],
  deleteQuickAction: ['cms-quickactions.delete'],
  viewLiveDashboard: ['cms-livedashboard.view'],
  createLiveDashboardItem: ['cms-livedashboard.create'],
  updateLiveDashboard: ['cms-livedashboard.update'],
  deleteLiveDashboardItem: ['cms-livedashboard.delete'],
  viewHighlight: ['cms-highlight.view'],
  updateHighlight: ['cms-highlight.update'],
  viewBoardMembers: ['cms-board.view'],
  createBoardMember: ['cms-board.create'],
  updateBoardMember: ['cms-board.update'],
  deleteBoardMember: ['cms-board.delete'],
  viewEcosystem: ['cms-ecosystem.view'],
  createEcosystemProgramme: ['cms-ecosystem.create'],
  updateEcosystemProgramme: ['cms-ecosystem.update'],
  deleteEcosystemProgramme: ['cms-ecosystem.delete'],
  viewSchemes: ['cms-schemes.view'],
  createScheme: ['cms-schemes.create'],
  updateScheme: ['cms-schemes.update'],
  deleteScheme: ['cms-schemes.delete'],
  viewImpact: ['cms-impact.view'],
  createImpactStat: ['cms-impact.create'],
  updateImpactStat: ['cms-impact.update'],
  deleteImpactStat: ['cms-impact.delete'],
  viewAbout: ['cms-about.view'],
  createAboutItem: ['cms-about.create'],
  updateAbout: ['cms-about.update'],
  deleteAboutItem: ['cms-about.delete'],
  viewAdvisoryCommittee: ['cms-advisory.view'],
  createAdvisoryMember: ['cms-advisory.create'],
  updateAdvisoryMember: ['cms-advisory.update'],
  deleteAdvisoryMember: ['cms-advisory.delete'],
  viewProgrammePage: ['cms-programme.view'],
  updateProgrammePage: ['cms-programme.update'],
  viewStates: ['cms-states.view'],
  createState: ['cms-states.create'],
  updateState: ['cms-states.update'],
  deleteState: ['cms-states.delete'],
  viewDistricts: ['cms-districts.view'],
  createDistrict: ['cms-districts.create'],
  updateDistrict: ['cms-districts.update'],
  deleteDistrict: ['cms-districts.delete'],
  viewTalukas: ['cms-talukas.view'],
  createTaluka: ['cms-talukas.create'],
  updateTaluka: ['cms-talukas.update'],
  deleteTaluka: ['cms-talukas.delete'],
  viewDepartments: ['cms-departments.view'],
  createDepartment: ['cms-departments.create'],
  updateDepartment: ['cms-departments.update'],
  deleteDepartment: ['cms-departments.delete'],
  viewColleges: ['cms-colleges.view'],
  createCollege: ['cms-colleges.create'],
  updateCollege: ['cms-colleges.update'],
  deleteCollege: ['cms-colleges.delete'],
  viewCentres: ['cms-centres.view'],
  createCentre: ['cms-centres.create'],
  updateCentre: ['cms-centres.update'],
  deleteCentre: ['cms-centres.delete'],
  viewCmsDocuments: ['cms-documents.view'],
  createCmsDocument: ['cms-documents.create'],
  updateCmsDocument: ['cms-documents.update'],
  deleteCmsDocument: ['cms-documents.delete'],
  verifyCmsDocument: ['cms-documents.approve'],
  viewCmsBatches: ['cms-batches.view'],
  createCmsBatch: ['cms-batches.create'],
  updateCmsBatch: ['cms-batches.update'],
  deleteCmsBatch: ['cms-batches.delete'],
  viewBatchAssignments: ['cms-batch-assignments.view'],
  createBatchAssignment: ['cms-batch-assignments.create'],
  updateBatchAssignment: ['cms-batch-assignments.update'],
  deleteBatchAssignment: ['cms-batch-assignments.delete'],
  viewCentreTypes: ['cms-centre-types.view'],
  createCentreType: ['cms-centre-types.create'],
  updateCentreType: ['cms-centre-types.update'],
  deleteCentreType: ['cms-centre-types.delete'],
  viewTrainingCentres: ['cms-training-centres.view'],
  createTrainingCentre: ['cms-training-centres.create'],
  updateTrainingCentre: ['cms-training-centres.update'],
  deleteTrainingCentre: ['cms-training-centres.delete'],
  viewCentreLocations: ['cms-centre-locations.view'],
  createCentreLocation: ['cms-centre-locations.create'],
  updateCentreLocation: ['cms-centre-locations.update'],
  deleteCentreLocation: ['cms-centre-locations.delete'],
  viewCentreInfrastructure: ['cms-centre-infrastructure.view'],
  createCentreInfrastructure: ['cms-centre-infrastructure.create'],
  updateCentreInfrastructure: ['cms-centre-infrastructure.update'],
  deleteCentreInfrastructure: ['cms-centre-infrastructure.delete'],
  viewLmsEntities: ['lms-entities.view'],
  createLmsEntity: ['lms-entities.create'],
  updateLmsEntity: ['lms-entities.update'],
  deleteLmsEntity: ['lms-entities.delete'],
  viewLmsBranding: ['lms-branding.view'],
  /* L-04 splits the update right: branding (display name, logo, colours) and settings (support contacts, languages). */
  updateLmsBranding: ['lms-branding.update'],
  updateLmsBrandingSettings: ['lms-branding.update-settings'],
  /* Opens the Edit page: either part can be changed there. */
  editLmsBranding: ['lms-branding.update', 'lms-branding.update-settings'],
  viewLmsCalendars: ['lms-calendars.view'],
  createLmsCalendar: ['lms-calendars.create'],
  updateLmsCalendar: ['lms-calendars.update'],
  deleteLmsCalendar: ['lms-calendars.delete'],
  viewLmsLearningConfig: ['lms-learning-config.view'],
  updateLmsLearningConfig: ['lms-learning-config.update'],
  viewLmsFormFields: ['lms-form-fields.view'],
  createLmsFormField: ['lms-form-fields.create'],
  updateLmsFormField: ['lms-form-fields.update'],
  deleteLmsFormField: ['lms-form-fields.delete'],
  viewLmsReference: ['lms-reference.view'],
  viewLmsCourses: ['lms-courses.view'],
  createLmsCourse: ['lms-courses.create'],
  updateLmsCourse: ['lms-courses.update'],
  deleteLmsCourse: ['lms-courses.delete'],
  viewLmsCourseModules: ['lms-course-modules.view'],
  createLmsCourseModule: ['lms-course-modules.create'],
  updateLmsCourseModule: ['lms-course-modules.update'],
  deleteLmsCourseModule: ['lms-course-modules.delete'],
  viewLmsTrackVariants: ['lms-track-variants.view'],
  createLmsTrackVariant: ['lms-track-variants.create'],
  updateLmsTrackVariant: ['lms-track-variants.update'],
  deleteLmsTrackVariant: ['lms-track-variants.delete'],
  /* M1 (sarthi-api lms-sync and api-keys routes): the sync follows the student register's codes, API keys the LMS Integration menu. */
  viewLmsSync: ['imports.view', 'candidates.view'],
  pushLmsSync: ['imports.update'],
  viewLmsApiKeys: ['lms.view'],
  createLmsApiKey: ['lms.create'],
  rotateLmsApiKey: ['lms.update'],
  revokeLmsApiKey: ['lms.delete'],
  /*
   * IPP approvals: the stage a role decides at. Whether one application can be decided comes from the API with the
   * application (canDecide): the Super Admin holds every code and decides only while Head Office approval is off.
   */
  decideIppDivision: ['ipp-approvals.division-officer'],
  decideIppCoep: ['ipp-approvals.coep'],
  decideIppHeadOffice: ['ipp-approvals.head-office'],
  updateIppOfficers: ['ipp-officers.update'],
  /* M3 Attendance reports: CSV export of the table on screen. */
  exportAttendanceReports: ['reports.export'],
} satisfies Record<string, string[]>;

export type Action = keyof typeof ACTION_ACCESS;

/*
 * Website Admin accounts (backend role WEBSITE_ADMIN, GET /auth/me → portal 'website') work in the CMS sidebar group
 * only: the website's content pages and the geography masters. The backend confines the role to these menus.
 */
export const WEBSITE_ADMIN_ROLE = 'WEBSITE_ADMIN';
export const WEBSITE_MENUS: readonly string[] = [
  'cms-topbar',
  'cms-brandbar',
  'cms-navmenu',
  'cms-announcements',
  'cms-hero',
  'cms-quickactions',
  'cms-livedashboard',
  'cms-highlight',
  'cms-board',
  'cms-impact',
  'cms-ecosystem',
  'cms-schemes',
  'cms-about',
  'cms-advisory',
  'cms-programme',
  'cms-modules',
  'cms-eligibility',
  'cms-apply',
  'cms-faqs',
  'cms-contact',
  'cms-footer',
  'cms-pagebanners',
  'cms-states',
  'cms-districts',
  'cms-talukas',
];

/*
 * IPP officer accounts (backend roles DIVISIONAL_OFFICER, COEP, HEAD_OFFICER; GET /auth/me → portal 'ipp') work in
 * IPP Approvals only (its Dashboard, which opens with Applications, and Applications): not the programme Dashboard,
 * no Outcomes, no links to the public site. The backend confines
 * those roles to the same menu (sarthi-api RbacService rule 8).
 */
export const IPP_OFFICER_MENUS: readonly string[] = ['ipp-approvals'];
export type Portal = 'admin' | 'website' | 'ipp';

/* The menus a workspace is limited to; null = the full panel. */
const PORTAL_MENUS: Readonly<Record<Portal, readonly string[] | null>> = {
  admin: null,
  website: WEBSITE_MENUS,
  ipp: IPP_OFFICER_MENUS,
};

export function hasAny(permissions: Set<string>, required: readonly string[] | undefined): boolean {
  if (!required) return true;
  return required.some((p) => permissions.has(p));
}

/*
 * A menu opens when the user holds its view permission and no Menu Visibility setting hides it. In the website
 * portal nothing outside the CMS menu opens, and in the IPP portal nothing outside IPP Approvals' Applications: not
 * even the screens and links open to every signed-in user (Certificate Verification, the public site). An entry that
 * gathers several menus (MENU_GROUPS) opens when any one of them would, by the same rules.
 */
export const canOpen = (permissions: Set<string>, navKey: string, hidden?: Set<string>, portal: Portal = 'admin'): boolean => {
  const menus = MENU_GROUPS[navKey];
  if (menus) return !hidden?.has(navKey) && menus.some((menu) => canOpen(permissions, menu, hidden, portal));
  const confined = PORTAL_MENUS[portal] ?? null;
  return (!confined || confined.includes(navKey)) && !hidden?.has(navKey) && hasAny(permissions, SCREEN_ACCESS[navKey]);
};
export const canDo = (permissions: Set<string>, action: Action): boolean => hasAny(permissions, ACTION_ACCESS[action]);

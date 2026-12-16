export interface ThreatItem {
  id: string;
  title: string;
  description: string;
  badge: string;
}

export interface FlowStep {
  step: number;
  title: string;
  subtitle: string;
  detail: string;
}

export interface PaperSummary {
  id: string;
  shortVenue: string;
  year: string;
  headlineMetric: string;
  secondaryMetric?: string;
  method: string;
  dataset: string;
  evaluation: string;
  highlight: string;
}

export interface CitationItem {
  id: number;
  authors: string;
  year: string;
  title: string;
  venue: string;
  details: string;
  doi?: string;
}

export interface BenefitItem {
  id: string;
  title: string;
  description: string;
}

export interface TimelinePhase {
  months: string;
  title: string;
  detail: string;
}

export const PROJECT_INFO = {
  title: 'Internet Threats Protection System for Child Users of Smartphones',
  shortTitle: 'Child-Safe Phone',
  tagline: 'Can a phone tell who is holding it?',
  subtitle:
    'Yes — from how they type and hold it. When the phone detects a child user (< 18) through touch timing and motion sensors, it switches automatically to a child-safe profile with content filtering — no separate child account or login required.',
  event: 'Seva First Innovation Challenge (SFIC) · Howrah District Conclave',
  date: '17 Dec 2026',
  applicationId: 'SFIC-WB-5896',
  category: 'Women & Child Development',
  presenter: 'Arkadyuti Mandal, B.Sc. (Sem 5)',
  guide: 'Dr. Soumen Roy',
  department: 'Department of Computer Science',
  college: 'Bagnan College, Howrah',
};

export const THREATS: ThreatItem[] = [
  {
    id: 'adult-content',
    badge: '18+',
    title: 'Age-Inappropriate Content',
    description:
      'When children share parents’ phones, AI recommendation engines and ad networks surface adult products, videos, and pages based on the parent’s browsing history.',
  },
  {
    id: 'scams',
    badge: 'Risk',
    title: 'Online Fraud & Scams',
    description:
      'Deceptive links, fake rewards, and harmful advertisements can trick young users into risky clicks or unintended actions on a parent’s logged-in device.',
  },
  {
    id: 'cyberbullying',
    badge: 'Alert',
    title: 'Cyberbullying',
    description:
      'Unfiltered social platforms and messaging apps expose minors to harassment, abusive comments, and distressing peer interactions.',
  },
  {
    id: 'strangers',
    badge: 'Guard',
    title: 'Unsafe Online Strangers',
    description:
      'Open chat rooms and social feeds can put curious children in contact with unknown strangers without age-appropriate safeguards active.',
  },
];

export const FLOW_STEPS: FlowStep[] = [
  {
    step: 1,
    title: 'User touches phone',
    subtitle: 'Natural typing & holding',
    detail:
      'A child or adult picks up a shared smartphone and types normally. Only how they type and hold the phone is observed — never what they type.',
  },
  {
    step: 2,
    title: 'Sensors & touch timing read',
    subtitle: 'Keystroke + motion capture',
    detail:
      'Event-based smartphone APIs record press/release timings (hold, flight, press-to-press, release-to-release) alongside gyroscope, acceleration, and rotation readings.',
  },
  {
    step: 3,
    title: 'Model estimates age group',
    subtitle: 'Fixed windows · On-device ML',
    detail:
      'Signals are grouped into fixed-length windows, statistical features are extracted, and a lightweight model (such as XGBoost) estimates under-18 vs 18+ directly on the phone.',
  },
  {
    step: 4,
    title: 'Child detected (< 18)',
    subtitle: 'Automatic recognition',
    detail:
      'Children typically exhibit larger keystroke timing values and distinct device-holding motion patterns. No manual PIN, separate profile switch, or cloud upload is required.',
  },
  {
    step: 5,
    title: 'Child-safe profile switches on',
    subtitle: 'Content filter & safety protocols',
    detail:
      'Predefined content filtering and online safety protocols activate automatically to block age-inappropriate content, harmful ads, scams, cyberbullying, and stranger risks.',
  },
];

export const PUBLISHED_RESULTS: PaperSummary[] = [
  {
    id: 'ijb-2022',
    shortVenue: 'Int. J. Biometrics',
    year: '2022',
    headlineMetric: '91.49%',
    secondaryMetric: '72.17%',
    method: 'XGBoost (87 features vs 31 timing-only)',
    dataset: '92 users aged 7–67 · Moto G Plus (4th Gen)',
    evaluation: 'Leave-one-user-out (LOUOCV) · 100 balanced bootstrap runs/user',
    highlight:
      'Adding gyroscope, acceleration & rotation sensors raised age-group accuracy from 72.17% ± 0.57 to 91.49% ± 1.63 (AUC 60.56% → 90.27%, specificity 31.08% → 85.59%).',
  },
  {
    id: 'imecs-2018',
    shortVenue: 'IMECS (Hong Kong)',
    year: '2018',
    headlineMetric: '91.2%',
    secondaryMetric: '82.02%',
    method: 'SVM with RBF kernel',
    dataset: '100 desktop users (51 children, 49 adults) · 51 touchscreen users',
    evaluation: '10-fold cross-validation',
    highlight:
      'Achieved 91.2% child-vs-adult accuracy (ROC 0.96) on desktop keyboard Dataset A and 82.02% (ROC 0.81) on Nokia Lumia 920 touchscreen Dataset D.',
  },
  {
    id: 'isse-2018',
    shortVenue: 'ISSE (Springer)',
    year: '2018',
    headlineMetric: '80.21%',
    method: 'Naïve Bayes + rpart score fusion',
    dataset: '92 smartphone users (15 children, 77 adults)',
    evaluation: 'Leave-one-user-out (LOUOCV) · 95% CI',
    highlight:
      'Using touchscreen keystroke timing features alone (without motion sensors), achieved 80.21% ± 0.40 age-group accuracy (sensitivity 85.13%, AUC 70.03%).',
  },
];

export const TIMELINE_PHASES: TimelinePhase[] = [
  { months: 'M1–2', title: 'Ethics & Setup', detail: 'Ethical approval, participant consent framework & recruitment' },
  { months: 'M3–4', title: 'Data Collection', detail: 'Android sensor/keystroke module across ages & phone models' },
  { months: 'M5–6', title: 'Features & Model', detail: 'Preprocessing, window statistics & lightweight ML training' },
  { months: 'M7–8', title: 'Android App', detail: 'On-device model integration & automatic child-safe profile' },
  { months: 'M9–10', title: 'Pilot Testing', detail: 'Field pilot in selected schools & households' },
  { months: 'M11–12', title: 'Evaluate & Scale', detail: 'Accuracy, usability & privacy audit for wider deployment' },
];

export const BENEFITS: BenefitItem[] = [
  {
    id: 'parents',
    title: 'Parents',
    description:
      'Reduces reliance on manual parental-control toggles or separate logins — protection engages automatically whenever a child uses the phone.',
  },
  {
    id: 'children',
    title: 'Children',
    description:
      'Provides a quieter, age-appropriate digital boundary against adult content, harmful ads, online scams, cyberbullying, and unsafe strangers.',
  },
  {
    id: 'families',
    title: 'Families Sharing One Phone',
    description:
      'Built specifically for households where children borrow a parent’s smartphone, preventing adult browsing history from driving child-facing recommendations.',
  },
  {
    id: 'schools',
    title: 'Schools & Teachers',
    description:
      'Supports safer smartphone and tablet use in educational environments, with a lightweight on-device design suited for pilot deployment in schools.',
  },
  {
    id: 'orgs',
    title: 'Child-Protection Organisations',
    description:
      'Offers an additional privacy-conscious layer — processing timing and sensor signals locally on-device without reading typed messages.',
  },
];

export const CITATIONS: CitationItem[] = [
  {
    id: 1,
    authors: 'Roy, S., Roy, U., & Sinha, D. D.',
    year: '2018',
    title:
      'Protection of Kids from Internet Threats: A Machine Learning Approach for Classification of Age-group Based on Typing Pattern',
    venue: 'Proceedings of the International MultiConference of Engineers and Computer Scientists 2018 (IMECS 2018)',
    details: 'Vol. I, March 14–16, 2018, Hong Kong · ISBN 978-988-14047-8-7',
  },
  {
    id: 2,
    authors: 'Roy, S., Roy, U., & Sinha, D. D.',
    year: '2018',
    title: 'The probability of predicting personality traits by the way user types on touch screen',
    venue: 'Innovations in Systems and Software Engineering (Springer)',
    details: 'Published online Dec 2018 (Vol. 15, No. 1, pp. 27–34)',
    doi: 'https://doi.org/10.1007/s11334-018-0317-6',
  },
  {
    id: 3,
    authors: 'Roy, S., Sinha, D., & Roy, U.',
    year: '2022',
    title: 'Identifying age group and gender based on activities on touchscreen',
    venue: 'International Journal of Biometrics (Inderscience)',
    details: 'Vol. 14, No. 1, pp. 61–82',
  },
];

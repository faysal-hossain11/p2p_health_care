export interface HealthPackage {
  isActive: boolean;
  order: number;
  departmentName: string;
  packageName: string;
  packagePrice: string | number;
  subtitle: string;
  testCount: number;
  isPopular: boolean;
  packageItems: string[];
  regularPrice?: number;
  offerText?: string;
  contactNumber?: string;
  contactLink?: string;
  location?: string;
  bookLink: string;
  img?: string;
  gender: string;
  description: string;
}

export const HEALTH_PACKAGES: HealthPackage[] = [
  {
    isActive: true,
    order: 1,
    departmentName: 'Executive Health',
    packageName: 'Executive Health Checkup (Platinum)',
    packagePrice: 16500,
    regularPrice: 22840,
    subtitle: 'Male: 40 Years & Above',
    testCount: 21,
    isPopular: true,
    packageItems: [
      'CBC', 'FBS', '2 Hrs ABF', 'HbA1c', 'Creatinine', 'Electrolyte',
      'Lipid Profile', 'ALT (SGPT)', 'HBs Ag', 'Urine R/E', 'TSH', 'Uric Acid',
      'PSA', 'Uroflowmetry', 'ECG', 'Echocardiography', 'USG Whole Abdomen',
      'X-ray Chest PA', 'X-ray Lumbosacral Spine', 'CT Scan of Brain',
      'Doctor Consultation',
    ],
    bookLink: '/packages/1',
    img: 'assets/images/banners/banner.jpg',
    gender: 'Male',
    offerText: 'Free breakfast — veg or non-veg, choose at checkout.',
    contactNumber: '09643 80 80 80',
    contactLink: 'tel:09643808080',
    location: 'Chattogram, Bangladesh',
    description: 'After 40, heart, kidney, diabetes and prostate problems can grow silently; this package screens all major organs at once.',
  },
  {
    isActive: true,
    order: 2,
    departmentName: 'Executive Health',
    packageName: 'Executive Health Checkup (Platinum)',
    packagePrice: 13200,
    subtitle: 'Female: 40 Years & Above',
    testCount: 22,
    isPopular: true,
    packageItems: [],
    bookLink: '/packages/2',
    img: 'assets/images/doctors/doc-2.jpg',
    gender: 'Female',
    description: 'After 40, breast, thyroid, bone density and gynecological screening become essential; this package covers them all together.',
  },
  {
    isActive: true,
    order: 3,
    departmentName: 'Executive Health',
    packageName: 'Executive Health Checkup (Diamond)',
    packagePrice: 9800,
    subtitle: 'Male: 40 Years & Above',
    testCount: 18,
    isPopular: false,
    packageItems: [],
    bookLink: '/packages/3',
    img: 'assets/images/banners/banner.jpg',
    gender: 'Male',
    description: 'After 40, a yearly full checkup reveals the state of the heart, liver, kidneys and prostate.',
  },
  {
    isActive: true,
    order: 4,
    departmentName: 'Executive Health',
    packageName: 'Executive Health Checkup (Diamond)',
    packagePrice: 10500,
    subtitle: 'Female: 40 Years & Above',
    testCount: 19,
    isPopular: false,
    packageItems: [],
    bookLink: '/packages/4',
    img: 'assets/images/doctors/doc-2.jpg',
    gender: 'Female',
    description: 'After 40, women need regular heart, thyroid, breast and gynecological screening.',
  },
  {
    isActive: true,
    order: 5,
    departmentName: 'Executive Health',
    packageName: 'Executive Health Checkup (Premium)',
    packagePrice: 7500,
    subtitle: 'Male: Below 40 Years',
    testCount: 14,
    isPopular: false,
    packageItems: [],
    bookLink: '/packages/5',
    img: 'assets/images/banners/banner.jpg',
    gender: 'Male',
    description: 'Work stress and irregular habits can cause sugar, liver and thyroid problems even at a young age; a yearly screen is a safe habit.',
  },
  {
    isActive: true,
    order: 6,
    departmentName: 'Executive Health',
    packageName: 'Executive Health Checkup (Premium)',
    packagePrice: 7900,
    subtitle: 'Female: Below 40 Years',
    testCount: 15,
    isPopular: false,
    packageItems: [],
    bookLink: '/packages/6',
    img: 'assets/images/doctors/doc-2.jpg',
    gender: 'Female',
    description: 'Anemia, thyroid and hormonal issues are common even at a young age; regular screening catches them early.',
  },
];

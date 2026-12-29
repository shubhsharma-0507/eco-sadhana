import { hashPassword } from './auth';
import { User, Producer } from '@/models';

const DEMO_EMAILS = [
  'recycler@ecosadhana.in',
  'producer@ecosadhana.in',
  'auditor@ecosadhana.in',
];

export function isDemoEmail(email: string): boolean {
  return DEMO_EMAILS.includes(email.toLowerCase());
}

export async function ensureDemoUsers(): Promise<void> {
  const passwordHash = await hashPassword('Demo@1234');

  const demoAccounts = [
    {
      name: 'Rajesh Sharma',
      email: 'recycler@ecosadhana.in',
      role: 'RECYCLER' as const,
      organizationName: 'GreenCycle Polymers Pvt Ltd',
      phone: '+91 98201 11223',
    },
    {
      name: 'Ananya Deshmukh',
      email: 'producer@ecosadhana.in',
      role: 'PRODUCER' as const,
      organizationName: 'Bharat Beverages Ltd',
      phone: '+91 98201 44556',
    },
    {
      name: 'Vikramaditya Nair',
      email: 'auditor@ecosadhana.in',
      role: 'AUDITOR' as const,
      organizationName: 'CPCB / Independent EPR Audit Panel',
      phone: '+91 98111 77889',
    },
  ];

  for (const acc of demoAccounts) {
    let user = await User.findOne({ email: acc.email });
    if (!user) {
      user = await User.create({
        ...acc,
        passwordHash,
        isDemo: true,
      });
    }
    if (acc.role === 'PRODUCER') {
      const existingProducer = await Producer.findOne({ userId: user._id });
      if (!existingProducer) {
        await Producer.create({
          userId: user._id,
          companyName: 'Bharat Beverages Ltd',
          brandName: 'Bharat Aqua & Juices',
          gstin: '27AAACB1234F1Z5',
          eprRegistrationNo: 'CPCB-PIBO-MH-2025-0842',
          category: 'BRAND_OWNER',
          materialCategory: 'Rigid & Flexible Plastic Packaging',
          annualTargetCredits: 120,
          fulfilledCredits: 0,
          retiredCredits: 0,
          complianceYear: 'FY 2025-26',
          isDemo: true,
        });
      }
    }
  }
}

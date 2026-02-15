/**
 * Database seed script
 * Creates example SEO briefs for testing
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create example SEO brief for emergency plumber
  const plumberBrief = await prisma.seoBrief.create({
    data: {
      primaryKeyword: 'emergency plumber boston',
      secondaryKeywords: ['24/7 plumber boston', 'emergency drain cleaning'],
      searchIntent: 'transactional',
      audienceSummary:
        'Homeowners in Boston with urgent plumbing issues (burst pipes, leaks, clogged drains).',
      painPoints: [
        'Plumbers not picking up the phone at night',
        'Hidden fees after the job is done',
        'Slow response times',
        'Water damage anxiety',
      ],
      desiredOutcome:
        'Get someone on-site fast, fixed right the first time, clear upfront pricing.',
      brandName: 'BostonFlow Plumbing',
      uniqueMechanism: '30-minute on-site guarantee within Boston city limits',
      coreBenefits: [
        '24/7 live dispatcher',
        'Upfront flat-rate pricing',
        'Licensed & insured techs',
      ],
      socialProof: [
        '4.9-star rating on 500+ Google reviews',
        'Trusted vendor for 15 local condo associations',
      ],
      geo: 'Boston, MA',
    },
  });

  console.log(`✅ Created brief: ${plumberBrief.primaryKeyword} (${plumberBrief.id})`);

  // Create example SEO brief for personal trainer
  const trainerBrief = await prisma.seoBrief.create({
    data: {
      primaryKeyword: 'personal trainer near me',
      secondaryKeywords: ['online fitness coach', 'weight loss trainer'],
      searchIntent: 'local',
      audienceSummary:
        'Adults 25-45 looking to lose weight, build muscle, or improve fitness with professional guidance.',
      painPoints: [
        'No accountability when working out alone',
        'Not seeing results from generic programs',
        'Intimidated by gyms',
        'Busy schedule makes consistency hard',
      ],
      desiredOutcome:
        'Find a trainer who understands my goals, fits my schedule, and keeps me accountable.',
      brandName: 'FitStart Coaching',
      uniqueMechanism:
        'Hybrid model: in-person + app-based coaching for 24/7 support',
      coreBenefits: [
        'Custom workout plans',
        'Nutrition guidance',
        'Weekly check-ins',
        'Flexible scheduling',
      ],
      socialProof: [
        '50+ client transformations in 2023',
        'Certified through NASM and ACE',
      ],
      geo: 'Austin, TX',
    },
  });

  console.log(`✅ Created brief: ${trainerBrief.primaryKeyword} (${trainerBrief.id})`);

  // Create example SEO brief for SaaS product
  const saasBrief = await prisma.seoBrief.create({
    data: {
      primaryKeyword: 'project management software for agencies',
      secondaryKeywords: [
        'agency project management tool',
        'client collaboration software',
      ],
      searchIntent: 'commercial',
      audienceSummary:
        'Creative agency owners and project managers looking for better client collaboration and project tracking.',
      painPoints: [
        'Clients asking "where are we at?" constantly',
        'Team using 5 different tools',
        'No visibility into project profitability',
        'Manual status updates eating up time',
      ],
      desiredOutcome:
        'One platform where clients can see progress, team can collaborate, and we can track budgets.',
      brandName: 'AgencyOS',
      uniqueMechanism:
        'Client portal + internal workspace in one - clients see what they need, you see everything',
      coreBenefits: [
        'Branded client portals',
        'Time tracking & budget monitoring',
        'Automated status updates',
        'Unlimited projects',
      ],
      socialProof: [
        'Used by 2,000+ creative agencies',
        '4.8/5 on G2 with 500+ reviews',
      ],
      geo: 'United States',
    },
  });

  console.log(`✅ Created brief: ${saasBrief.primaryKeyword} (${saasBrief.id})`);

  console.log('\n🎉 Seeding complete!');
  console.log('\nExample brief IDs:');
  console.log(`- Plumber: ${plumberBrief.id}`);
  console.log(`- Trainer: ${trainerBrief.id}`);
  console.log(`- SaaS: ${saasBrief.id}`);
  console.log('\nTest at: http://localhost:3000/seo/briefs/{id}');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

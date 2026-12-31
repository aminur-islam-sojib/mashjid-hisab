// ---------------------------------------------------------------------------
// Demo Seed Script — Seeds all 24 domain tables + 6 role users (idempotent)
// Usage:
//   npm run seed:demo
//   npx tsx scripts/seed-demo.ts --reset   # wipe & reseed demo mosque only
// ---------------------------------------------------------------------------

import "dotenv/config";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcrypt";
import { prisma } from "../src/lib/prisma.js";
import { seedDefaultCategoriesForMosque } from "../src/modules/category/category.catalog.js";
import {
  AccountType,
  AuditAction,
  AuditEntity,
  CampaignStatus,
  CategoryType,
  ChandaFrequency,
  ChandaPlanStatus,
  CollectionStatus,
  DonationSource,
  DonationStatus,
  DueStatus,
  ExpenseStatus,
  ExportFormat,
  ExportStatus,
  FamilyRelation,
  FundType,
  InviteStatus,
  MembershipStatus,
  PeriodAction,
  PledgeStatus,
  ReportType,
  Role,
  TransferLeg,
  TransferStatus,
  UserStatus,
} from "../generated/prisma/client.js";

const DEMO_MOSQUE_SLUG = "baitun-noor-demo";
const DEMO_PASSWORD = process.env["DEMO_SEED_PASSWORD"] || "Demo@1234";

const sha256 = (value: string) =>
  createHash("sha256").update(value).digest("hex");

const daysAgo = (days: number): Date => {
  const d = new Date();
  d.setUTCHours(9, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - days);
  return d;
};

const monthStr = (monthsAgo: number): string => {
  const d = new Date();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - monthsAgo);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

async function main() {
  const args = process.argv.slice(2);
  const reset = args.includes("--reset");
  const allowProd = args.includes("--allow-prod");

  if (process.env["NODE_ENV"] === "production" && !allowProd) {
    console.error(
      "Refusing to run demo seed in production. Pass --allow-prod only if intentional.",
    );
    process.exit(1);
  }

  console.log("Seeding Mashjid Hisab demo data...\n");

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // 1 & 2. Users + Profiles (all 6 roles in enum Role)
  const userSpecs = [
    {
      name: "Platform Super Admin",
      email: "superadmin@demo.local",
      phone: "+8801700000001",
      role: Role.SUPER_ADMIN as Role | null,
      bio: "Platform-level super administrator (demo).",
    },
    {
      name: "Tariqul Islam (Admin)",
      email: "admin@demo.local",
      phone: "+8801700000002",
      role: null,
      bio: "Mosque administrator (demo).",
    },
    {
      name: "Mahmud Hasan (Treasurer)",
      email: "treasurer@demo.local",
      phone: "+8801700000003",
      role: null,
      bio: "Mosque treasurer (demo).",
    },
    {
      name: "Rakibul Karim (Staff)",
      email: "staff@demo.local",
      phone: "+8801700000004",
      role: null,
      bio: "Day-to-day collection & expense staff (demo).",
    },
    {
      name: "Dr. Farhana Rahman (Committee)",
      email: "committee@demo.local",
      phone: "+8801700000005",
      role: null,
      bio: "Mosque committee oversight member (demo).",
    },
    {
      name: "Abdullah Al Mamun (Member)",
      email: "member@demo.local",
      phone: "+8801700000006",
      role: null,
      bio: "General congregant & household head (demo).",
    },
  ];

  const users = new Map<string, { id: string; email: string | null; name: string }>();
  for (const spec of userSpecs) {
    const user = await prisma.user.upsert({
      where: { email: spec.email },
      update: {
        name: spec.name,
        passwordHash,
        emailVerified: true,
        mustChangePassword: false,
        status: UserStatus.ACTIVE,
        role: spec.role,
      },
      create: {
        name: spec.name,
        email: spec.email,
        phone: spec.phone,
        passwordHash,
        emailVerified: true,
        mustChangePassword: false,
        status: UserStatus.ACTIVE,
        role: spec.role,
        locale: "bn",
      },
    });

    await prisma.profile.upsert({
      where: { userId: user.id },
      update: { bio: spec.bio, address: "Mirpur-10, Dhaka, Bangladesh" },
      create: {
        userId: user.id,
        bio: spec.bio,
        address: "Mirpur-10, Dhaka, Bangladesh",
      },
    });

    users.set(spec.email, { id: user.id, email: user.email, name: user.name });
  }

  const adminUser = users.get("admin@demo.local")!;
  const treasurerUser = users.get("treasurer@demo.local")!;
  const staffUser = users.get("staff@demo.local")!;
  const committeeUser = users.get("committee@demo.local")!;
  const memberUser = users.get("member@demo.local")!;

  // Idempotency check on the demo mosque
  const existingMosque = await prisma.mosque.findUnique({
    where: { slug: DEMO_MOSQUE_SLUG },
  });

  if (existingMosque && !reset) {
    console.log(
      `Demo mosque "${DEMO_MOSQUE_SLUG}" already exists (id: ${existingMosque.id}).`,
    );
    console.log("Pass --reset to wipe and reseed it.\n");
    printCredentials();
    return;
  }

  if (existingMosque && reset) {
    console.log(`Resetting existing demo mosque "${DEMO_MOSQUE_SLUG}"...`);
    await prisma.mosque.delete({ where: { id: existingMosque.id } });
  }

  // 3. Mosque (public transparency enabled; approval limit = ৳10,000.00)
  const mosque = await prisma.mosque.create({
    data: {
      name: "Baitun Noor Jame Mosque (Demo)",
      slug: DEMO_MOSQUE_SLUG,
      address: "Road 7, Block C, Mirpur-10, Dhaka",
      timezone: "Asia/Dhaka",
      fiscalYearStart: 7,
      expenseApprovalLimit: 1_000_000n, // ৳10,000.00
      isTransparencyPageEnabled: true,
      publicTransparency: true,
    },
  });

  // 4. Memberships (all 5 mosque-scoped roles)
  const membershipEntries = [
    { userId: adminUser.id, role: Role.MOSQUE_ADMIN, invitedById: null },
    { userId: treasurerUser.id, role: Role.TREASURER, invitedById: adminUser.id },
    { userId: staffUser.id, role: Role.STAFF, invitedById: adminUser.id },
    { userId: committeeUser.id, role: Role.COMMITTEE_MEMBER, invitedById: adminUser.id },
    { userId: memberUser.id, role: Role.MEMBER, invitedById: treasurerUser.id },
  ];

  const memberships = new Map<Role, string>();
  for (const m of membershipEntries) {
    const row = await prisma.membership.create({
      data: {
        userId: m.userId,
        mosqueId: mosque.id,
        role: m.role,
        status: MembershipStatus.ACTIVE,
        invitedById: m.invitedById,
      },
    });
    memberships.set(m.role, row.id);
  }

  const memberMembershipId = memberships.get(Role.MEMBER)!;

  // 5. MembershipInvite (1 pending invite)
  await prisma.membershipInvite.create({
    data: {
      mosqueId: mosque.id,
      email: "new.volunteer@demo.local",
      role: Role.STAFF,
      tokenHash: sha256(`demo-invite-${mosque.id}-${randomBytes(8).toString("hex")}`),
      status: InviteStatus.PENDING,
      invitedById: adminUser.id,
      expiresAt: daysAgo(-7),
    },
  });

  // 6. MosqueInviteLink (1 active link)
  await prisma.mosqueInviteLink.create({
    data: {
      mosqueId: mosque.id,
      role: Role.MEMBER,
      tokenHash: sha256(`demo-link-${mosque.id}`),
      maxUses: 50,
      useCount: 3,
      expiresAt: daysAgo(-30),
      createdById: adminUser.id,
    },
  });

  // 7 & 8. Family + FamilyMembers
  const family = await prisma.family.create({
    data: {
      mosqueId: mosque.id,
      name: "Mamun Paribar",
      address: "House 14, Lane 3, Mirpur-10, Dhaka",
      headMembershipId: memberMembershipId,
    },
  });

  await prisma.familyMember.createMany({
    data: [
      {
        familyId: family.id,
        name: "Amina Begum",
        relation: FamilyRelation.SPOUSE,
        gender: "Female",
        occupation: "Teacher",
      },
      {
        familyId: family.id,
        name: "Yusuf Al Mamun",
        relation: FamilyRelation.SON,
        gender: "Male",
        occupation: "Student",
      },
    ],
  });

  // 9. Funds (openingBalance = 0n so Account totals === Fund totals)
  const fundDefs = [
    { name: "General Fund", type: FundType.GENERAL, isRestricted: false, description: "Unrestricted day-to-day operations." },
    { name: "Zakat Fund", type: FundType.ZAKAT, isRestricted: true, description: "Restricted to Shariah-eligible Zakat recipients." },
    { name: "Construction Fund", type: FundType.CONSTRUCTION, isRestricted: true, description: "Wudu & 3rd floor expansion." },
    { name: "Madrasa Fund", type: FundType.MADRASA, isRestricted: true, description: "Hifz & Maktab support." },
    { name: "Sadaqah Fund", type: FundType.SADAQAH, isRestricted: false, description: "Voluntary charity & relief." },
  ];

  const funds = new Map<FundType, string>();
  for (const f of fundDefs) {
    const row = await prisma.fund.create({
      data: {
        mosqueId: mosque.id,
        name: f.name,
        type: f.type,
        isRestricted: f.isRestricted,
        openingBalance: 0n,
        description: f.description,
      },
    });
    funds.set(f.type, row.id);
  }

  const generalFundId = funds.get(FundType.GENERAL)!;
  const zakatFundId = funds.get(FundType.ZAKAT)!;
  const constructionFundId = funds.get(FundType.CONSTRUCTION)!;
  const madrasaFundId = funds.get(FundType.MADRASA)!;

  // 10. Accounts (openingBalance = 0n so Account totals === Fund totals)
  const cashAccount = await prisma.account.create({
    data: {
      mosqueId: mosque.id,
      name: "Main Cash Box",
      type: AccountType.CASH,
      openingBalance: 0n,
    },
  });
  const bankAccount = await prisma.account.create({
    data: {
      mosqueId: mosque.id,
      name: "Islami Bank A/C",
      type: AccountType.BANK,
      accountNumber: "2050-0012-3456-78",
      openingBalance: 0n,
    },
  });
  const bkashAccount = await prisma.account.create({
    data: {
      mosqueId: mosque.id,
      name: "bKash Merchant",
      type: AccountType.MOBILE_WALLET,
      accountNumber: "01700-112233",
      openingBalance: 0n,
    },
  });

  // 11. Categories (reuses standardized catalog seeder)
  await seedDefaultCategoriesForMosque(mosque.id);
  const categories = await prisma.category.findMany({ where: { mosqueId: mosque.id } });
  const incomeCat =
    categories.find((c) => c.type === CategoryType.INCOME && !c.fundId) ??
    categories.find((c) => c.type === CategoryType.INCOME)!;
  const zakatIncomeCat =
    categories.find((c) => c.type === CategoryType.INCOME && c.fundId === zakatFundId) ??
    incomeCat;
  const expenseCat =
    categories.find((c) => c.type === CategoryType.EXPENSE && !c.fundId) ??
    categories.find((c) => c.type === CategoryType.EXPENSE)!;

  // 12. Campaigns (1 ACTIVE, 1 CLOSED)
  const activeCampaign = await prisma.campaign.create({
    data: {
      mosqueId: mosque.id,
      fundId: constructionFundId,
      title: "3rd Floor Extension (Demo)",
      description: "Fundraising drive for new prayer hall space and solar fans.",
      targetAmount: 50_000_000n, // ৳5,00,000
      startDate: daysAgo(45),
      endDate: daysAgo(-60),
      isPublic: true,
      status: CampaignStatus.ACTIVE,
      createdById: adminUser.id,
    },
  });

  await prisma.campaign.create({
    data: {
      mosqueId: mosque.id,
      fundId: madrasaFundId,
      title: "Ramadan Iftar & Books (Demo)",
      description: "Completed community campaign.",
      targetAmount: 10_000_000n, // ৳1,00,000
      startDate: daysAgo(120),
      endDate: daysAgo(60),
      isPublic: true,
      status: CampaignStatus.CLOSED,
      closedAt: daysAgo(60),
      closedById: adminUser.id,
      createdById: treasurerUser.id,
    },
  });

  // 13. ChandaPlan
  const chandaPlan = await prisma.chandaPlan.create({
    data: {
      mosqueId: mosque.id,
      fundId: generalFundId,
      amount: 100_000n, // ৳1,000/month
      frequency: ChandaFrequency.MONTHLY,
      startMonth: monthStr(3),
      familyId: family.id,
      memberId: memberMembershipId,
      status: ChandaPlanStatus.ACTIVE,
      createdById: treasurerUser.id,
    },
  });

  // 14. Dues (PAID, PARTIAL, UNPAID, WAIVED)
  const duePaid = await prisma.due.create({
    data: {
      mosqueId: mosque.id,
      planId: chandaPlan.id,
      fundId: generalFundId,
      familyId: family.id,
      memberId: memberMembershipId,
      period: monthStr(3),
      amount: 100_000n,
      paidAmount: 100_000n,
      status: DueStatus.PAID,
    },
  });
  const duePartial = await prisma.due.create({
    data: {
      mosqueId: mosque.id,
      planId: chandaPlan.id,
      fundId: generalFundId,
      familyId: family.id,
      memberId: memberMembershipId,
      period: monthStr(2),
      amount: 100_000n,
      paidAmount: 50_000n,
      status: DueStatus.PARTIAL,
    },
  });
  await prisma.due.create({
    data: {
      mosqueId: mosque.id,
      planId: chandaPlan.id,
      fundId: generalFundId,
      familyId: family.id,
      memberId: memberMembershipId,
      period: monthStr(1),
      amount: 100_000n,
      paidAmount: 0n,
      status: DueStatus.UNPAID,
    },
  });
  await prisma.due.create({
    data: {
      mosqueId: mosque.id,
      planId: chandaPlan.id,
      fundId: generalFundId,
      familyId: family.id,
      memberId: memberMembershipId,
      period: monthStr(0),
      amount: 100_000n,
      paidAmount: 0n,
      status: DueStatus.WAIVED,
      waivedAt: daysAgo(2),
      waivedById: adminUser.id,
      waiveReason: "Demo waived month",
    },
  });

  // 15. Pledges (OPEN, PARTIAL, FULFILLED)
  const pledgeFulfilled = await prisma.pledge.create({
    data: {
      mosqueId: mosque.id,
      fundId: constructionFundId,
      campaignId: activeCampaign.id,
      amount: 500_000n, // ৳5,000
      dueDate: daysAgo(10),
      installments: 1,
      memberId: memberMembershipId,
      familyId: family.id,
      status: PledgeStatus.FULFILLED,
      createdById: treasurerUser.id,
    },
  });
  const pledgePartial = await prisma.pledge.create({
    data: {
      mosqueId: mosque.id,
      fundId: constructionFundId,
      campaignId: activeCampaign.id,
      amount: 1_000_000n, // ৳10,000
      dueDate: daysAgo(-30),
      installments: 2,
      memberId: memberMembershipId,
      familyId: family.id,
      status: PledgeStatus.PARTIAL,
      createdById: adminUser.id,
    },
  });
  await prisma.pledge.create({
    data: {
      mosqueId: mosque.id,
      fundId: zakatFundId,
      amount: 2_500_000n, // ৳25,000
      dueDate: daysAgo(-45),
      donorName: "Kamrul Chowdhury (Demo)",
      status: PledgeStatus.OPEN,
      createdById: treasurerUser.id,
    },
  });

  // 16. Donations (POSTED + PENDING + REJECTED + VOIDED w/ reversal)
  const d1 = await prisma.donation.create({
    data: {
      mosqueId: mosque.id,
      amount: 1_850_000n, // ৳18,500
      accountId: cashAccount.id,
      fundId: generalFundId,
      categoryId: incomeCat.id,
      date: daysAgo(14),
      source: DonationSource.CASH_BOX,
      status: DonationStatus.POSTED,
      receiptNumber: "RCP-DEMO-0001",
      verificationCode: "DEMO-VERIFY-0001",
      notes: "Verified Jummah collection",
      createdById: staffUser.id,
      postedById: treasurerUser.id,
      postedAt: daysAgo(14),
    },
  });

  const d2 = await prisma.donation.create({
    data: {
      mosqueId: mosque.id,
      amount: 5_000_000n, // ৳50,000
      accountId: bankAccount.id,
      fundId: zakatFundId,
      categoryId: zakatIncomeCat.id,
      date: daysAgo(12),
      donorName: "Haji Nazmul Haque",
      isAnonymousPublic: true,
      source: DonationSource.BANK,
      status: DonationStatus.POSTED,
      receiptNumber: "RCP-DEMO-0002",
      verificationCode: "DEMO-VERIFY-0002",
      createdById: treasurerUser.id,
      postedById: treasurerUser.id,
      postedAt: daysAgo(12),
    },
  });

  await prisma.donation.createMany({
    data: [
      {
        mosqueId: mosque.id,
        amount: 500_000n, // ৳5,000 (fulfills pledgeFulfilled)
        accountId: bkashAccount.id,
        fundId: constructionFundId,
        categoryId: incomeCat.id,
        date: daysAgo(11),
        memberId: memberMembershipId,
        familyId: family.id,
        campaignId: activeCampaign.id,
        pledgeId: pledgeFulfilled.id,
        source: DonationSource.ONLINE,
        status: DonationStatus.POSTED,
        receiptNumber: "RCP-DEMO-0003",
        verificationCode: "DEMO-VERIFY-0003",
        createdById: treasurerUser.id,
        postedById: treasurerUser.id,
        postedAt: daysAgo(11),
      },
      {
        mosqueId: mosque.id,
        amount: 400_000n, // ৳4,000 (partial payment on pledgePartial)
        accountId: bankAccount.id,
        fundId: constructionFundId,
        categoryId: incomeCat.id,
        date: daysAgo(7),
        memberId: memberMembershipId,
        familyId: family.id,
        campaignId: activeCampaign.id,
        pledgeId: pledgePartial.id,
        source: DonationSource.BANK,
        status: DonationStatus.POSTED,
        receiptNumber: "RCP-DEMO-0004",
        verificationCode: "DEMO-VERIFY-0004",
        createdById: adminUser.id,
        postedById: adminUser.id,
        postedAt: daysAgo(7),
      },
      {
        mosqueId: mosque.id,
        amount: 100_000n, // ৳1,000 (pays duePaid)
        accountId: cashAccount.id,
        fundId: generalFundId,
        categoryId: incomeCat.id,
        date: daysAgo(9),
        memberId: memberMembershipId,
        familyId: family.id,
        dueId: duePaid.id,
        source: DonationSource.MEMBER,
        status: DonationStatus.POSTED,
        receiptNumber: "RCP-DEMO-0005",
        verificationCode: "DEMO-VERIFY-0005",
        createdById: treasurerUser.id,
        postedById: treasurerUser.id,
        postedAt: daysAgo(9),
      },
      {
        mosqueId: mosque.id,
        amount: 50_000n, // ৳500 (partial on duePartial)
        accountId: bkashAccount.id,
        fundId: generalFundId,
        categoryId: incomeCat.id,
        date: daysAgo(5),
        memberId: memberMembershipId,
        familyId: family.id,
        dueId: duePartial.id,
        source: DonationSource.ONLINE,
        status: DonationStatus.POSTED,
        receiptNumber: "RCP-DEMO-0006",
        verificationCode: "DEMO-VERIFY-0006",
        createdById: treasurerUser.id,
        postedById: treasurerUser.id,
        postedAt: daysAgo(5),
      },
      // Pending approval item (created by STAFF)
      {
        mosqueId: mosque.id,
        amount: 250_000n, // ৳2,500
        accountId: cashAccount.id,
        fundId: generalFundId,
        categoryId: incomeCat.id,
        date: daysAgo(1),
        donorName: "Walk-in Donor (Pending)",
        source: DonationSource.MEMBER,
        status: DonationStatus.PENDING,
        createdById: staffUser.id,
      },
      // Rejected donation
      {
        mosqueId: mosque.id,
        amount: 75_000n,
        accountId: cashAccount.id,
        fundId: generalFundId,
        categoryId: incomeCat.id,
        date: daysAgo(6),
        donorName: "Duplicate Entry (Rejected)",
        source: DonationSource.MEMBER,
        status: DonationStatus.REJECTED,
        rejectionReason: "Duplicate of earlier receipt",
        rejectedById: adminUser.id,
        rejectedAt: daysAgo(5),
        createdById: staffUser.id,
      },
    ],
  });

  // Voided donation + negative reversal entry (net effect = 0n)
  const voidedDonation = await prisma.donation.create({
    data: {
      mosqueId: mosque.id,
      amount: 200_000n,
      accountId: cashAccount.id,
      fundId: generalFundId,
      categoryId: incomeCat.id,
      date: daysAgo(8),
      donorName: "Voided Receipt Example",
      source: DonationSource.MEMBER,
      status: DonationStatus.VOIDED,
      receiptNumber: "RCP-DEMO-0007",
      voidReason: "Entered wrong amount",
      voidedById: adminUser.id,
      voidedAt: daysAgo(7),
      createdById: treasurerUser.id,
      postedById: treasurerUser.id,
      postedAt: daysAgo(8),
    },
  });
  await prisma.donation.create({
    data: {
      mosqueId: mosque.id,
      amount: -200_000n,
      accountId: cashAccount.id,
      fundId: generalFundId,
      categoryId: incomeCat.id,
      date: daysAgo(7),
      donorName: "Reversal of RCP-DEMO-0007",
      source: DonationSource.MEMBER,
      status: DonationStatus.POSTED,
      reversalOfId: voidedDonation.id,
      createdById: adminUser.id,
      postedById: adminUser.id,
      postedAt: daysAgo(7),
    },
  });

  // 17. Expenses (POSTED + PENDING + PENDING_APPROVAL + REJECTED + VOIDED w/ reversal)
  const e1 = await prisma.expense.create({
    data: {
      mosqueId: mosque.id,
      amount: 350_000n, // ৳3,500
      accountId: cashAccount.id,
      fundId: generalFundId,
      categoryId: expenseCat.id,
      date: daysAgo(10),
      payee: "DESCO Electricity Bill",
      voucherNo: "VCH-DEMO-0001",
      status: ExpenseStatus.POSTED,
      createdById: treasurerUser.id,
      postedById: treasurerUser.id,
      postedAt: daysAgo(10),
    },
  });

  await prisma.expense.createMany({
    data: [
      {
        mosqueId: mosque.id,
        amount: 120_000n, // ৳1,200 (PENDING by STAFF)
        accountId: cashAccount.id,
        fundId: generalFundId,
        categoryId: expenseCat.id,
        date: daysAgo(1),
        payee: "Cleaning Supplies Shop",
        status: ExpenseStatus.PENDING,
        createdById: staffUser.id,
      },
      {
        mosqueId: mosque.id,
        amount: 1_500_000n, // ৳15,000 (over ৳10,000 limit -> PENDING_APPROVAL by TREASURER)
        accountId: bankAccount.id,
        fundId: constructionFundId,
        categoryId: expenseCat.id,
        date: daysAgo(2),
        payee: "Metro Hardware & Cement",
        status: ExpenseStatus.PENDING_APPROVAL,
        notes: "Requires admin approval (above ৳10,000 limit)",
        createdById: treasurerUser.id,
      },
      {
        mosqueId: mosque.id,
        amount: 80_000n,
        accountId: cashAccount.id,
        fundId: generalFundId,
        categoryId: expenseCat.id,
        date: daysAgo(6),
        payee: "Unverified Vendor (Rejected)",
        status: ExpenseStatus.REJECTED,
        rejectionReason: "Missing invoice",
        rejectedById: adminUser.id,
        rejectedAt: daysAgo(5),
        createdById: staffUser.id,
      },
    ],
  });

  const voidedExpense = await prisma.expense.create({
    data: {
      mosqueId: mosque.id,
      amount: 100_000n,
      accountId: cashAccount.id,
      fundId: generalFundId,
      categoryId: expenseCat.id,
      date: daysAgo(9),
      payee: "Voided Voucher Example",
      voucherNo: "VCH-DEMO-0002",
      status: ExpenseStatus.VOIDED,
      voidReason: "Paid by duplicate cheque",
      voidedById: adminUser.id,
      voidedAt: daysAgo(8),
      createdById: treasurerUser.id,
      postedById: treasurerUser.id,
      postedAt: daysAgo(9),
    },
  });
  await prisma.expense.create({
    data: {
      mosqueId: mosque.id,
      amount: -100_000n,
      accountId: cashAccount.id,
      fundId: generalFundId,
      categoryId: expenseCat.id,
      date: daysAgo(8),
      payee: "Reversal of VCH-DEMO-0002",
      status: ExpenseStatus.POSTED,
      reversalOfId: voidedExpense.id,
      createdById: adminUser.id,
      postedById: adminUser.id,
      postedAt: daysAgo(8),
    },
  });

  // 18. Transfer (paired FROM/TO inter-account legs)
  const trfFrom = await prisma.transfer.create({
    data: {
      mosqueId: mosque.id,
      transferNumber: "TRF-DEMO-0001",
      leg: TransferLeg.FROM,
      amount: 500_000n, // ৳5,000 Cash Box -> Islami Bank
      accountId: cashAccount.id,
      fundId: generalFundId,
      date: daysAgo(4),
      status: TransferStatus.POSTED,
      isFundTransfer: false,
      notes: "Weekly cash deposit to bank",
      createdById: treasurerUser.id,
    },
  });
  const trfTo = await prisma.transfer.create({
    data: {
      mosqueId: mosque.id,
      transferNumber: "TRF-DEMO-0001",
      leg: TransferLeg.TO,
      amount: 500_000n,
      accountId: bankAccount.id,
      fundId: generalFundId,
      date: daysAgo(4),
      status: TransferStatus.POSTED,
      isFundTransfer: false,
      notes: "Weekly cash deposit to bank",
      linkedTransferId: trfFrom.id,
      createdById: treasurerUser.id,
    },
  });
  await prisma.transfer.update({
    where: { id: trfFrom.id },
    data: { linkedTransferId: trfTo.id },
  });

  // 19. CollectionSessions (1 VERIFIED linked to d1, 1 OPEN for counting queue)
  await prisma.collectionSession.createMany({
    data: [
      {
        mosqueId: mosque.id,
        occasion: "JUMMAH",
        date: daysAgo(14),
        totalAmount: 1_850_000n,
        status: CollectionStatus.VERIFIED,
        fundId: generalFundId,
        accountId: cashAccount.id,
        categoryId: incomeCat.id,
        createdById: staffUser.id,
        verifiedById: treasurerUser.id,
        verifiedAt: daysAgo(14),
        donationId: d1.id,
      },
      {
        mosqueId: mosque.id,
        occasion: "JUMMAH",
        date: daysAgo(0),
        totalAmount: 920_000n, // ৳9,200 awaiting 2nd-person verification
        status: CollectionStatus.OPEN,
        fundId: generalFundId,
        accountId: cashAccount.id,
        categoryId: incomeCat.id,
        notes: "Counted by staff, waiting for treasurer verification",
        createdById: staffUser.id,
      },
    ],
  });

  // 20. AccountReconciliation (Main Cash Box exact balance: 18500+1000-3500-5000 = ৳11,000 = 1_100_000n)
  await prisma.accountReconciliation.create({
    data: {
      mosqueId: mosque.id,
      accountId: cashAccount.id,
      asOf: daysAgo(3),
      systemBalance: 1_100_000n,
      realBalance: 1_100_000n,
      difference: 0n,
      notes: "Physical cash box matches ledger exactly.",
      reconciledById: treasurerUser.id,
    },
  });

  // 21. PeriodAuditLog
  await prisma.periodAuditLog.create({
    data: {
      mosqueId: mosque.id,
      period: monthStr(2),
      action: PeriodAction.CLOSED,
      reason: "Monthly closing review completed (demo).",
      performedById: adminUser.id,
    },
  });

  // 22. ReportExport
  await prisma.reportExport.create({
    data: {
      mosqueId: mosque.id,
      reportType: ReportType.DASHBOARD,
      format: ExportFormat.CSV,
      status: ExportStatus.COMPLETED,
      fileName: "demo-dashboard-summary.csv",
      mimeType: "text/csv",
      fileContent: "Metric,AmountBDT\nTotalCash,11000.00\n",
      requestedById: committeeUser.id,
      expiresAt: daysAgo(-30),
    },
  });

  // 23. AuditLog
  await prisma.auditLog.createMany({
    data: [
      {
        mosqueId: mosque.id,
        actorId: treasurerUser.id,
        action: AuditAction.APPROVE,
        entity: AuditEntity.DONATION,
        entityId: d1.id,
        summary: "Approved verified Jummah collection RCP-DEMO-0001",
      },
      {
        mosqueId: mosque.id,
        actorId: treasurerUser.id,
        action: AuditAction.CREATE,
        entity: AuditEntity.DONATION,
        entityId: d2.id,
        summary: "Recorded anonymous Zakat deposit RCP-DEMO-0002",
      },
      {
        mosqueId: mosque.id,
        actorId: treasurerUser.id,
        action: AuditAction.CREATE,
        entity: AuditEntity.EXPENSE,
        entityId: e1.id,
        summary: "Recorded DESCO electricity voucher VCH-DEMO-0001",
      },
      {
        mosqueId: mosque.id,
        actorId: treasurerUser.id,
        action: AuditAction.TRANSFER,
        entity: AuditEntity.TRANSFER,
        entityId: trfFrom.id,
        summary: "Transferred ৳5,000.00 from Main Cash Box to Islami Bank A/C",
      },
      {
        mosqueId: mosque.id,
        actorId: treasurerUser.id,
        action: AuditAction.RECONCILE,
        entity: AuditEntity.ACCOUNT,
        entityId: cashAccount.id,
        summary: "Reconciled Main Cash Box (difference: ৳0.00)",
      },
    ],
  });

  // 24. Attachment (metadata record for demo receipt)
  await prisma.attachment.create({
    data: {
      mosqueId: mosque.id,
      fileName: "desco-bill-demo.pdf",
      fileSize: 48_210,
      mimeType: "application/pdf",
      storagePath: "uploads/demo/desco-bill-demo.pdf",
      uploadedById: treasurerUser.id,
    },
  });

  console.log(`Seeded demo mosque "${mosque.name}" (${mosque.slug}) across all 24 domain tables.\n`);
  printCredentials();
}

function printCredentials() {
  console.log("Demo Login Credentials (password for all: " + DEMO_PASSWORD + ")");
  console.log("  SUPER_ADMIN      : superadmin@demo.local");
  console.log("  MOSQUE_ADMIN     : admin@demo.local");
  console.log("  TREASURER        : treasurer@demo.local");
  console.log("  STAFF            : staff@demo.local");
  console.log("  COMMITTEE_MEMBER : committee@demo.local");
  console.log("  MEMBER           : member@demo.local");
  console.log(`\nPublic transparency page: /m/${DEMO_MOSQUE_SLUG}`);
  console.log("Receipt verification code: DEMO-VERIFY-0001");
}

main()
  .catch((err) => {
    console.error("Failed to seed demo data:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaClient, CouponType, GenderRequirement, SkillLevel, VenueType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding MIDAN (Qatar) demo data...");

  // ── Settings ─────────────────────────────────────────────────────────
  await prisma.setting.createMany({
    data: [
      { key: "general.platformNameAr", value: "ميدان", group: "general" },
      { key: "general.platformNameEn", value: "MIDAN", group: "general" },
      { key: "general.country", value: "QA", group: "general" },
      { key: "general.currency", value: "QAR", group: "general" },
      { key: "general.timezone", value: "Asia/Qatar", group: "general" },
      { key: "general.phoneCountryCode", value: "+974", group: "general" },
      { key: "general.defaultLocale", value: "ar", group: "general" },
      { key: "invoice.tax", value: { enabled: false, label: null, rate: 0 }, group: "invoice" },
      { key: "payment.provider", value: "mock", group: "payment" },
    ],
    skipDuplicates: true,
  });

  // ── RBAC ─────────────────────────────────────────────────────────────
  const permissionKeys = [
    ["activities.view", "activities"], ["activities.create", "activities"],
    ["activities.edit", "activities"], ["activities.delete", "activities"],
    ["bookings.view", "bookings"], ["bookings.manage", "bookings"],
    ["payments.view", "payments"], ["payments.refund", "payments"],
    ["users.view", "users"], ["users.manage", "users"],
    ["attendance.manage", "attendance"], ["reports.view", "reports"],
    ["settings.manage", "settings"],
  ] as const;

  for (const [key, group] of permissionKeys) {
    await prisma.permission.upsert({ where: { key }, update: {}, create: { key, group } });
  }

  const roleNames = ["super_admin", "admin", "manager", "trainer", "finance", "receptionist", "customer"];
  for (const name of roleNames) {
    await prisma.role.upsert({ where: { name }, update: {}, create: { name } });
  }

  const superAdminRole = await prisma.role.findUniqueOrThrow({ where: { name: "super_admin" } });
  const allPermissions = await prisma.permission.findMany();
  await prisma.rolePermission.createMany({
    data: allPermissions.map((p) => ({ roleId: superAdminRole.id, permissionId: p.id })),
    skipDuplicates: true,
  });

  const customerRole = await prisma.role.findUniqueOrThrow({ where: { name: "customer" } });

  // ── Admin + demo customer ───────────────────────────────────────────
  const adminPasswordHash = await bcrypt.hash("ChangeMe123!", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@midan.qa" },
    update: {},
    create: {
      email: "admin@midan.qa",
      passwordHash: adminPasswordHash,
      firstName: "مدير",
      lastName: "المنصة",
      status: "active",
      emailVerifiedAt: new Date(),
    },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: admin.id, roleId: superAdminRole.id } },
    update: {},
    create: { userId: admin.id, roleId: superAdminRole.id },
  });

  const customer = await prisma.user.upsert({
    where: { email: "sara.almansoori@example.qa" },
    update: {},
    create: {
      email: "sara.almansoori@example.qa",
      phone: "+97455512345",
      passwordHash: await bcrypt.hash("Customer123!", 10),
      firstName: "سارة",
      lastName: "المنصوري",
      gender: "female",
      status: "active",
      emailVerifiedAt: new Date(),
    },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: customer.id, roleId: customerRole.id } },
    update: {},
    create: { userId: customer.id, roleId: customerRole.id },
  });

  // ── Sports ───────────────────────────────────────────────────────────
  const img = (id: string) => `https://images.unsplash.com/${id}?w=1200&q=70&auto=format&fit=crop`;

  const sportsData = [
    { slug: "football", nameAr: "كرة القدم", nameEn: "Football", imageUrl: img("photo-1552667466-07770ae110d0") },
    { slug: "swimming", nameAr: "السباحة", nameEn: "Swimming", imageUrl: img("photo-1530549387789-4c1017266635") },
    { slug: "padel", nameAr: "البادل", nameEn: "Padel", imageUrl: img("photo-1554068865-24cecd4e34b8") },
    { slug: "tennis", nameAr: "التنس", nameEn: "Tennis", imageUrl: img("photo-1554068865-24cecd4e34b8") },
    { slug: "basketball", nameAr: "كرة السلة", nameEn: "Basketball", imageUrl: img("photo-1508614999368-9260051292e5") },
    { slug: "yoga", nameAr: "اليوغا", nameEn: "Yoga", imageUrl: img("photo-1544367567-0f2fcb009e0b") },
    { slug: "fitness", nameAr: "اللياقة البدنية", nameEn: "Fitness", imageUrl: img("photo-1571019613454-1cb2f99b2d8b") },
    { slug: "running", nameAr: "الجري", nameEn: "Running", imageUrl: img("photo-1517836357463-d25dfeac3438") },
    { slug: "gymnastics", nameAr: "الجمباز", nameEn: "Gymnastics", imageUrl: null },
    { slug: "karate", nameAr: "الكاراتيه", nameEn: "Karate", imageUrl: null },
  ];
  const sports = new Map<string, string>();
  for (const s of sportsData) {
    const sport = await prisma.sport.upsert({ where: { slug: s.slug }, update: {}, create: s });
    sports.set(s.slug, sport.id);
  }

  // ── Branches (Qatar cities) & Venues ───────────────────────────────
  const branchesData = [
    { slug: "doha-corniche", nameAr: "فرع الدوحة - الكورنيش", nameEn: "Doha Corniche Branch", city: "الدوحة" },
    { slug: "al-rayyan", nameAr: "فرع الريان", nameEn: "Al Rayyan Branch", city: "الريان" },
    { slug: "lusail", nameAr: "فرع لوسيل", nameEn: "Lusail Branch", city: "لوسيل" },
    { slug: "al-wakrah", nameAr: "فرع الوكرة", nameEn: "Al Wakrah Branch", city: "الوكرة" },
    { slug: "al-khor", nameAr: "فرع الخور", nameEn: "Al Khor Branch", city: "الخور" },
  ];
  const branches = new Map<string, string>();
  for (const b of branchesData) {
    const branch = await prisma.branch.upsert({
      where: { slug: b.slug },
      update: {},
      create: { ...b, phone: "+97444001234", email: `${b.slug}@midan.qa`, isActive: true },
    });
    branches.set(b.slug, branch.id);
  }

  const venuesData = [
    { branch: "doha-corniche", nameAr: "حمام سباحة أولمبي", nameEn: "Olympic Pool", type: VenueType.swimming_pool },
    { branch: "al-rayyan", nameAr: "ملعب كرة قدم رقم 1", nameEn: "Football Pitch 1", type: VenueType.football_field },
    { branch: "lusail", nameAr: "ملاعب بادل", nameEn: "Padel Courts", type: VenueType.padel_court },
    { branch: "doha-corniche", nameAr: "صالة اللياقة", nameEn: "Fitness Studio", type: VenueType.studio },
    { branch: "al-wakrah", nameAr: "صالة رياضية متعددة", nameEn: "Multi-purpose Hall", type: VenueType.hall },
  ];
  const venues: { id: string; name: string }[] = [];
  for (const v of venuesData) {
    const venue = await prisma.venue.create({
      data: { branchId: branches.get(v.branch)!, nameAr: v.nameAr, nameEn: v.nameEn, type: v.type, capacity: 24 },
    });
    venues.push({ id: venue.id, name: v.nameEn });
  }

  // ── Trainers ─────────────────────────────────────────────────────────
  const trainersData: {
    slug: string; nameAr: string; nameEn: string; years: number; sport: string; photo: string; asLoginUser?: boolean;
  }[] = [
    { slug: "ahmed-al-kuwari", nameAr: "أحمد الكواري", nameEn: "Ahmed Al Kuwari", years: 8, sport: "football", asLoginUser: true, photo: "photo-1633332755192-727a05c4013d" },
    { slug: "mona-hassan", nameAr: "منى حسن", nameEn: "Mona Hassan", years: 6, sport: "swimming", photo: "photo-1580489944761-15a19d654956" },
    { slug: "youssef-nasser", nameAr: "يوسف ناصر", nameEn: "Youssef Nasser", years: 5, sport: "padel", photo: "photo-1607346256330-dee7af15f7c5" },
    { slug: "layla-ibrahim", nameAr: "ليلى إبراهيم", nameEn: "Layla Ibrahim", years: 7, sport: "yoga", photo: "photo-1573497019940-1c28c88b4f3e" },
    { slug: "fatima-al-sulaiti", nameAr: "فاطمة السليطي", nameEn: "Fatima Al Sulaiti", years: 4, sport: "fitness", photo: "photo-1594751543129-6701ad444259" },
    { slug: "omar-al-mahmoud", nameAr: "عمر المحمود", nameEn: "Omar Al Mahmoud", years: 9, sport: "basketball", photo: "photo-1552058544-f2b08422138a" },
  ];
  const trainers = new Map<string, string>();
  const trainerRole = await prisma.role.findUniqueOrThrow({ where: { name: "trainer" } });

  for (const t of trainersData) {
    let linkedUserId: string | undefined;
    if (t.asLoginUser) {
      const trainerUser = await prisma.user.upsert({
        where: { email: "ahmed.trainer@midan.qa" },
        update: {},
        create: {
          email: "ahmed.trainer@midan.qa",
          passwordHash: await bcrypt.hash("Trainer123!", 10),
          firstName: "أحمد",
          lastName: "الكواري",
          status: "active",
          emailVerifiedAt: new Date(),
        },
      });
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: trainerUser.id, roleId: trainerRole.id } },
        update: {},
        create: { userId: trainerUser.id, roleId: trainerRole.id },
      });
      linkedUserId = trainerUser.id;
    }

    const trainer = await prisma.trainer.upsert({
      where: { slug: t.slug },
      update: {},
      create: {
        slug: t.slug,
        userId: linkedUserId,
        nameAr: t.nameAr,
        nameEn: t.nameEn,
        yearsExperience: t.years,
        photoUrl: img(t.photo),
        bioAr: `مدرب معتمد بخبرة ${t.years} سنوات في تدريب الفئات العمرية المختلفة داخل دولة قطر.`,
        bioEn: `Certified coach with ${t.years} years of experience training all age groups in Qatar.`,
        ratingAvg: 4.7,
        ratingCount: 32,
      },
    });
    trainers.set(t.slug, trainer.id);
    await prisma.trainerSport.upsert({
      where: { trainerId_sportId: { trainerId: trainer.id, sportId: sports.get(t.sport)! } },
      update: {},
      create: { trainerId: trainer.id, sportId: sports.get(t.sport)! },
    });
  }

  // ── Activities + Sessions ───────────────────────────────────────────
  const activitiesData = [
    {
      slug: "beginner-swimming-doha",
      titleAr: "دورة سباحة للمبتدئين",
      titleEn: "Beginner Swimming Course",
      sport: "swimming",
      trainer: "mona-hassan",
      branch: "doha-corniche",
      venue: "doha-corniche:0",
      ageMin: 8,
      ageMax: 12,
      skillLevel: SkillLevel.beginner,
      price: 450,
      capacity: 15,
      bookedRatio: 0.4,
      image: "photo-1530549387789-4c1017266635",
    },
    {
      slug: "padel-beginners-lusail",
      titleAr: "تدريب بادل للمبتدئين",
      titleEn: "Padel Training for Beginners",
      sport: "padel",
      trainer: "youssef-nasser",
      branch: "lusail",
      venue: "lusail:0",
      ageMin: 16,
      ageMax: 60,
      skillLevel: SkillLevel.beginner,
      price: 300,
      capacity: 8,
      bookedRatio: 1, // full — demonstrates the waitlist flow
      image: "photo-1554068865-24cecd4e34b8",
    },
    {
      slug: "kids-football-academy-al-rayyan",
      titleAr: "أكاديمية كرة قدم للأطفال",
      titleEn: "Kids Football Academy",
      sport: "football",
      trainer: "ahmed-al-kuwari",
      branch: "al-rayyan",
      venue: "al-rayyan:0",
      ageMin: 7,
      ageMax: 13,
      skillLevel: SkillLevel.all_levels,
      price: 380,
      capacity: 20,
      bookedRatio: 0.55,
      image: "photo-1552667466-07770ae110d0",
    },
    {
      slug: "yoga-for-women-doha",
      titleAr: "يوغا للسيدات",
      titleEn: "Yoga for Women",
      sport: "yoga",
      trainer: "layla-ibrahim",
      branch: "doha-corniche",
      venue: "doha-corniche:1",
      ageMin: 18,
      ageMax: 65,
      skillLevel: SkillLevel.all_levels,
      price: 0,
      capacity: 18,
      bookedRatio: 0.2,
      genderRequirement: GenderRequirement.female_only,
      image: "photo-1544367567-0f2fcb009e0b",
    },
    {
      slug: "functional-fitness-bootcamp-doha",
      titleAr: "معسكر اللياقة الوظيفية",
      titleEn: "Functional Fitness Bootcamp",
      sport: "fitness",
      trainer: "fatima-al-sulaiti",
      branch: "doha-corniche",
      venue: "doha-corniche:3",
      ageMin: 16,
      ageMax: 55,
      skillLevel: SkillLevel.intermediate,
      price: 250,
      capacity: 16,
      bookedRatio: 0.75,
      image: "photo-1571019613454-1cb2f99b2d8b",
    },
    {
      slug: "youth-basketball-clinic-al-wakrah",
      titleAr: "عيادة كرة السلة للناشئين",
      titleEn: "Youth Basketball Clinic",
      sport: "basketball",
      trainer: "omar-al-mahmoud",
      branch: "al-wakrah",
      venue: "al-wakrah:4",
      ageMin: 10,
      ageMax: 16,
      skillLevel: SkillLevel.beginner,
      price: 320,
      capacity: 18,
      bookedRatio: 0.3,
      image: "photo-1508614999368-9260051292e5",
    },
  ];

  const activityIds = new Map<string, string>();
  for (const a of activitiesData) {
    const activity = await prisma.activity.upsert({
      where: { slug: a.slug },
      update: {},
      create: {
        slug: a.slug,
        titleAr: a.titleAr,
        titleEn: a.titleEn,
        shortDescAr: `${a.titleAr} بإشراف مدرب معتمد في دولة قطر.`,
        shortDescEn: `${a.titleEn} led by a certified coach in Qatar.`,
        fullDescAr: `${a.titleAr} برنامج تدريبي متكامل يناسب الفئة العمرية المحددة، يركز على الأساسيات والسلامة والاستمتاع بالرياضة ضمن بيئة احترافية. يتم تنفيذ البرنامج في منشأة رياضية حديثة داخل دولة قطر مع الالتزام بأعلى معايير السلامة.`,
        fullDescEn: `${a.titleEn} is a complete training program suited to the target age group, focused on fundamentals, safety, and enjoying the sport in a professional environment, delivered at a modern Qatar sports facility with full safety standards.`,
        sportId: sports.get(a.sport)!,
        trainerId: trainers.get(a.trainer)!,
        branchId: branches.get(a.branch)!,
        ageMin: a.ageMin,
        ageMax: a.ageMax,
        skillLevel: a.skillLevel,
        genderRequirement: a.genderRequirement ?? GenderRequirement.any,
        isFree: a.price === 0,
        priceAmount: a.price,
        currency: "QAR",
        capacityDefault: a.capacity,
        requirementsAr: "ملابس رياضية مناسبة، وشهادة لياقة طبية للأنشطة عالية الشدة عند الطلب.",
        requirementsEn: "Appropriate athletic wear; a medical fitness note for high-intensity sessions on request.",
        cancellationPolicyAr: "يمكن الإلغاء واسترداد كامل المبلغ حتى 48 ساعة قبل بداية الجلسة.",
        cancellationPolicyEn: "Free cancellation and full refund up to 48 hours before the session start.",
        isFeatured: true,
        status: "published",
        images: {
          create: [
            {
              url: img(a.image),
              altAr: a.titleAr,
              altEn: a.titleEn,
              width: 1200,
              height: 800,
              sortOrder: 0,
            },
          ],
        },
      },
    });

    activityIds.set(a.slug, activity.id);

    // Two sessions per activity, a week apart, so listings show real spread.
    for (let i = 0; i < 2; i++) {
      const start = new Date();
      start.setDate(start.getDate() + 7 + i * 7);
      start.setHours(17, 0, 0, 0);
      const end = new Date(start);
      end.setHours(18, 30, 0, 0);

      await prisma.session.create({
        data: {
          activityId: activity.id,
          trainerId: trainers.get(a.trainer)!,
          startAt: start,
          endAt: end,
          capacity: a.capacity,
          bookedSeats: i === 0 ? Math.floor(a.capacity * a.bookedRatio) : Math.floor(a.capacity * 0.15),
        },
      });
    }
  }

  // ── Reviews (from real completed bookings, for authentic testimonials) ─
  const reviewersData = [
    {
      email: "noor.alkhater@example.qa",
      firstName: "نور",
      lastName: "الخاطر",
      activity: "beginner-swimming-doha",
      rating: 5,
      commentAr: "ابنتي تعلمت السباحة من الصفر خلال أسابيع قليلة. المدربة منى صبورة جداً مع الأطفال والمسبح نظيف ومنظم.",
    },
    {
      email: "abdulaziz.alemadi@example.qa",
      firstName: "عبدالعزيز",
      lastName: "العمادي",
      activity: "padel-beginners-lusail",
      rating: 5,
      commentAr: "أول مرة ألعب بادل وكانت التجربة ممتازة، المدرب يوسف شرح الأساسيات بطريقة سهلة والملاعب في لوسيل من أفضل ما رأيت.",
    },
    {
      email: "hind.almarri@example.qa",
      firstName: "هند",
      lastName: "المري",
      activity: "yoga-for-women-doha",
      rating: 4,
      commentAr: "جلسات يوغا هادئة ومريحة جداً، والمكان مخصص للسيدات فقط وهذا ما كنت أبحث عنه. أتمنى إضافة مواعيد مسائية أكثر.",
    },
  ];

  for (const r of reviewersData) {
    const reviewer = await prisma.user.upsert({
      where: { email: r.email },
      update: {},
      create: {
        email: r.email,
        passwordHash: await bcrypt.hash("Customer123!", 10),
        firstName: r.firstName,
        lastName: r.lastName,
        status: "active",
        emailVerifiedAt: new Date(),
      },
    });
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: reviewer.id, roleId: customerRole.id } },
      update: {},
      create: { userId: reviewer.id, roleId: customerRole.id },
    });

    const activityId = activityIds.get(r.activity)!;
    const pastStart = new Date();
    pastStart.setDate(pastStart.getDate() - 14);
    const pastEnd = new Date(pastStart);
    pastEnd.setHours(pastEnd.getHours() + 1);

    const pastSession = await prisma.session.create({
      data: { activityId, startAt: pastStart, endAt: pastEnd, capacity: 20, bookedSeats: 1, status: "completed" },
    });

    const activity = await prisma.activity.findUniqueOrThrow({ where: { id: activityId } });
    const booking = await prisma.booking.create({
      data: {
        bookingNumber: `MID-2026-${Math.floor(100000 + Math.random() * 899999)}`,
        userId: reviewer.id,
        activityId,
        sessionId: pastSession.id,
        status: "completed",
        totalAmount: activity.priceAmount,
        currency: "QAR",
        participants: {
          create: [{ fullName: `${r.firstName} ${r.lastName}`, experienceLevel: "beginner" }],
        },
      },
    });

    await prisma.review.create({
      data: {
        userId: reviewer.id,
        activityId,
        bookingId: booking.id,
        rating: r.rating,
        comment: r.commentAr,
        status: "published",
      },
    });
  }

  // ── Coupon ───────────────────────────────────────────────────────────
  await prisma.coupon.upsert({
    where: { code: "MIDAN10" },
    update: {},
    create: {
      code: "MIDAN10",
      type: CouponType.percentage,
      value: 10,
      usageLimit: 500,
      usagePerUser: 1,
      isActive: true,
    },
  });

  // ── CMS pages ───────────────────────────────────────────────────────
  const pages = [
    {
      slug: "about",
      titleAr: "من نحن",
      titleEn: "About Us",
      contentAr:
        "ميدان منصة قطرية لحجز الدورات والأنشطة الرياضية في جميع أنحاء دولة قطر، تجمع الرياضيين والمدربين والمراكز الرياضية في مكان واحد.\n\nنؤمن بأن ممارسة الرياضة يجب أن تكون سهلة الوصول لجميع أفراد المجتمع في قطر — من الأطفال إلى كبار السن، وللمبتدئين كما للمحترفين.\n\nمن خلال ميدان، يمكنك اكتشاف الأنشطة القريبة منك في الدوحة والريان ولوسيل والوكرة والخور، ومعرفة المدربين والمواعيد والأسعار، ثم الحجز والدفع بخطوات بسيطة وآمنة.",
      contentEn:
        "MIDAN is a Qatari platform for booking sports courses and activities across the country, bringing athletes, coaches, and sports facilities together in one place.\n\nWe believe sport should be accessible to everyone in Qatar — from kids to seniors, beginners to professionals.\n\nThrough MIDAN, discover activities near you in Doha, Al Rayyan, Lusail, Al Wakrah, and Al Khor, see trainers, schedules and prices, then book and pay in a few simple, secure steps.",
    },
    {
      slug: "privacy-policy",
      titleAr: "سياسة الخصوصية",
      titleEn: "Privacy Policy",
      contentAr:
        "نلتزم في ميدان بحماية بياناتك الشخصية وجمع أقل قدر ممكن منها لتقديم خدماتنا.\n\nالبيانات التي نجمعها: الاسم، البريد الإلكتروني، رقم الهاتف، وبيانات الحجز والدفع اللازمة لإتمام العملية. لا نجمع بيانات صحية إلا عند الضرورة الفعلية لنشاط معين، وبموافقتك الصريحة.\n\nلا نقوم بتخزين بيانات بطاقات الدفع على خوادمنا — تتم معالجتها مباشرة عبر مزود دفع معتمد.\n\nيمكنك في أي وقت طلب الاطلاع على بياناتك أو تعديلها أو حذف حسابك عبر التواصل معنا.",
      contentEn:
        "MIDAN is committed to protecting your personal data and collecting only what's necessary to provide our services.\n\nData we collect: name, email, phone number, and the booking/payment data required to complete a transaction. We do not collect health data unless a specific activity genuinely requires it, and only with your explicit consent.\n\nWe never store card data on our servers — it is processed directly by a licensed payment provider.\n\nYou may request access to, correction of, or deletion of your data at any time by contacting us.",
    },
    {
      slug: "terms",
      titleAr: "الشروط والأحكام",
      titleEn: "Terms & Conditions",
      contentAr:
        "باستخدامك منصة ميدان فإنك توافق على الشروط التالية:\n\n1. يجب أن تكون المعلومات المقدمة عند التسجيل دقيقة ومحدثة.\n2. الحجز يتم تأكيده فقط بعد إتمام الدفع (للأنشطة المدفوعة) أو فور التسجيل (للأنشطة المجانية).\n3. يلتزم المستخدم بالحضور في الموعد المحدد واتباع تعليمات السلامة الخاصة بكل نشاط.\n4. تحتفظ ميدان بحق تعديل أو إلغاء أي نشاط مع إشعار المستخدمين المتأثرين.\n5. يخضع استخدام المنصة للقوانين المعمول بها في دولة قطر.",
      contentEn:
        "By using the MIDAN platform, you agree to the following:\n\n1. Information provided at sign-up must be accurate and kept up to date.\n2. A booking is confirmed only after payment (paid activities) or immediately upon registration (free activities).\n3. Users must attend at the scheduled time and follow each activity's safety instructions.\n4. MIDAN reserves the right to modify or cancel an activity, with notice to affected users.\n5. Use of the platform is subject to the applicable laws of the State of Qatar.",
    },
    {
      slug: "refund-policy",
      titleAr: "سياسة الاسترداد",
      titleEn: "Refund Policy",
      contentAr:
        "يتم استرداد المبلغ المدفوع بالكامل في حال إلغاء المنصة للنشاط لأي سبب.\n\nفي حال إلغاء المستخدم للحجز، يُطبّق الاسترداد وفق سياسة الإلغاء الخاصة بكل نشاط (تظهر في صفحة تفاصيل النشاط)، وتتم معالجة المبالغ المستردة إلى وسيلة الدفع الأصلية خلال 5–10 أيام عمل.\n\nلا يشمل الاسترداد رسوم المعاملة إن وُجدت.",
      contentEn:
        "A full refund is issued if MIDAN cancels an activity for any reason.\n\nIf a user cancels a booking, the refund follows that activity's specific cancellation policy (shown on the activity detail page), and refunds are processed to the original payment method within 5–10 business days.\n\nTransaction fees, if any, are not included in the refund.",
    },
    {
      slug: "cancellation-policy",
      titleAr: "سياسة الإلغاء",
      titleEn: "Cancellation Policy",
      contentAr:
        "بشكل عام، يمكن إلغاء الحجز واسترداد كامل المبلغ حتى 48 ساعة قبل موعد بداية الجلسة، ما لم تُذكر سياسة مختلفة في صفحة النشاط نفسه.\n\nبعد هذه المدة، قد لا يكون الاسترداد متاحاً حسب طبيعة النشاط والحجوزات المرتبطة به.\n\nفي حال إلغاء المنصة للنشاط (مثل عدم اكتمال العدد الأدنى)، يُسترد المبلغ بالكامل تلقائياً.",
      contentEn:
        "In general, a booking can be cancelled with a full refund up to 48 hours before the session start time, unless a different policy is stated on the activity's own page.\n\nAfter that window, a refund may not be available depending on the activity and its bookings.\n\nIf MIDAN cancels an activity (e.g. minimum enrollment not met), the full amount is refunded automatically.",
    },
    {
      slug: "faq",
      titleAr: "الأسئلة الشائعة",
      titleEn: "FAQ",
      contentAr:
        "كيف أحجز نشاطاً؟\nابحث عن النشاط المناسب، اختر الموعد، وأكمل التسجيل — مجاناً للأنشطة المجانية، أو عبر الدفع الآمن للأنشطة المدفوعة.\n\nهل يمكنني الحجز لطفلي؟\nنعم، يمكنك إضافة ملف لطفلك من صفحة \"أبنائي\" في حسابك ثم الحجز نيابة عنه.\n\nماذا لو كان النشاط مكتمل العدد؟\nيمكنك الانضمام لقائمة الانتظار وسيتم إشعارك فور توفر مقعد.\n\nكيف يتم تسجيل حضوري؟\nيحصل كل حجز على رمز QR فريد، يقوم المدرب بمسحه أو تسجيل حضورك يدوياً عند وصولك.",
      contentEn:
        "How do I book an activity?\nFind the right activity, choose a session, and complete registration — instantly for free activities, or via secure payment for paid ones.\n\nCan I book for my child?\nYes — add a child profile from \"My Dependents\" in your account, then book on their behalf.\n\nWhat if an activity is full?\nJoin the waitlist and you'll be notified as soon as a seat opens up.\n\nHow is my attendance recorded?\nEach booking gets a unique QR code; your trainer scans it or marks you present manually on arrival.",
    },
  ];

  for (const p of pages) {
    await prisma.page.upsert({ where: { slug: p.slug }, update: {}, create: p });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

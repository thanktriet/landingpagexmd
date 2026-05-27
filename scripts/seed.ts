/**
 * Seed dữ liệu khởi tạo:
 *  - 1 admin (từ env)
 *  - 3 category: noi-bat, ban-chay, moi
 *  - 12 vehicle (lấy từ vinfastnamthang.vn)
 *  - 2 banner hero placeholder
 *  - Setting cơ bản (hotline, address, social, SEO, tech_features...)
 *
 * Idempotent: chạy nhiều lần không sinh trùng. Giá là ước lượng — admin tự
 * cập nhật chính xác qua trang Thiết lập sau khi đăng nhập.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PLACEHOLDER = "/seed-images/placeholder.svg";

type SeedVehicle = {
  slug: string;
  name: string;
  price: bigint;
  priceRent?: bigint;
  rangeKm: number;
  topSpeed: number;
  battery: string;
  description: string;
  categories: string[]; // category slugs
  order: number;
};

const VEHICLES: SeedVehicle[] = [
  {
    slug: "vinfast-feliz-ii",
    name: "VinFast Feliz II",
    price: 29_900_000n,
    priceRent: 21_900_000n,
    rangeKm: 156,
    topSpeed: 70,
    battery: "LFP 22Ah",
    description: "Xe máy điện Feliz II thiết kế hiện đại, pin LFP an toàn, quãng đường 156km mỗi lần sạc.",
    categories: ["noi-bat", "ban-chay"],
    order: 1,
  },
  {
    slug: "vinfast-zgoo",
    name: "VinFast Zgoo",
    price: 14_900_000n,
    rangeKm: 70,
    topSpeed: 39,
    battery: "Lithium 20Ah",
    description: "Xe đạp điện Zgoo nhỏ gọn, phù hợp học sinh, sinh viên với mức giá dễ tiếp cận.",
    categories: ["ban-chay"],
    order: 2,
  },
  {
    slug: "vinfast-evo-grand-lite",
    name: "VinFast Evo Grand Lite",
    price: 22_000_000n,
    priceRent: 16_000_000n,
    rangeKm: 198,
    topSpeed: 48,
    battery: "LFP 35Ah",
    description: "Phiên bản Lite của Evo Grand, quãng đường tới 198km, tốc độ tối đa 48km/h.",
    categories: ["moi"],
    order: 3,
  },
  {
    slug: "vinfast-evo-grand",
    name: "VinFast Evo Grand",
    price: 27_900_000n,
    priceRent: 20_900_000n,
    rangeKm: 262,
    topSpeed: 70,
    battery: "LFP 35Ah dual",
    description: "Evo Grand với cặp pin kép cho quãng đường ấn tượng 262km, lý tưởng cho di chuyển dài.",
    categories: ["noi-bat", "moi"],
    order: 4,
  },
  {
    slug: "vinfast-flazz",
    name: "VinFast Flazz",
    price: 16_900_000n,
    rangeKm: 135,
    topSpeed: 39,
    battery: "Lithium 25Ah",
    description: "Flazz dáng tay ga, nhẹ nhàng, phù hợp di chuyển nội thành.",
    categories: ["ban-chay"],
    order: 5,
  },
  {
    slug: "vinfast-feliz-2025",
    name: "VinFast Feliz 2025",
    price: 32_900_000n,
    priceRent: 24_900_000n,
    rangeKm: 262,
    topSpeed: 70,
    battery: "LFP 35Ah dual",
    description: "Phiên bản 2025 nâng cấp thiết kế, quãng đường 262km, công nghệ ABS.",
    categories: ["noi-bat", "moi"],
    order: 6,
  },
  {
    slug: "vinfast-evo-lite",
    name: "VinFast Evo Lite",
    price: 13_900_000n,
    rangeKm: 80,
    topSpeed: 49,
    battery: "Lithium 20Ah",
    description: "Phiên bản giá tốt của dòng Evo, tốc độ 49km/h không cần bằng lái.",
    categories: ["ban-chay"],
    order: 7,
  },
  {
    slug: "vinfast-evo",
    name: "VinFast Evo",
    price: 21_900_000n,
    priceRent: 16_900_000n,
    rangeKm: 165,
    topSpeed: 70,
    battery: "LFP 22Ah",
    description: "Evo bản tiêu chuẩn, kết hợp sức mạnh và quãng đường ổn định.",
    categories: ["ban-chay"],
    order: 8,
  },
  {
    slug: "vinfast-viper",
    name: "VinFast Viper",
    price: 49_900_000n,
    priceRent: 39_900_000n,
    rangeKm: 156,
    topSpeed: 70,
    battery: "LFP 30Ah",
    description: "Viper thiết kế thể thao, mạnh mẽ, dành cho người yêu phong cách năng động.",
    categories: ["noi-bat", "moi"],
    order: 9,
  },
  {
    slug: "vinfast-amio",
    name: "VinFast Amio",
    price: 11_900_000n,
    rangeKm: 65,
    topSpeed: 30,
    battery: "Lithium 18Ah",
    description: "Xe đạp điện Amio cho học sinh, giá hợp lý, vận hành êm.",
    categories: ["ban-chay"],
    order: 10,
  },
  {
    slug: "vinfast-evo-grand-lite-plus",
    name: "VinFast Evo Grand Lite +1",
    price: 24_500_000n,
    priceRent: 18_500_000n,
    rangeKm: 198,
    topSpeed: 48,
    battery: "LFP 35Ah",
    description: "Phiên bản nâng cấp của Evo Grand Lite, thêm tính năng tiện nghi.",
    categories: ["moi"],
    order: 11,
  },
  {
    slug: "vinfast-evo-grand-plus",
    name: "VinFast Evo Grand +1",
    price: 30_900_000n,
    priceRent: 22_900_000n,
    rangeKm: 262,
    topSpeed: 70,
    battery: "LFP 35Ah dual",
    description: "Bản nâng cấp của Evo Grand, hệ thống phanh ABS, đèn LED full.",
    categories: ["moi", "noi-bat"],
    order: 12,
  },
];

const SETTINGS: Record<string, string> = {
  hotline: "0907 697 036",
  address: "10362 Võ Nguyên Giáp, Cần Thơ",
  working_hours: "8:00 - 20:00 hằng ngày",
  email: "info@namthang.vn",
  zalo_url: "https://zalo.me/0907697036",
  facebook_url: "https://facebook.com/vinfastnamthang",
  youtube_url: "",
  tiktok_url: "",
  map_embed: "",
  seo_title: "VinFast Nam Thắng - Đại lý xe điện VinFast tại Cần Thơ",
  seo_description:
    "Đại lý xe điện VinFast Nam Thắng tại Cần Thơ. Tư vấn, lái thử, mua xe Feliz, Evo, Viper, Flazz với ưu đãi hấp dẫn.",
  seo_og_image: "/seed-images/hero-1.svg",
  notify_email: "info@namthang.vn",
  telegram_chat_id: "",
  footer_about: "Đại lý xe điện VinFast tại Cần Thơ. Tư vấn và lái thử miễn phí.",
  tech_features: JSON.stringify([
    {
      icon: "battery",
      title: "Pin LFP an toàn",
      description: "Quãng đường tới 200km, tuổi thọ cao, không cháy nổ.",
    },
    {
      icon: "shield",
      title: "Tiêu chuẩn an toàn châu Âu",
      description: "Hệ thống phanh ABS, khung sườn cứng cáp.",
    },
    {
      icon: "zap",
      title: "Động cơ mạnh mẽ",
      description: "Tăng tốc nhanh, leo dốc tốt, vận hành êm ái.",
    },
  ]),
};

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn("⚠ SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD chưa set, bỏ qua tạo admin.");
    return;
  }
  const hash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, password: hash, name: "Quản trị viên" },
  });
  console.log(`✓ Admin: ${email}`);
}

async function seedCategories() {
  const cats = [
    { slug: "noi-bat", name: "Nổi bật", order: 1 },
    { slug: "ban-chay", name: "Bán chạy", order: 2 },
    { slug: "moi", name: "Mới ra mắt", order: 3 },
  ];
  for (const c of cats) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, order: c.order },
      create: c,
    });
  }
  console.log(`✓ ${cats.length} category`);
}

async function seedVehicles() {
  const cats = await prisma.category.findMany();
  const bySlug = new Map(cats.map((c) => [c.slug, c.id]));

  for (const v of VEHICLES) {
    const vehicle = await prisma.vehicle.upsert({
      where: { slug: v.slug },
      update: {
        name: v.name,
        price: v.price,
        priceRent: v.priceRent ?? null,
        rangeKm: v.rangeKm,
        topSpeed: v.topSpeed,
        battery: v.battery,
        description: v.description,
        thumbnail: PLACEHOLDER,
        order: v.order,
      },
      create: {
        slug: v.slug,
        name: v.name,
        price: v.price,
        priceRent: v.priceRent ?? null,
        rangeKm: v.rangeKm,
        topSpeed: v.topSpeed,
        battery: v.battery,
        description: v.description,
        thumbnail: PLACEHOLDER,
        order: v.order,
      },
    });

    // Reset categories then re-attach
    await prisma.vehicleCategory.deleteMany({ where: { vehicleId: vehicle.id } });
    for (const slug of v.categories) {
      const categoryId = bySlug.get(slug);
      if (!categoryId) continue;
      await prisma.vehicleCategory.create({
        data: { vehicleId: vehicle.id, categoryId },
      });
    }
  }
  console.log(`✓ ${VEHICLES.length} xe`);
}

async function seedBanners() {
  const banners = [
    {
      title: "Chuyển Xanh Hôm Nay - Ưu đãi đến 8%",
      image: "/seed-images/hero-1.svg",
      ctaText: "Xem chi tiết",
      ctaUrl: "/xe",
      position: "hero",
      order: 1,
    },
    {
      title: "VinFast Nam Thắng - Đại lý chính hãng",
      image: "/seed-images/hero-2.svg",
      ctaText: "Liên hệ tư vấn",
      ctaUrl: "/lien-he",
      position: "hero",
      order: 2,
    },
  ];

  // Idempotent: xóa banner hero cũ rồi tạo lại (banner không có slug unique)
  await prisma.banner.deleteMany({ where: { position: "hero" } });
  for (const b of banners) {
    await prisma.banner.create({ data: b });
  }
  console.log(`✓ ${banners.length} banner`);
}

async function seedSettings() {
  for (const [key, value] of Object.entries(SETTINGS)) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  console.log(`✓ ${Object.keys(SETTINGS).length} setting`);
}

async function main() {
  console.log("Seeding...");
  await seedAdmin();
  await seedCategories();
  await seedVehicles();
  await seedBanners();
  await seedSettings();
  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

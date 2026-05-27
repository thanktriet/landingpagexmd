import HeroSlider from "@/components/banner/HeroSlider";
import VehicleSection from "@/components/vehicle/VehicleSection";
import TechFeatures from "@/components/site/TechFeatures";
import PromoBanner from "@/components/banner/PromoBanner";
import ContactSection from "@/components/contact/ContactSection";
import { getActiveBanners, getVehiclesByCategory, getAllVehicles } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

export const revalidate = 60;

export default async function HomePage() {
  const [heroBanners, promoBanners, featured, bestSeller, latest, allVehicles, settings] =
    await Promise.all([
      getActiveBanners("hero"),
      getActiveBanners("promo"),
      getVehiclesByCategory("noi-bat", 8),
      getVehiclesByCategory("ban-chay", 8),
      getVehiclesByCategory("moi", 8),
      getAllVehicles(),
      getSettings(),
    ]);

  let techFeatures: { icon: string; title: string; description: string }[] = [];
  try {
    const raw = settings.tech_features;
    if (raw) techFeatures = JSON.parse(raw);
  } catch {
    techFeatures = [];
  }

  const vehicleOptions = allVehicles.map((v) => ({ id: v.id, name: v.name }));

  return (
    <>
      <HeroSlider
        slides={heroBanners.map((b) => ({
          id: b.id,
          title: b.title,
          image: b.image,
          ctaText: b.ctaText,
          ctaUrl: b.ctaUrl,
        }))}
      />
      <VehicleSection
        title="Sản phẩm nổi bật"
        subtitle="Những mẫu xe được khách hàng yêu thích"
        vehicles={featured}
        viewAllHref="/xe?cat=noi-bat"
      />
      <VehicleSection
        title="Bán chạy tại Cần Thơ"
        vehicles={bestSeller}
        viewAllHref="/xe?cat=ban-chay"
      />
      <VehicleSection
        title="Mới ra mắt"
        vehicles={latest}
        viewAllHref="/xe?cat=moi"
      />
      <TechFeatures features={techFeatures} />
      <PromoBanner banner={promoBanners[0] ?? null} />
      <ContactSection vehicleOptions={vehicleOptions} />
    </>
  );
}

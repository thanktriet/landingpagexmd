import ContactForm from "./ContactForm";

type Props = {
  vehicleOptions?: { id: string; name: string }[];
};

export default function ContactSection({ vehicleOptions }: Props) {
  return (
    <section id="lien-he" className="container py-12">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-2xl font-bold md:text-3xl">Đăng ký tư vấn & lái thử</h2>
        <p className="mt-2 text-sm text-ink-mute">
          Để lại thông tin, chúng tôi sẽ liên hệ trong thời gian sớm nhất.
        </p>
      </div>
      <div className="card mx-auto mt-6 max-w-3xl p-6">
        <ContactForm vehicleOptions={vehicleOptions} />
      </div>
    </section>
  );
}

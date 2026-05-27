import Link from "next/link";
import { Phone, MessageCircle } from "lucide-react";

export default function FloatingContacts() {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3">
      <Link
        href="tel:0907697036"
        aria-label="Gọi điện"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg hover:bg-brand-600"
      >
        <Phone className="h-5 w-5" />
      </Link>
      <Link
        href="https://zalo.me/0907697036"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Zalo"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500 text-white shadow-lg hover:bg-blue-600"
      >
        <MessageCircle className="h-5 w-5" />
      </Link>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(2, "Vui lòng nhập tên").max(50),
  phone: z
    .string()
    .regex(/^(0|\+84)\d{9,10}$/, "Số điện thoại không hợp lệ"),
  email: z.string().email("Email không hợp lệ").optional().or(z.literal("")),
  message: z.string().max(1000).optional(),
  vehicleId: z.string().optional(),
  source: z.enum(["contact", "test-drive"]).default("contact"),
  website: z.string().optional(), // honeypot
  agree: z.literal(true, { errorMap: () => ({ message: "Bạn cần đồng ý điều khoản" }) }),
});

type FormValues = z.infer<typeof schema>;

type Props = {
  vehicleId?: string;
  vehicleOptions?: { id: string; name: string }[];
  source?: "contact" | "test-drive";
  compact?: boolean;
};

export default function ContactForm({ vehicleId, vehicleOptions, source = "contact", compact }: Props) {
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { source, vehicleId, website: "" },
  });

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        if (res.status === 429) {
          toast.error("Bạn gửi quá nhiều lần. Thử lại sau ít phút.");
          return;
        }
        toast.error("Có lỗi xảy ra. Vui lòng thử lại.");
        return;
      }
      toast.success("Cảm ơn bạn! Chúng tôi sẽ liên hệ sớm.");
      reset();
    } catch {
      toast.error("Không kết nối được máy chủ.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      {/* Honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        {...register("website")}
        className="hidden"
        aria-hidden="true"
      />

      <div className={compact ? "grid gap-3" : "grid gap-3 md:grid-cols-2"}>
        <div>
          <label htmlFor="name" className="label">
            Họ và tên *
          </label>
          <input id="name" className="input" {...register("name")} />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="phone" className="label">
            Số điện thoại *
          </label>
          <input id="phone" className="input" {...register("phone")} />
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input id="email" type="email" className="input" {...register("email")} />
        {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
      </div>

      {vehicleOptions && vehicleOptions.length > 0 && (
        <div>
          <label htmlFor="vehicleId" className="label">
            Xe quan tâm
          </label>
          <select id="vehicleId" className="input" {...register("vehicleId")}>
            <option value="">-- Chọn xe --</option>
            {vehicleOptions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor="message" className="label">
          Lời nhắn
        </label>
        <textarea id="message" rows={3} className="input" {...register("message")} />
      </div>

      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1" {...register("agree")} />
        <span>
          Tôi đồng ý với{" "}
          <a href="/chinh-sach-bao-mat" className="text-brand-600 underline">
            Chính sách bảo mật
          </a>
          .
        </span>
      </label>
      {errors.agree && <p className="text-xs text-red-600">{errors.agree.message}</p>}

      <button type="submit" disabled={submitting} className="btn-primary w-full">
        {submitting ? "Đang gửi..." : "Gửi thông tin"}
      </button>
    </form>
  );
}

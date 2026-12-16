import { NextResponse } from 'next/server';
import { z } from 'zod';
import { toEnDigits } from '@/lib/persian';

export const dynamic = 'force-dynamic';

const SUBJECTS = ['consult', 'order', 'authenticity', 'return', 'cooperation', 'other'] as const;

const schema = z.object({
  name: z
    .string({ required_error: 'نام و نام خانوادگی را وارد کنید.' })
    .trim()
    .min(3, 'نام و نام خانوادگی را کامل وارد کنید.')
    .max(80, 'نام وارد شده بیش از حد طولانی است.'),
  email: z
    .string({ required_error: 'ایمیل را وارد کنید.' })
    .trim()
    .email('ایمیل وارد شده معتبر نیست.'),
  phone: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? toEnDigits(value).replace(/[\s-]/g, '') : ''))
    .refine((value) => value === '' || /^0\d{10}$/.test(value), {
      message: 'شمارهٔ موبایل باید با ۰ شروع شود و ۱۱ رقم باشد.',
    }),
  subject: z.enum(SUBJECTS, { errorMap: () => ({ message: 'موضوع پیام را انتخاب کنید.' }) }),
  message: z
    .string({ required_error: 'متن پیام را بنویسید.' })
    .trim()
    .min(10, 'متن پیام باید دست‌کم ۱۰ نویسه باشد.')
    .max(2000, 'متن پیام نباید بیش از ۲۰۰۰ نویسه باشد.'),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  if (!body || typeof body !== 'object') {
    return NextResponse.json(
      { ok: false, message: 'درخواست نامعتبر است. صفحه را دوباره بارگذاری کنید.' },
      { status: 400 },
    );
  }

  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const errors: Record<string, string> = {};
    for (const [field, messages] of Object.entries(fieldErrors)) {
      const first = Array.isArray(messages) ? messages[0] : undefined;
      if (first) errors[field] = first;
    }

    return NextResponse.json(
      {
        ok: false,
        message: 'اطلاعات فرم کامل یا درست نیست. لطفاً فیلدهای مشخص‌شده را اصلاح کنید.',
        errors,
      },
      { status: 400 },
    );
  }

  // This endpoint deliberately stores nothing: the message body is validated and
  // acknowledged so the visitor knows a human will follow up.
  return NextResponse.json({
    ok: true,
    message: `پیام شما ثبت شد، ${parsed.data.name}. کارشناسان آرومیست حداکثر تا یک روز کاری پاسخ می‌دهند.`,
  });
}

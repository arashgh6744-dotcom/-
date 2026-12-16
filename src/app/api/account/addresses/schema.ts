import { z } from 'zod';
import { PROVINCES } from '@/lib/labels';

export const addressSchema = z.object({
  title: z.string().trim().min(1, 'عنوان آدرس را وارد کنید.').max(40, 'عنوان بیش از حد بلند است.'),
  receiverName: z
    .string()
    .trim()
    .min(2, 'نام گیرنده باید حداقل ۲ کاراکتر باشد.')
    .max(60, 'نام گیرنده بیش از حد بلند است.'),
  phone: z.string().trim().regex(/^09\d{9}$/, 'شماره موبایل گیرنده معتبر نیست.'),
  province: z.enum(PROVINCES, { message: 'استان را انتخاب کنید.' }),
  city: z.string().trim().min(2, 'نام شهر را وارد کنید.'),
  addressLine: z.string().trim().min(5, 'نشانی باید حداقل ۵ کاراکتر باشد.'),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'کد پستی باید ۱۰ رقم باشد.'),
  buildingNo: z.union([z.string().trim().max(10, 'شماره ساختمان نامعتبر است.'), z.literal('')]).optional(),
  unit: z.union([z.string().trim().max(10, 'واحد نامعتبر است.'), z.literal('')]).optional(),
  isDefault: z.boolean().optional(),
});

export type AddressInput = z.infer<typeof addressSchema>;

export function normalizeAddress(data: AddressInput) {
  return {
    title: data.title,
    receiverName: data.receiverName,
    phone: data.phone,
    province: data.province,
    city: data.city,
    addressLine: data.addressLine,
    postalCode: data.postalCode,
    buildingNo: data.buildingNo ? data.buildingNo : null,
    unit: data.unit ? data.unit : null,
  };
}

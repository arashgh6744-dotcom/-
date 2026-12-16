import { redirect } from 'next/navigation';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { BannerManager, SectionManager } from '@/components/admin/ContentManagers';

export const dynamic = 'force-dynamic';

export default async function AdminContentPage() {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  const [banners, sections] = await Promise.all([
    prisma.banner.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.homepageSection.findMany({ orderBy: { sortOrder: 'asc' } }),
  ]);

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-brand-ink md:text-2xl">محتوای صفحه اصلی</h1>
      <BannerManager
        banners={banners.map((b) => ({
          id: b.id,
          title: b.title,
          subtitle: b.subtitle,
          badge: b.badge,
          ctaLabel: b.ctaLabel,
          ctaUrl: b.ctaUrl,
          imageUrl: b.imageUrl,
          imageMobile: b.imageMobile,
          tone: b.tone,
          sortOrder: b.sortOrder,
          isActive: b.isActive,
        }))}
      />
      <SectionManager
        sections={sections.map((s) => ({
          id: s.id,
          key: s.key,
          title: s.title,
          subtitle: s.subtitle,
          isActive: s.isActive,
          sortOrder: s.sortOrder,
        }))}
      />
    </div>
  );
}
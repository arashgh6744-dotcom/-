import { redirect } from 'next/navigation';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ArticleManager } from '@/components/admin/ArticleManager';

export const dynamic = 'force-dynamic';

export default async function AdminArticlesPage() {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  const [articles, categories] = await Promise.all([
    prisma.article.findMany({
      orderBy: { publishedAt: 'desc' },
      include: { category: { select: { nameFa: true } } },
    }),
    prisma.articleCategory.findMany({ orderBy: { nameFa: 'asc' } }),
  ]);

  return (
    <ArticleManager
      articles={articles.map((a) => ({
        id: a.id,
        slug: a.slug,
        titleFa: a.titleFa,
        titleEn: a.titleEn,
        excerpt: a.excerpt,
        body: a.body,
        author: a.author,
        readingTime: a.readingTime,
        categoryId: a.categoryId,
        categoryName: a.category?.nameFa ?? null,
        isPublished: a.isPublished,
        publishedAt: a.publishedAt.toISOString(),
      }))}
      categories={categories}
    />
  );
}
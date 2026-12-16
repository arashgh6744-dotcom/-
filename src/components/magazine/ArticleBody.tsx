import { Fragment } from 'react';
import { cn } from '@/lib/utils';
import { parseArticleBody } from './article-markdown';

function renderInline(text: string, keyPrefix: string) {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter((part) => part !== '')
    .map((part, index) =>
      part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
        <strong key={`${keyPrefix}-b-${index}`} className="font-bold text-brand-ink">
          {part.slice(2, -2)}
        </strong>
      ) : (
        <Fragment key={`${keyPrefix}-t-${index}`}>{part}</Fragment>
      ),
    );
}

/**
 * Renders an article body into semantic HTML. First paragraph gets a slightly
 * larger editorial lead style, tables stay readable on a 375px screen.
 */
export function ArticleBody({ body, className }: { body: string; className?: string }) {
  const blocks = parseArticleBody(body);
  const firstParagraph = blocks.findIndex((block) => block.type === 'p');

  if (!blocks.length) {
    return (
      <div className={cn('rounded-2xl border border-dashed border-brand-line bg-white p-6 text-center text-[13px] text-brand-muted', className)}>
        متن این مقاله به‌زودی تکمیل می‌شود.
      </div>
    );
  }

  return (
    <div className={cn('prose-fa max-w-none', className)}>
      {blocks.map((block, index) => {
        if (block.type === 'h2') {
          return (
            <h2
              key={`h2-${index}`}
              id={block.id}
              className="scroll-mt-28 text-[17px] font-bold leading-8 text-brand-ink md:text-[19px]"
            >
              {block.text}
            </h2>
          );
        }

        if (block.type === 'h3') {
          return (
            <h3 key={`h3-${index}`} className="scroll-mt-28 text-[14.5px] font-bold leading-7 text-brand-ink">
              {block.text}
            </h3>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={`ul-${index}`} className="my-4 space-y-2 ps-5 text-[13px] leading-8 text-[#444]">
              {block.items.map((item, itemIndex) => (
                <li key={`li-${itemIndex}`} className="marker:text-brand-gold">
                  {renderInline(item, `li-${index}-${itemIndex}`)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'table') {
          return (
            <div key={`tb-${index}`} className="my-5 w-full overflow-x-auto rounded-2xl border border-brand-line bg-white">
              <table className="w-full min-w-[320px] border-collapse text-[12.5px]">
                <thead>
                  <tr className="bg-[#FBF7F0]">
                    {block.head.map((cell, cellIndex) => (
                      <th
                        key={`th-${cellIndex}`}
                        className="border-b border-brand-line px-3 py-2.5 text-start font-bold text-brand-ink"
                      >
                        {renderInline(cell, `th-${index}-${cellIndex}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, rowIndex) => (
                    <tr key={`tr-${rowIndex}`} className="even:bg-[#FCFBF8]">
                      {row.map((cell, cellIndex) => (
                        <td
                          key={`td-${cellIndex}`}
                          className="border-b border-brand-line/70 px-3 py-2.5 align-top text-[#444]"
                        >
                          {renderInline(cell, `td-${index}-${rowIndex}-${cellIndex}`)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        const isLead = index === firstParagraph;
        return (
          <p
            key={`p-${index}`}
            className={cn(
              'my-3.5 text-[13px] leading-8 text-[#444]',
              isLead && 'text-[14px] leading-9 text-[#333] md:text-[15px]',
            )}
          >
            {renderInline(block.text, `p-${index}`)}
          </p>
        );
      })}
    </div>
  );
}

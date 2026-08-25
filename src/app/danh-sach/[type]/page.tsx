'use client';

import { useParams } from 'next/navigation';
import { ListBrowser } from '@/components/list/ListBrowser';
import { EmptyState } from '@/components/ui/Feedback';
import { LIST_TYPE_META, getListByType } from '@/lib/kkphim';
import type { ListType } from '@/lib/types';

export default function ListTypePage() {
  const { type } = useParams<{ type: string }>();
  const meta = LIST_TYPE_META[type as ListType];

  if (!meta) {
    return (
      <div className="py-10">
        <EmptyState title="Danh mục không tồn tại" description="Danh mục phim này không có trong thư viện." />
      </div>
    );
  }

  return (
    <ListBrowser
      key={type}
      title={meta.title}
      subtitle={`Khám phá ${meta.title.toLowerCase()} mới nhất với đầy đủ bộ lọc thể loại, quốc gia, năm và âm thanh.`}
      basePath={`/danh-sach/${type}`}
      loaderId={type}
      loader={(p) => getListByType(type as ListType, p)}
      enable={{ category: true, country: true, year: true, audio: true }}
    />
  );
}

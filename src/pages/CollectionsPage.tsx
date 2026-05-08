import { CollectionCard } from '../components/CollectionCard';
import { PageHeader } from '../components/PageHeader';
import { mockCollections } from '../data/mock-data';

export function CollectionsPage() {
  return (
    <div className="page page--collections">
      <PageHeader
        title="收藏"
        subtitle="管理你的内容归档"
        trailing="12 个收藏夹"
      />

      <section className="collections-summary">
        <div className="collections-summary__card">
          <strong>东京</strong>
          <span>最近 12 天持续升温</span>
        </div>
        <div className="collections-summary__card">
          <strong>默认收藏夹</strong>
          <span>7 篇待整理内容</span>
        </div>
      </section>

      <section className="collections-list" aria-label="收藏夹列表">
        {mockCollections.map((collection) => (
          <CollectionCard key={collection.id} collection={collection} />
        ))}
      </section>
    </div>
  );
}

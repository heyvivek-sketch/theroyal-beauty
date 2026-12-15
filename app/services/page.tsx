
import Link from 'next/link';
import { db } from '@/lib/db';
import AddToCartButton from '@/components/AddToCartButton';

export const dynamic = 'force-dynamic';

export default async function Services({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const p = await searchParams;

  const services = await db.service.findMany({
    where: {
      active: true,
      ...(p.category
        ? { category: { slug: p.category } }
        : {}),
    },
    include: {
      category: true,
    },
    orderBy: [
      { category: { sortOrder: 'asc' } },
      { sortOrder: 'asc' },
    ],
  });

  const groups = Array.from(
    new Set(services.map((s) => s.category.slug))
  ).map((slug) => ({
    category: services.find(
      (s) => s.category.slug === slug
    )!.category,
    items: services.filter(
      (s) => s.category.slug === slug
    ),
  }));

  return (
    <main className="section">
      <div className="container">
        <div className="eyebrow">
          THE ROYAL BEAUTY · SERVICE MENU
        </div>

        <h1>Beauty services & price list</h1>

        <p className="muted">
          Explore our complete service menu. Every price and
          duration is shown clearly before you book.
        </p>

        {groups.map((group) => (
          <section
            className="service-menu-group"
            key={group.category.id}
          >
            <div className="service-menu-heading">
              <div>
                <span className="eyebrow">
                  THE ROYAL BEAUTY
                </span>
                <h2>{group.category.name}</h2>
              </div>

              <span>{group.items.length} services</span>
            </div>

            <div className="cards">
              {group.items.map((s) => {
                const image = s.image ?? undefined;

                return (
                  <article
                    className="card service-list-card"
                    key={s.id}
                  >
                    <Link
                      href={`/services/${s.slug}`}
                      className="service-card-link"
                    >
                      {image && (
                        <div className="card-img">
                          <img
                            src={image}
                            alt={s.name}
                          />
                        </div>
                      )}

                      <div className="meta">
                        {s.category.name}
                      </div>

                      <h3>{s.name}</h3>

                      {s.description && (
                        <p className="muted">
                          {s.description}
                        </p>
                      )}

                      <div className="service-bottom">
                        <div>
                          <div className="price">
                            ₹{s.price.toLocaleString('en-IN')}
                          </div>

                          <div className="meta">
                            {s.duration
                              ? `${s.duration} mins`
                              : 'Duration not listed'}
                            {s.steps
                              ? ` · ${s.steps} steps`
                              : ''}
                            {' · At home'}
                          </div>
                        </div>

                        <span
                          className="service-arrow"
                          aria-hidden="true"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            width="18"
                            height="18"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M5 12H18"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                            />
                            <path
                              d="M13 7L18 12L13 17"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      </div>
                    </Link>

                    <AddToCartButton
                      service={{
                        id: s.id,
                        name: s.name,
                        price: s.price,
                        duration: s.duration,
                        image,
                      }}
                    />
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}

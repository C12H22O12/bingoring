import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { allFacts, findStadium } from '../../app/content';
import { NotFound } from '../../components/NotFound';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import type { Category } from '../../domain/content';
import { t } from '../../locales';
import { REPORT_FORM_URL } from '../settings/report';

export function CategoryScreen() {
  const { stadiumId, category } = useParams();
  const stadium = findStadium(stadiumId);
  const [zone, setZone] = useState<string | null>(null);
  const facts = allFacts.filter((fact) => fact.stadiumId === stadiumId && fact.category === category);
  if (!stadium || facts.length === 0) return <NotFound />;
  const zones = [...new Set(facts.map((fact) => fact.zone))];
  const count = (value: string | null) => facts.filter((fact) => value === null || fact.zone === value).length;
  const title = t(`category.${category as Category}`);
  return (
    <Screen title={`${stadium.shortName} ${title}`} header={<TopBar title={title} subtitle={stadium.name} backTo={`/stadiums/${stadium.id}`} />}>
      {zones.length > 1 && (
        <div className="flex flex-none gap-2 overflow-x-auto border-b border-line px-5 pt-1 pb-3">
          {[null, ...zones].map((value) => (
            <button
              key={value ?? 'all'}
              type="button"
              aria-pressed={zone === value}
              onClick={() => setZone(value)}
              className="flex min-h-11 flex-none items-center gap-2 rounded-full bg-fill-subtle px-4 text-caption font-medium aria-pressed:bg-fill aria-pressed:font-bold aria-pressed:text-on-fill"
            >
              {value ?? t('category.all')} <span className="num opacity-75">{count(value)}</span>
            </button>
          ))}
        </div>
      )}
      <ul>
        {facts.filter((fact) => zone === null || fact.zone === zone).map((fact) => (
          <li key={fact.id} className="border-b border-line px-5 py-4">
            <h2 className="font-bold">{fact.title}</h2>
            <p className="text-caption">{fact.description}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-caption text-ink-muted">
              {t('category.source', { source: fact.source.label, date: fact.checkedAt.replaceAll('-', '.') })}
              {REPORT_FORM_URL && <Link to="/my/suggest" className="inline-flex min-h-8 items-center underline underline-offset-3">{t('category.wrong')}</Link>}
            </p>
          </li>
        ))}
      </ul>
    </Screen>
  );
}

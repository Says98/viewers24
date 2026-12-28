import React, { useCallback } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { PageBanner } from '../components/website/PageBanner';
import { UpcomingEvents } from '../components/website/UpcomingEvents';

export const ArchivesPage = () => {
  const { registeredUser, openRegistration } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, Number(searchParams.get('page') || 1));

  const handlePageChange = useCallback((nextPage) => {
    const next = new URLSearchParams(searchParams);

    if (!nextPage || nextPage <= 1) {
      next.delete('page');
    } else {
      next.set('page', String(nextPage));
    }

    setSearchParams(next);
  }, [searchParams, setSearchParams]);

  return (
    <main className="flex-1">
      <PageBanner
        badge="Past Events"
        title="Shows Worth Remembering"
      >
        <div className="mt-3">
          <Link
            to="/events"
            className="inline-flex items-center gap-2 text-sm font-bold text-gold-700 hover:text-gold-800 transition-colors"
          >
            <CalendarDays className="h-4 w-4" />
            View upcoming events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </PageBanner>

      <UpcomingEvents
        onRegisterClick={openRegistration}
        registeredUser={registeredUser}
        showHeader={false}
        paginate
        page={page}
        limit={12}
        status="past"
        onPageChange={handlePageChange}
      />
    </main>
  );
};

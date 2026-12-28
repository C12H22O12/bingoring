import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';

/** Which sheet is open lives in history, so the phone's back button closes it. */
export function useSheet() {
  const navigate = useNavigate();
  const { pathname, search, state } = useLocation();
  const sheet = (state as { sheet?: string } | null)?.sheet;
  const here = pathname + search;
  return {
    sheet,
    open: useCallback((name: string) => void navigate(here, { state: { sheet: name } }), [navigate, here]),
    close: useCallback(() => void navigate(-1), [navigate]),
  };
}

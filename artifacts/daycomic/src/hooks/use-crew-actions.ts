import { useQueryClient } from '@tanstack/react-query';
import {
  getGetCrewQueryKey,
  getGetDemoQueryKey,
  useAddComment,
  useAddPanel,
  useReactToPanel,
  useUpdatePanel,
  type Crew,
  type Panel,
} from '@workspace/api-client-react';

export function useCrewActions(code: string) {
  const qc = useQueryClient();
  const refresh = () => Promise.all([
    qc.invalidateQueries({ queryKey: getGetCrewQueryKey(code) }),
    qc.invalidateQueries({ queryKey: getGetDemoQueryKey() }),
  ]);
  const opts = { mutation: { onSuccess: refresh } };
  return {
    addPanel: useAddPanel({ mutation: {
      onSuccess: async (panel: Panel) => {
        // Show the server-confirmed panel immediately, without waiting for polling.
        qc.setQueryData<Crew>(getGetCrewQueryKey(code), crew => {
          if (!crew || crew.date !== panel.date || crew.panels.some(p => p.id === panel.id)) return crew;
          return {
            ...crew,
            panels: [...crew.panels, panel],
            summary: { ...crew.summary, total: crew.summary.total + 1 },
          };
        });
        await refresh();
      },
    } }),
    updatePanel: useUpdatePanel(opts),
    react: useReactToPanel(opts),
    comment: useAddComment(opts),
  };
}

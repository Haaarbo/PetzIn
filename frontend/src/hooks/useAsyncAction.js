import { useCallback, useState } from 'react';

// run() devolve { ok, value }; se falhar, o erro fica em `error`
export function useAsyncAction(action) {
  const [state, setState] = useState({ pending: false, error: null });

  const run = useCallback(
    async (...args) => {
      setState({ pending: true, error: null });
      try {
        const value = await action(...args);
        setState({ pending: false, error: null });
        return { ok: true, value };
      } catch (error) {
        setState({ pending: false, error });
        return { ok: false };
      }
    },
    [action],
  );

  const reset = useCallback(() => setState({ pending: false, error: null }), []);

  return { run, reset, pending: state.pending, error: state.error };
}

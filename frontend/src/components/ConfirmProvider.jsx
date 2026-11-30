import { useCallback, useRef, useState } from 'react';
import { ConfirmContext } from '../hooks/useConfirm.js';
import ConfirmDialog from './ConfirmDialog.jsx';

export default function ConfirmProvider({ children }) {
  const [request, setRequest] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback((options) => {
    resolver.current?.(false);

    return new Promise((resolve) => {
      resolver.current = resolve;
      setRequest(options);
    });
  }, []);

  const answer = useCallback((result) => {
    resolver.current?.(result);
    resolver.current = null;
    setRequest(null);
  }, []);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <ConfirmDialog request={request} onAnswer={answer} />
    </ConfirmContext.Provider>
  );
}

export default function Alert({ variant = 'error', children }) {
  return (
    <div className={`alert alert--${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}

export function ErrorSummary({ error }) {
  if (!error) return null;

  const messages = Object.entries(error.fieldErrors ?? {});

  return (
    <Alert>
      <strong>{error.message}</strong>
      {messages.length > 0 && (
        <ul>
          {messages.map(([field, message]) => (
            <li key={field}>{message}</li>
          ))}
        </ul>
      )}
    </Alert>
  );
}

export function ProblemList({ problems }) {
  if (problems.length === 0) return null;

  return (
    <Alert>
      <ul>
        {problems.map((problem) => (
          <li key={problem}>{problem}</li>
        ))}
      </ul>
    </Alert>
  );
}

const ValidationMessage = ({ error, success, className = '' }) => {
  if (!error && !success) return null;

  const isError = !!error;
  const message = error || success;

  return (
    <div className={`text-sm mt-2 ${isError ? 'text-red-600' : 'text-green-600'} ${className}`}>
      {message}
    </div>
  );
};

export default ValidationMessage;
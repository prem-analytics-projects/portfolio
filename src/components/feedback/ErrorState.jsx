import { FiAlertTriangle } from 'react-icons/fi';
import EmptyState from '../common/EmptyState/EmptyState';
import Button from '../common/Button/Button';

export default function ErrorState({ message, onRetry }) {
  return (
    <EmptyState
      icon={<FiAlertTriangle />}
      title="Could not load this"
      text={message}
      action={onRetry && <Button variant="ghost" size="sm" onClick={onRetry}>Try again</Button>}
    />
  );
}

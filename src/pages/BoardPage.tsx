import { TokyoWorkspace } from '../components/TokyoWorkspace';

interface BoardPageProps {
  onBack: () => void;
}

export function BoardPage({ onBack }: BoardPageProps) {
  return <TokyoWorkspace onBack={onBack} />;
}

import { ArrowUp, Loader2, Mic } from 'lucide-react';

interface WhiteboardInputProps {
  value: string;
  isLoading: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function WhiteboardInput({ value, isLoading, onChange, onSubmit }: WhiteboardInputProps) {
  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        backgroundColor: 'rgba(243, 244, 246, 0.8)',
        borderRadius: '1.375rem',
        padding: '0 1rem',
        height: '3rem',
        border: '1px solid transparent',
        transition: 'all 0.2s',
        marginBottom: '1rem',
      }}
    >
      <Mic size={20} style={{ color: '#9ca3af', marginRight: '0.5rem' }} />
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            onSubmit();
          }
        }}
        disabled={isLoading}
        placeholder="继续追问路线、避开人流或直接让 AI 安排行程..."
        style={{
          background: 'transparent',
          fontSize: '0.8125rem',
          width: '100%',
          outline: 'none',
          border: 'none',
          color: '#1f2937',
          fontWeight: 'bold',
        }}
      />
      <button
        type="button"
        onClick={onSubmit}
        disabled={!value.trim() || isLoading}
        style={{
          marginLeft: '0.5rem',
          width: '2rem',
          height: '2rem',
          borderRadius: '0.75rem',
          border: 'none',
          transition: 'all 0.2s',
          backgroundColor: value.trim() && !isLoading ? '#ff2442' : '#d1d5db',
          boxShadow: value.trim() && !isLoading ? '0 10px 15px -3px rgba(254, 202, 202, 0.5)' : 'none',
          opacity: value.trim() || isLoading ? 1 : 0.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {isLoading ? <Loader2 size={14} className="animate-spin-slow" color="white" /> : <ArrowUp size={16} color="white" />}
      </button>
    </div>
  );
}

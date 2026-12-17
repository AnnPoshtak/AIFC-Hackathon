import { ArrowRight } from 'lucide-react';

export const SubmitBar = ({ isFormValid, onSubmit }) => (
  <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/90 px-5 py-4 backdrop-blur-lg">
    <div className="mx-auto max-w-lg">
      <button
        type="button"
        disabled={!isFormValid}
        onClick={onSubmit}
        className="btn-primary w-full py-4 text-base active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span>Згенерувати квест</span>
        <ArrowRight className="h-5 w-5" />
      </button>
    </div>
  </div>
);

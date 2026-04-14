type ProgressBarProps = {
  value: number;
};

export function ProgressBar({ value }: ProgressBarProps) {
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-black/10">
      <div
        className="h-full rounded-full bg-gradient-to-r from-gold via-coral to-teal transition-all duration-500"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

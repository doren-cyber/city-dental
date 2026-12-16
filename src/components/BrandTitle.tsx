interface BrandTitleProps {
  text: string;
  showMeiteiMayek?: boolean;
  className?: string;
}

export function BrandTitle({ text, showMeiteiMayek = false, className = '' }: BrandTitleProps) {
  const normalized = text.replace(/Shija\s+City/g, 'ShijaCity');
  const match = normalized.match(/^(.*?)(Shija)(City)(.*)$/);

  const renderWordmark = (extraClass = '') =>
    match ? (
      <span className={`font-['Arial',Helvetica,sans-serif] font-bold tracking-tight ${extraClass}`}>
        {match[1] && <span className="not-italic text-[#882122]">{match[1]}</span>}
        <span className="italic text-[#882122]">{match[2]}</span>
        <span className="not-italic text-[#0865C5]">{match[3]}</span>
        {match[4] && <span className="not-italic text-[#882122]">{match[4]}</span>}
      </span>
    ) : (
      <span className={`font-['Arial',Helvetica,sans-serif] font-bold ${extraClass}`}>{text}</span>
    );

  if (!showMeiteiMayek) {
    return renderWordmark(className);
  }

  return (
    <span className={`inline-flex flex-col items-end w-fit ${className}`}>
      <img
        src="/assets/clinic/meitei-mayek-shijacity.png"
        alt="ShijaCity Dental Hospital in Meitei Mayek"
        className="h-[0.78em] w-auto max-w-full object-contain mb-[0.14em] select-none"
      />
      <span className="leading-none whitespace-nowrap">{renderWordmark()}</span>
    </span>
  );
}

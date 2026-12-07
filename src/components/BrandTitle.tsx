interface BrandTitleProps {
  text: string;
}

export function BrandTitle({ text }: BrandTitleProps) {
  const parts = text.split(/(City)/);

  return (
    <>
      {parts.map((part, index) =>
        part === 'City' ? (
          <span key={index}>
            <span className="text-[#0865C5]">C</span>ity
          </span>
        ) : (
          <span key={index}>{part}</span>
        )
      )}
    </>
  );
}

export default function SectionHeading({ children, className = "" }) {
  return (
    <h2 className={`ui-heading ${className}`.trim()} data-v="1">
      {children}
    </h2>
  );
}

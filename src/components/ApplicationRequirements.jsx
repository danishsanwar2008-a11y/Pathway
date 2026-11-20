// What an EC's application asks for (essay, letters, transcript, fees...), from the
// database's `prerequisites` column. The first item is always the essay line.
// Items written "Label: details" show the label in medium weight.
export default function ApplicationRequirements({ items, compact = false }) {
  if (!items?.length) return null;
  const text = compact ? "text-sm" : "text-[15px]";
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((item) => {
        const split = item.indexOf(": ");
        const label = split > 0 && split < 24 ? item.slice(0, split) : null;
        return (
          <li key={item} className={`py-2.5 ${text} leading-snug break-words`}>
            {label ? (
              <>
                <span className="font-medium">{label}:</span> {item.slice(split + 2)}
              </>
            ) : (
              item
            )}
          </li>
        );
      })}
    </ul>
  );
}

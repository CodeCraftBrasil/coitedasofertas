import { CATEGORIES } from "@/lib/categories";
import { CategoryChip } from "./CategoryChip";

export function CategoryPicks({
  value,
  onChange,
}: {
  value: string[];
  onChange: (value: string[]) => void;
}) {
  function toggle(category: string) {
    if (value.includes(category)) {
      onChange(value.filter((item) => item !== category));
      return;
    }
    onChange([...value, category]);
  }

  return (
    <div className="chip-row flex flex-wrap gap-2">
      {CATEGORIES.map((category) => (
        <CategoryChip
          key={category}
          label={category}
          active={value.includes(category)}
          onClick={() => toggle(category)}
        />
      ))}
    </div>
  );
}

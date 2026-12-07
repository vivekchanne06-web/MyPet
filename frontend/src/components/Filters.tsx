import { fields, type Key, type Preferences } from "../services/api";
type Props = {
  value: Preferences;
  onChange: (v: Preferences) => void;
  keys?: Key[];
};
export default function Filters({
  value,
  onChange,
  keys = Object.keys(fields) as Key[],
}: Props) {
  return (
    <div className="filters">
      {keys.map((key) => {
        const [label, options] = fields[key];
        const current = value[key];
        return (
          <label key={key}>
            {label}
            <select
              value={current === undefined ? "" : String(current)}
              onChange={(e) => {
                const next = { ...value };
                if (!e.target.value) delete next[key];
                else
                  next[key] = key.endsWith("Friendly")
                    ? e.target.value === "true"
                    : e.target.value;
                onChange(next);
              }}
            >
              <option value="">No preference</option>
              {options.map((opt) => (
                <option
                  key={opt}
                  value={key.endsWith("Friendly") ? String(opt === "Yes") : opt}
                >
                  {opt}
                </option>
              ))}
            </select>
          </label>
        );
      })}
    </div>
  );
}

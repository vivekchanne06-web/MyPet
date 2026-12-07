import { useEffect, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import {
  listPets,
  fields,
  type Key,
  type Preferences,
  type Pet,
} from "../services/api";
import Filters from "../components/Filters";
import { PetCard } from "../components/PetCard";
const categories: Record<string, string[]> = {
  "All pets": [],
  Dogs: ["Dog"],
  Cats: ["Cat"],
  Birds: ["Bird"],
  Fish: ["Fish"],
  Rabbits: ["Rabbit"],
  "Small animals": ["Guinea Pig", "Hamster"],
};
export default function Explore({
  onOpen,
  revision,
}: {
  revision: number;
  onOpen: (pet: Pet) => void;
}) {
  const [catalog, setCatalog] = useState<Pet[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    listPets(controller.signal)
      .then((pets) => {
        if (!controller.signal.aborted) {
          setCatalog(pets);
          setStatus("ready");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [revision, retry]);
  const [category, setCategory] = useState("All pets"),
    [search, setSearch] = useState(""),
    [prefs, setPrefs] = useState<Preferences>({});
  const [limit, setLimit] = useState(12);
  const pets = catalog.filter(
    (p) =>
      (!categories[category].length ||
        categories[category].includes(p.species)) &&
      p.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      Object.entries(prefs).every(([key, v]) =>
        key === "climate"
          ? p.climateSuitability.includes(String(v))
          : p[key as Exclude<Key, "climate">] === v
      )
  );
  return (
    <section id="explore">
      <h2>Explore the pet collection.</h2>
      <p>Browse profiles and get to know each animal’s everyday needs.</p>
      <div className="tabs">
        {Object.keys(categories).map((c) => (
          <button
            key={c}
            aria-pressed={c === category}
            onClick={() => {
              setCategory(c);
              setLimit(12);
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="search">
        <Search size={18} />
        <input
          aria-label="Search pets by name"
          placeholder="Search pets by name"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setLimit(12);
          }}
        />
      </div>
      <details>
        <summary>
          <SlidersHorizontal size={16} /> Filter collection
        </summary>
        <Filters
          value={prefs}
          onChange={(v) => {
            setPrefs(v);
            setLimit(12);
          }}
          keys={(Object.keys(fields) as Key[]).filter((k) => k !== "species")}
        />
      </details>
      <div className="status">
        {status === "ready" && <span>{pets.length} pets</span>}
        <button
          className="text-btn"
          onClick={() => {
            setSearch("");
            setCategory("All pets");
            setPrefs({});
            setLimit(12);
          }}
        >
          Clear filters
        </button>
      </div>
      {status === "loading" ? (
        <div className="grid" aria-label="Loading catalog">
          {[1, 2, 3].map((i) => (
            <div className="skeleton" key={i} />
          ))}
        </div>
      ) : status === "error" ? (
        <div className="empty" role="alert">
          The catalog couldn’t load.{" "}
          <button
            onClick={() => {
              setStatus("loading");
              setRetry((v) => v + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : pets.length ? (
        <div className="grid">
          {pets.slice(0, limit).map((p) => (
            <PetCard key={p._id} pet={p} onOpen={() => onOpen(p)} />
          ))}
        </div>
      ) : (
        <div className="empty">
          {catalog.length
            ? "No pets match these filters."
            : "The collection is empty. Find a match to discover pets."}
        </div>
      )}
      {pets.length > limit && (
        <button className="secondary" onClick={() => setLimit(limit + 12)}>
          Load more pets
        </button>
      )}
    </section>
  );
}

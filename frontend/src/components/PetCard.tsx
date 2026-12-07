import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X, PawPrint } from "lucide-react";
import { photo, fields, type Pet, type Match, type Key } from "../services/api";
export function AnimalImage({ pet }: { pet: Pet }) {
  const [failed, setFailed] = useState<string[]>([]);
  const existing =
    pet.image && /^https?:\/\//i.test(pet.image) && !failed.includes(pet.image)
      ? pet.image
      : "";
  const source = existing || photo(pet.species);
  return (
    <div className="animal-image">
      {failed.includes(source) ? (
        <div className="photo-fallback">
          <PawPrint />
          {pet.species}
        </div>
      ) : (
        <img
          src={source}
          loading="lazy"
          alt={existing ? pet.name : pet.species + " species portrait"}
          onError={() => setFailed((prev) => [...prev, source])}
        />
      )}
      {!existing && <small>Species portrait</small>}
    </div>
  );
}
type Props = { pet: Pet; match?: Match };
export function PetCard({
  pet,
  match,
  onOpen,
  best,
}: { best?: boolean; onOpen: () => void } & Props) {
  return (
    <article className="pet-card">
      <AnimalImage pet={pet} />
      <div className="card-body">
        <div className="eyeline">
          {pet.species}
          {match && (
            <b>
              {best ? "Best match · " : ""}
              {match.compatibilityScore}%
            </b>
          )}
        </div>
        <h3>
          <button className="card-link" onClick={onOpen}>
            {pet.name}
          </button>
        </h3>
        <p>{pet.description}</p>
        <div className="tags">
          <span>{pet.size}</span>
          <span>{pet.activityLevel} activity</span>
          <span>{pet.maintenanceLevel} care</span>
        </div>
        {match && (
          <>
            <p>{match.aiExplanation}</p>
            <Notes values={match.advantages} title="Advantages" />
            <Notes values={match.challenges} title="Challenges" />
          </>
        )}
        {pet.source === "AI" && !pet.isVerified && (
          <small>AI profile · awaiting review</small>
        )}
        <button onClick={onOpen} className="text-btn">
          View details <ArrowUpRight size={16} />
        </button>
      </div>
    </article>
  );
}
function Notes({ title, values }: { title: string; values: string[] }) {
  return (
    values.length > 0 && (
      <div className="notes">
        <strong>{title}</strong>
        <ul>
          {values.map((v, i) => (
            <li key={i}>{v}</li>
          ))}
        </ul>
      </div>
    )
  );
}
export function Details({
  pet,
  match,
  onClose,
}: Props & { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="pet-name"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="modal-body">
        <button
          className="close"
          autoFocus
          onClick={onClose}
          aria-label="Close details"
        >
          <X />
        </button>
        <AnimalImage pet={pet} />
        <div className="card-body">
          <small>
            {pet.species}{" "}
            {pet.source === "AI" && !pet.isVerified
              ? "· AI profile awaiting review"
              : ""}
          </small>
          <h2 id="pet-name">{pet.name}</h2>
          <p>{pet.description}</p>
          <dl>
            {[
              ...Object.entries(fields)
                .filter(([k]) => k !== "climate")
                .map(([k, [label]]) => [
                  label,
                  pet[k as Exclude<Key, "climate">],
                ]),
              ["Climate", pet.climateSuitability.join(", ")],
              ["Color", pet.color],
              ["Estimated lifespan", pet.lifeSpan + " years"],
            ].map(([label, v]) => (
              <div key={String(label)}>
                <dt>{label}</dt>
                <dd>{typeof v === "boolean" ? (v ? "Yes" : "No") : v}</dd>
              </div>
            ))}
          </dl>
          {match && (
            <>
              <h3>{match.compatibilityScore}% match</h3>
              <p>
                {match.explanationSource === "AI"
                  ? "AI explanation"
                  : "Preference summary"}{" "}
                · {match.aiExplanation}
              </p>
              <Notes title="Reasons" values={match.reasons} />
              <Notes title="Concerns" values={match.concerns} />
              <Notes title="Challenges" values={match.challenges} />
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}

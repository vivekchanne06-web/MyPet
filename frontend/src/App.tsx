import { useState } from "react";
import { ArrowRight, PawPrint, Sparkles, Compass } from "lucide-react";
import axios from "axios";
import Filters from "./components/Filters";
import { Details, PetCard } from "./components/PetCard";
import Explore from "./features/Explore";
import {
  photo,
  recommend,
  type Analysis,
  type Match,
  type Pet,
  type Preferences,
} from "./services/api";
function Brand() {
  return (
    <a href="#home" className="brand">
      <PawPrint aria-hidden="true" />
      myPet
    </a>
  );
}
export default function App() {
  const [prefs, setPrefs] = useState<Preferences>({});
  const [detail, setDetail] = useState<{ pet: Pet; match?: Match } | null>(
    null
  );
  const [result, setResult] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const count = Object.keys(prefs).length;
  function change(next: Preferences) {
    setPrefs(next);
    setResult(null);
    setError("");
  }
  async function findMatches() {
    setLoading(true);
    setError("");
    try {
      setResult(await recommend(prefs));
      setRevision((v) => v + 1);
    } catch (error) {
      setError(
        axios.isAxiosError(error) && error.response?.status === 429
          ? "Request limit reached. Try again in a minute."
          : "Couldn�t load your matches. Try generating recommendations again."
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <>
      <header id="home">
        <nav>
          <Brand />
          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#find">Find my pet</a>
            <a href="#explore">Explore pets</a>
          </div>
          <a className="primary compact" href="#find">
            Find a match <ArrowRight size={15} />
          </a>
        </nav>
      </header>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <h1>
              Find a little companion for your <em>big life.</em>
            </h1>
            <p>
              Discover pets that fit your home, your routine, and the way you
              live.
            </p>
            <div className="actions">
              <a className="primary" href="#find">
                <PawPrint size={18} />
                Find my perfect pet
              </a>
              <a className="secondary" href="#explore">
                Explore pets <ArrowRight size={17} />
              </a>
            </div>
          </div>
          <div className="collage">
            {[
              ["Dog", "Golden retriever"],
              ["Cat", "Tabby cat"],
              ["Bird", "Budgerigar"],
            ].map(([species, name], i) => (
              <figure key={species}>
                <PawPrint className="hero-placeholder" aria-hidden="true" />
                <img
                  src={photo(species, i === 0 ? 900 : 450)}
                  alt={name}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  onError={(e) => {
                    e.currentTarget.hidden = true;
                  }}
                />
                <figcaption>{name}</figcaption>
              </figure>
            ))}
          </div>
        </section>
        <section id="find" className="finder">
          <div className="finder-head">
            <div>
              <h2>Find your perfect pet.</h2>
              <p>
                Choose what matters to you. One preference is enough to start.
              </p>
            </div>
            <Compass size={32} />
          </div>
          <fieldset disabled={loading}>
            <Filters value={prefs} onChange={change} />
          </fieldset>
          <div className="form-end">
            <span>
              {count} selected{" "}
              <button
                className="text-btn"
                disabled={loading || !count}
                onClick={() => change({})}
              >
                Reset all
              </button>
            </span>
            <button
              className="primary"
              disabled={!count || loading}
              onClick={findMatches}
            >
              <Sparkles size={17} />
              {loading ? "Finding your matches…" : "Generate recommendations"}
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
        </section>
        {result && (
          <section aria-live="polite">
            <h2>Your matches.</h2>
            <p>{result.summary}</p>
            <div className="grid">
              {result.recommendations.map((m, i) => (
                <PetCard
                  key={m.pet._id}
                  pet={m.pet}
                  match={m}
                  best={i === 0}
                  onOpen={() => setDetail({ pet: m.pet, match: m })}
                />
              ))}
            </div>
            <p className="advice">{result.finalAdvice}</p>
          </section>
        )}
        <Explore revision={revision} onOpen={(pet) => setDetail({ pet })} />
      </main>
      <footer>
        <Brand />
        <p>
          Discover a companion for everyday life. Consider their lifelong care
          before bringing them home.
        </p>
        <small>© {new Date().getFullYear()} myPet</small>
      </footer>
      {detail && <Details {...detail} onClose={() => setDetail(null)} />}
    </>
  );
}

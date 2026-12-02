import { useFavorites } from "../hooks/useFavorites";

export default function FavoriteButton({ drill, withLabel = false }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(drill.id);
  return (
    <button
      type="button"
      className={`favorite-button ${active ? "is-active" : ""}`}
      onClick={() => toggleFavorite(drill)}
      aria-pressed={active}
      aria-label={active ? `Remove ${drill.name} from favorites` : `Add ${drill.name} to favorites`}
    >
      <span aria-hidden="true">{active ? "★" : "☆"}</span>
      {withLabel && (active ? " Favorite" : " Add to favorites")}
    </button>
  );
}

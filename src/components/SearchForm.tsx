export function SearchForm({ id = 'q', defaultValue = '', label = 'Search the site' }: { id?: string; defaultValue?: string; label?: string }) {
  return (
    <form className="search-form" role="search" action="/search">
      <label className="visually-hidden" htmlFor={id}>{label}</label>
      <input id={id} name="q" type="search" defaultValue={defaultValue} placeholder="What are you looking for?" />
      <button type="submit">Search</button>
    </form>
  );
}

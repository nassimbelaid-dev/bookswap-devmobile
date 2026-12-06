export default function BookCard({ book }) {
  return <div className="col">
    <article className="card book-card h-100 overflow-hidden">
      <div className="book-media bg-secondary p-3">
        <img className="d-block w-100 object-fit-contain" src={book.image} alt={book.title} loading="lazy" />
      </div>
      <div className="card-body">
        <h3 className="card-title h5 text-primary">{book.title}</h3>
        <p className="author text-body-secondary fw-semibold mb-2">{book.author}</p>
        <p className="description card-text">{book.description}</p>
      </div>
    </article>
  </div>;
}

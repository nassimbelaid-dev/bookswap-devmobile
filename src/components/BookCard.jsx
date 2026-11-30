export default function BookCard({ book }) {
  return <div className="col-12 col-sm-6 col-lg-4 book-column">
    <article className="card book-card h-100">
      <div className="book-media"><img src={book.image} alt={book.title} loading="lazy" /></div>
      <div className="card-body d-flex flex-column">
        <h3 className="card-title h5">{book.title}</h3>
        <p className="author mb-2">{book.author}</p>
        <p className="description card-text">{book.description}</p>
      </div>
    </article>
  </div>;
}

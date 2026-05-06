import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [query, setQuery] = useState('')
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(false)
  const [myBooks, setMyBooks] = useState(() => {
    const saved = localStorage.getItem('myBooks')
    return saved ? JSON.parse(saved) : []
  })

  useEffect(() => {
    localStorage.setItem('myBooks', JSON.stringify(myBooks))
  }, [myBooks])

  const searchBooks = async () => {
  if (query === '') return
  setLoading(true)
  const response = await fetch(`https://openlibrary.org/search.json?q=${query}&limit=20`)
  const data = await response.json()
  
  // remove duplicates by title
  const seen = new Set()
  const unique = data.docs.filter(book => {
    const title = book.title.toLowerCase()
    if (seen.has(title)) return false
    seen.add(title)
    return true
  }).slice(0, 12)

  setBooks(unique)
  setLoading(false)
}

  const addBook = (book, status) => {
    const already = myBooks.find(b => b.key === book.key)
    if (already) {
      setMyBooks(myBooks.map(b => b.key === book.key ? { ...b, status } : b))
      return
    }
    setMyBooks([...myBooks, { ...book, status }])
  }

  const removeBook = (key) => {
    setMyBooks(myBooks.filter(b => b.key !== key))
  }

  const getBookStatus = (key) => {
    const found = myBooks.find(b => b.key === key)
    return found ? found.status : null
  }

  return (
    <div className="container">
      <h1>📚 Book Tracker</h1>
      <p className="subtitle">Search for books you love</p>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search for a book..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && searchBooks()}
        />
        <button onClick={searchBooks}>Search</button>
      </div>

      <div className="main-layout">
        <div className="left-panel">
          {loading && <p className="status">Searching...</p>}
          <div className="book-grid">
            {books.map((book) => {
              const currentStatus = getBookStatus(book.key)
              return (
                <div className="book-card" key={book.key}>
                  {book.cover_i ? (
                    <img
                      src={`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`}
                      alt={book.title}
                      className="book-cover"
                    />
                  ) : (
                    <div className="no-cover">No Cover</div>
                  )}
                  <h3>{book.title}</h3>
                  <p>{book.author_name?.[0] ?? 'Unknown author'}</p>
                  <span>{book.first_publish_year ?? '—'}</span>
                  <div className="card-actions">
                    {['Want to Read', 'Reading', 'Finished'].map((status) => (
                      <button
                        key={status}
                        onClick={() => addBook(book, status)}
                        className={currentStatus === status ? 'active-status' : ''}
                      >
                        {currentStatus === status ? '✓ ' : '+ '}{status}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {myBooks.length > 0 && (
          <div className="right-panel">
            <h2>My Reading List</h2>
            <p className="list-count">{myBooks.length} book{myBooks.length !== 1 ? 's' : ''}</p>
            {myBooks.map((book) => (
              <div className="my-book-item" key={book.key}>
                {book.cover_i && (
                  <img
                    src={`https://covers.openlibrary.org/b/id/${book.cover_i}-S.jpg`}
                    alt={book.title}
                    className="list-cover"
                  />
                )}
                <div className="item-info">
                  <h3>{book.title}</h3>
                  <p>{book.author_name?.[0] ?? 'Unknown author'}</p>
                  <span className={`status-badge ${book.status.replace(/\s/g, '-').toLowerCase()}`}>
                    {book.status}
                  </span>
                </div>
                <button className="remove-btn" onClick={() => removeBook(book.key)}>✕</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default App
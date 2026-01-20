import React, { createContext, useContext, useMemo, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";

type SortBy = "title" | "author" | "year";

interface Book {
  title: string;
  author: string;
  year: number;
  genre: string;
  pages: number;
  read: boolean;
}

interface LibraryContextValue {
  books: Book[];
  setBooks: React.Dispatch<React.SetStateAction<Book[]>>;

  searchTerm: string;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;

  sortBy: SortBy;
  setSortBy: React.Dispatch<React.SetStateAction<SortBy>>;

  addBook: (newBook: Book) => void;
  deleteBook: (title: string) => void;
  toggleRead: (title: string) => void;

  filteredBooks: Book[];

 
  genreFilter: string;
  setGenreFilter: React.Dispatch<React.SetStateAction<string>>;
  stats: { total: number; readCount: number; avgPages: number };
  genres: string[];
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

function LibraryProvider({ children }: { children: React.ReactNode }) {

  const initialBooks: Book[] = [
    {
      title: "1984",
      author: "George Orwell",
      year: 1949,
      genre: "Disztópia",
      pages: 328,
      read: true,
    },
    {
      title: "A Gyűrűk Ura",
      author: "J.R.R. Tolkien",
      year: 1954,
      genre: "Fantasy",
      pages: 1178,
      read: false,
    },
    {
      title: "Harry Potter és a bölcsek köve",
      author: "J.K. Rowling",
      year: 1997,
      genre: "Fantasy",
      pages: 223,
      read: true,
    },
    {
      title: "A Kőszívű Ember Fiai",
      author: "Jókai Mór",
      year: 1869,
      genre: "Történelmi",
      pages: 592,
      read: false,
    },
    {
      title: "Egri Csillagok",
      author: "Gárdonyi Géza",
      year: 1901,
      genre: "Történelmi",
      pages: 458,
      read: true,
    },
    {
      title: "Az Arany Ember",
      author: "Jókai Mór",
      year: 1873,
      genre: "Kaland",
      pages: 384,
      read: false,
    },
    {
      title: "Pál utcai fiúk",
      author: "Molnár Ferenc",
      year: 1906,
      genre: "Ifjúsági",
      pages: 232,
      read: true,
    },
    {
      title: "Lúdas Matyi",
      author: "Fazekas Mihály",
      year: 1817,
      genre: "Verses regény",
      pages: 124,
      read: false,
    },
    {
      title: "A Tanú",
      author: "Bacsó Péter",
      year: 1969,
      genre: "Szatíra",
      pages: 156,
      read: true,
    },
    {
      title: "Fahrenheit 451",
      author: "Ray Bradbury",
      year: 1953,
      genre: "Sci-fi",
      pages: 194,
      read: false,
    },
  ];

  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortBy>("title");

  const [genreFilter, setGenreFilter] = useState<string>("ALL");

  const addBook = (newBook: Book) => {
    setBooks((prev) => [...prev, newBook]);
  };

  const deleteBook = (title: string) => {
    setBooks((prev) => prev.filter((b) => b.title !== title));
  };

  const toggleRead = (title: string) => {
    setBooks((prev) =>
      prev.map((b) => (b.title === title ? { ...b, read: !b.read } : b))
    );
  };

  const filteredBooks = useMemo<Book[]>(() => {
    const term = searchTerm.trim().toLowerCase();

    let list = books.filter((b) => {
      const matchesTerm =
        term === "" ||
        b.title.toLowerCase().includes(term) ||
        b.author.toLowerCase().includes(term);

      const matchesGenre = genreFilter === "ALL" || b.genre === genreFilter;

      return matchesTerm && matchesGenre;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === "year") return a.year - b.year;
      const av = String(a[sortBy]).toLowerCase();
      const bv = String(b[sortBy]).toLowerCase();
      return av.localeCompare(bv, "hu");
    });

    return list;
  }, [books, searchTerm, sortBy, genreFilter]);

  const stats = useMemo(() => {
    const total = books.length;
    const readCount = books.filter((b) => b.read).length;
    const avgPages =
      total === 0
        ? 0
        : Math.round(books.reduce((s, b) => s + b.pages, 0) / total);
    return { total, readCount, avgPages };
  }, [books]);

  const genres = useMemo(() => {
    const set = new Set(books.map((b) => b.genre));
    return ["ALL", ...Array.from(set)];
  }, [books]);

  const contextValue: LibraryContextValue = {
    books,
    setBooks,
    searchTerm,
    setSearchTerm,
    sortBy,
    setSortBy,
    addBook,
    deleteBook,
    toggleRead,
    filteredBooks,
    genreFilter,
    setGenreFilter,
    stats,
    genres,
  };

  return (
    <LibraryContext.Provider value={contextValue}>
      {children}
    </LibraryContext.Provider>
  );
}
function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error(
      "useLibrary csak a <LibraryProvider> hatókörén belül használható!"
    );
  }
  return ctx;
}

function SearchBar() {
  const { searchTerm, setSearchTerm } = useLibrary();

  return (
    <div style={styles.panel}>
      <label style={styles.label}>Keresés (cím vagy szerző)</label>
      <input
        style={styles.input}
        value={searchTerm}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setSearchTerm(e.target.value)
        }
        placeholder="pl. Orwell // Fahrenheit 451"
      />
    </div>
  );
}

function SortControls() {
  const { sortBy, setSortBy, genreFilter, setGenreFilter, genres } =
    useLibrary();

  return (
    <div style={styles.panel}>
      <div style={styles.rowWrap}>
        <div style={{ minWidth: 220 }}>
          <label style={styles.label}>Rendezés</label>
          <select
            style={styles.select}
            value={sortBy}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setSortBy(e.target.value as SortBy)
            }
          >
            <option value="title">Cím</option>
            <option value="author">Szerző</option>
            <option value="year">Év</option>
          </select>
        </div>

        <div style={{ minWidth: 220 }}>
          <label style={styles.label}>Műfaj szűrés</label>
          <select
            style={styles.select}
            value={genreFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setGenreFilter(e.target.value)
            }
          >
            {genres.map((g) => (
              <option key={g} value={g}>
                {g === "ALL" ? "Összes" : g}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

function BookList() {
  const { filteredBooks } = useLibrary();

  return (
    <div style={styles.panel}>
      <div style={styles.listHeader}>
        <h2 style={{ margin: 0, fontSize: 18 }}>Könyvek</h2>
        <span style={styles.muted}>Találat: {filteredBooks.length}</span>
      </div>

      <div style={styles.grid}>
        {filteredBooks.map((book) => (
          <BookItem key={book.title} book={book} />
        ))}
      </div>
    </div>
  );
}

function BookItem({ book }: { book: Book }) {
  const { deleteBook, toggleRead } = useLibrary();
  const encoded = encodeURIComponent(book.title);

  return (
    <div
      style={{
        ...styles.card,
        ...(book.read ? styles.cardRead : styles.cardUnread),
      }}
    >
      <Link to={`/book/${encoded}`} style={styles.cardLink}>
        <div style={styles.cardTopRow}>
          <div style={{ flex: 1 }}>
            <div style={styles.cardTitle}>{book.title}</div>
            <div style={styles.muted}>
              {book.author} • {book.year}
            </div>
          </div>

          <span
            style={{
              ...styles.genreCard,
              background: genreColour(book.genre),
            }}
          >
            {book.genre}
          </span>
        </div>

        <div
          style={{
            marginTop: 10,
            display: "flex",
            gap: 8,
            alignItems: "center",
          }}
        >
          <span style={styles.badge}>{book.pages} oldal</span>
          <span
            style={{
              ...styles.badge,
              ...(book.read ? styles.badgeRead : styles.badgeUnread),
            }}
          >
            {book.read ? "Olvasott" : "Olvasatlan"}
          </span>
        </div>
      </Link>

      <div style={styles.cardActions}>
        <button
          type="button"
          style={styles.btn}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleRead(book.title);
          }}
        >
          Olvasott váltás
        </button>

        <button
          type="button"
          style={{ ...styles.btn, ...styles.btnDanger }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            deleteBook(book.title);
          }}
        >
          Törlés
        </button>
      </div>
    </div>
  );
}

function BookDetail() {
  const params = useParams<{ title: string }>();
  const navigate = useNavigate();
  const { books } = useLibrary();

  const decodedTitle = decodeURIComponent(params.title ?? "");
  const book = books.find((b) => b.title === decodedTitle);

  if (!book) {
    return (
      <div style={styles.container}>
        <div style={styles.pageHeader}>
          <h1 style={styles.h1}>Könyv részletek</h1>
          <button style={styles.btn} onClick={() => navigate("/")}>
            Vissza
          </button>
        </div>

        <div style={styles.panel}>
          <p style={{ margin: 0 }}>
            Nem található ilyen című könyv: <b>{decodedTitle}</b>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.pageHeader}>
        <h1 style={styles.h1}>Könyv részletek</h1>
        <button style={styles.btn} onClick={() => navigate("/")}>
          Vissza
        </button>
      </div>

      <div style={styles.panel}>
        <div
          style={{
            ...styles.detailCard,
            ...(book.read ? styles.cardRead : styles.cardUnread),
          }}
        >
          <div style={styles.detailTitle}>{book.title}</div>
          <div style={styles.detailRow}>
            <span style={styles.detailLabel}>Szerző:</span> {book.author}
          </div>
          <div style={styles.detailRow}>
            <span style={styles.detailLabel}>Év:</span> {book.year}
          </div>
          <div style={styles.detailRow}>
            <span style={styles.detailLabel}>Műfaj:</span>{" "}
            <span
              style={{
                ...styles.genreCard,
                background: genreColour(book.genre),
              }}
            >
              {book.genre}
            </span>
          </div>
          <div style={styles.detailRow}>
            <span style={styles.detailLabel}>Oldalszám:</span> {book.pages}
          </div>
          <div style={styles.detailRow}>
            <span style={styles.detailLabel}>Státusz:</span>{" "}
            <span
              style={{
                ...styles.badge,
                ...(book.read ? styles.badgeRead : styles.badgeUnread),
              }}
            >
              {book.read ? "Olvasott" : "Olvasatlan"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddBookForm() {
  const { addBook, books } = useLibrary();

  const [title, setTitle] = useState<string>("");
  const [author, setAuthor] = useState<string>("");
  const [year, setYear] = useState<string>("");
  const [genre, setGenre] = useState<string>("");
  const [pages, setPages] = useState<string>("");
  const [error, setError] = useState<string>("");

  const reset = () => {
    setTitle("");
    setAuthor("");
    setYear("");
    setGenre("");
    setPages("");
    setError("");
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const t = title.trim();
    const a = author.trim();
    const g = genre.trim();
    const y = Number(year);
    const p = Number(pages);

    if (!t || !a || !g || !year.trim() || !pages.trim()) {
      setError("Minden mező kitöltése kötelező!");
      return;
    }
    if (!Number.isInteger(y) || y < 0) {
      setError("Az év csak érvényes egész szám lehet!");
      return;
    }
    if (!Number.isInteger(p) || p <= 0) {
      setError("Az oldalszám csak pozitív egész szám lehet!");
      return;
    }
    if (books.some((b) => b.title === t)) {
      setError("Már létezik ilyen című könyv! (A cím legyen egyedi.)");
      return;
    }

    addBook({ title: t, author: a, year: y, genre: g, pages: p, read: false });
    reset();
  };

  return (
    <div style={styles.panel}>
      <h2 style={{ margin: "0 0 10px 0", fontSize: 18 }}>
        Új könyv hozzáadása
      </h2>

      <form onSubmit={onSubmit} style={styles.formGrid}>
        <div>
          <label style={styles.label}>Cím</label>
          <input
            style={styles.input}
            value={title}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setTitle(e.target.value)
            }
          />
        </div>

        <div>
          <label style={styles.label}>Szerző</label>
          <input
            style={styles.input}
            value={author}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setAuthor(e.target.value)
            }
          />
        </div>

        <div>
          <label style={styles.label}>Év</label>
          <input
            style={styles.input}
            value={year}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setYear(e.target.value)
            }
            placeholder="pl. 1997"
          />
        </div>

        <div>
          <label style={styles.label}>Műfaj</label>
          <input
            style={styles.input}
            value={genre}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setGenre(e.target.value)
            }
            placeholder="pl. Fantasy"
          />
        </div>

        <div>
          <label style={styles.label}>Oldalszám</label>
          <input
            style={styles.input}
            value={pages}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setPages(e.target.value)
            }
            placeholder="pl. 328"
          />
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "end" }}>
          <button type="submit" style={styles.btnPrimary}>
            Hozzáadás
          </button>
          <button type="button" style={styles.btn} onClick={reset}>
            Ürítés
          </button>
        </div>

        {error && (
          <div style={{ gridColumn: "1 / -1" }}>
            <div style={styles.errorBox}>{error}</div>
          </div>
        )}
      </form>
    </div>
  );
}

function HomePage() {
  return (
    <div style={styles.container}>
      <div style={styles.pageHeader}>
        <h1 style={styles.h1}>Library</h1>
      </div>

      <div style={styles.layout}>
        <div style={styles.leftCol}>
          <SearchBar />
          <SortControls />
          <BookList />
        </div>

        <div style={styles.rightCol}>
          <AddBookForm />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LibraryProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/book/:title" element={<BookDetail />} />
        </Routes>
      </LibraryProvider>
    </BrowserRouter>
  );
}

function genreColour(genre: string): string {
  const map: Record<string, string> = {
    Fantasy: "#8B5CF6",
    "Sci-fi": "#06B6D4",
    Disztópia: "#F97316",
    Történelmi: "#22C55E",
    Kaland: "#F59E0B",
    Ifjúsági: "#3B82F6",
    "Verses regény": "#EC4899",
    Szatíra: "#A3A3A3",
  };
  return map[genre] || "#64748B";
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: 1100,
    margin: "0 auto",
    padding: 16,
    fontFamily:
      "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
  },
  pageHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: 12,
    marginBottom: 12,
  },
  h1: { margin: 0, fontSize: 26, letterSpacing: 0.2 },
  muted: { color: "#64748B", fontSize: 13 },

  layout: { display: "grid", gridTemplateColumns: "1.35fr 0.85fr", gap: 12 },
  leftCol: { display: "flex", flexDirection: "column", gap: 12 },
  rightCol: { display: "flex", flexDirection: "column", gap: 12 },

  panel: {
    background: "#ffffff",
    border: "1px solid #E2E8F0",
    borderRadius: 14,
    padding: 12,
    boxShadow: "0 8px 20px rgba(15, 23, 42, 0.06)",
  },

  label: {
    display: "block",
    fontSize: 12,
    color: "#0F172A",
    marginBottom: 6,
  },

  input: {
    width: "100%",
    padding: "10px 10px",
    borderRadius: 10,
    border: "1px solid #CBD5E1",
    outline: "none",
    fontSize: 14,
  },

  select: {
    width: "100%",
    padding: "10px 10px",
    borderRadius: 10,
    border: "1px solid #CBD5E1",
    fontSize: 14,
    background: "#fff",
  },

  rowWrap: { display: "flex", gap: 12, flexWrap: "wrap" },

  listHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 10,
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: 12,
  },

  card: {
    borderRadius: 14,
    border: "1px solid #E2E8F0",
    overflow: "hidden",
    background: "#fff",
  },
  cardRead: { boxShadow: "0 0 0 2px rgba(34,197,94,0.20) inset" },
  cardUnread: { boxShadow: "0 0 0 2px rgba(59,130,246,0.18) inset" },

  cardLink: {
    display: "block",
    padding: 12,
    textDecoration: "none",
    color: "inherit",
  },

  cardTopRow: { display: "flex", alignItems: "start", gap: 10 },
  cardTitle: { fontSize: 16, fontWeight: 700, lineHeight: 1.2 },

  genreCard: {
    color: "white",
    fontSize: 12,
    padding: "4px 8px",
    borderRadius: 999,
    whiteSpace: "nowrap",
    alignSelf: "flex-start",
  },

  badge: {
    fontSize: 12,
    padding: "4px 8px",
    borderRadius: 999,
    border: "1px solid #E2E8F0",
    background: "#F8FAFC",
  },
  badgeRead: { borderColor: "rgba(34,197,94,0.35)" },
  badgeUnread: { borderColor: "rgba(59,130,246,0.35)" },

  cardActions: {
    display: "flex",
    gap: 10,
    padding: 12,
    borderTop: "1px solid #E2E8F0",
    background: "#F8FAFC",
  },

  btn: {
    padding: "9px 10px",
    borderRadius: 10,
    border: "1px solid #CBD5E1",
    background: "white",
    cursor: "pointer",
    fontSize: 13,
  },

  btnPrimary: {
    padding: "9px 10px",
    borderRadius: 10,
    border: "1px solid #2563EB",
    background: "#2563EB",
    color: "white",
    cursor: "pointer",
    fontSize: 13,
  },

  btnDanger: {
    borderColor: "#EF4444",
    color: "#EF4444",
    background: "white",
  },

  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },

  errorBox: {
    border: "1px solid rgba(239,68,68,0.35)",
    background: "rgba(239,68,68,0.08)",
    padding: 10,
    borderRadius: 10,
    color: "#991B1B",
    fontSize: 13,
  },

  detailCard: {
    padding: 14,
    borderRadius: 14,
    border: "1px solid #E2E8F0",
    background: "#fff",
  },
  detailTitle: { fontSize: 20, fontWeight: 800, marginBottom: 10 },
  detailRow: { marginTop: 8, fontSize: 14 },
  detailLabel: { color: "#334155", fontWeight: 700 },

  statsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 10,
  },
  statCard: {
    border: "1px solid #E2E8F0",
    borderRadius: 12,
    padding: 12,
    background: "#F8FAFC",
  },
  statValue: { fontSize: 22, fontWeight: 900, color: "#0F172A" },
};

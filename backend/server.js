const express = require('express');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = 5000;

// ===== MIDDLEWARE =====
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Buat folder uploads jika belum ada
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
  console.log('Folder uploads dibuat');
}

// Serve static files
app.use('/uploads', express.static(uploadsDir));

// ===== MULTER CONFIG =====
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, 'book-' + uniqueName);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Hanya file gambar yang diizinkan!'), false);
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// ===== SAMPLE DATA =====
let books = [
  {
    id: 1,
    judul: "Belajar JavaScript Modern",
    penulis: "Budi Developer", 
    penerbit: "Penerbit Informatika",
    tahun: 2024,
    cover: "default-cover-1.jpg",
    created_at: new Date().toISOString()
  },
];

// ===== ROUTES =====

// ROOT ROUTE
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Book Catalog API Server is Running!',
    timestamp: new Date().toISOString()
  });
});

// GET ALL BOOKS
app.get('/api/books', (req, res) => {
  try {
    const search = req.query.search || '';
    
    let filteredBooks = books;
    if (search) {
      filteredBooks = books.filter(book => 
        book.judul.toLowerCase().includes(search.toLowerCase()) ||
        book.penulis.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    res.json({
      success: true,
      data: filteredBooks,
      total: filteredBooks.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// ADD NEW BOOK
app.post('/api/books', upload.single('cover'), (req, res) => {
  try {
    const { judul, penulis, penerbit, tahun } = req.body;
    const cover = req.file ? req.file.filename : null;

    console.log('Data diterima:', { judul, penulis, penerbit, tahun });
    console.log('File:', req.file);

    // Validation
    if (!judul || !penulis || !penerbit || !tahun) {
      return res.status(400).json({
        success: false,
        error: 'Semua field (judul, penulis, penerbit, tahun) harus diisi'
      });
    }

    if (!cover) {
      return res.status(400).json({
        success: false,
        error: 'Cover gambar harus diupload'
      });
    }

    const newBook = {
      id: books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1,
      judul,
      penulis,
      penerbit,
      tahun: parseInt(tahun),
      cover,
      created_at: new Date().toISOString()
    };

    books.push(newBook);

    console.log('Buku berhasil ditambahkan:', newBook);

    res.json({
      success: true,
      message: 'Buku berhasil ditambahkan',
      data: newBook
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      success: false,
      error: 'Terjadi kesalahan server: ' + error.message
    });
  }
});

// DELETE BOOK
app.delete('/api/books/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const bookIndex = books.findIndex(book => book.id === id);

    if (bookIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Buku tidak ditemukan'
      });
    }

    const deletedBook = books[bookIndex];
    
    // Delete cover file if it's not a default cover
    if (deletedBook.cover && !deletedBook.cover.startsWith('default-cover')) {
      const coverPath = path.join(uploadsDir, deletedBook.cover);
      if (fs.existsSync(coverPath)) {
        fs.unlinkSync(coverPath);
      }
    }

    books.splice(bookIndex, 1);

    res.json({
      success: true,
      message: 'Buku berhasil dihapus',
      deletedId: id
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// HEALTH CHECK
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Server sehat walafiat',
    totalBooks: books.length,
    timestamp: new Date().toISOString()
  });
});

// 404 HANDLER
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint tidak ditemukan',
    path: req.originalUrl
  });
});

// ERROR HANDLER
app.use((error, req, res, next) => {
  console.error(' Server Error:', error);
  
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File terlalu besar. Maksimal 5MB'
      });
    }
  }
  
  res.status(500).json({
    success: false,
    error: error.message || 'Internal server error'
  });
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log('════════════════════════════════════════');
  console.log(' BOOK CATALOG BACKEND SERVER');
  console.log('════════════════════════════════════════');
  console.log(` URL: http://localhost:${PORT}`);
  console.log(` API: http://localhost:${PORT}/api/books`);
  console.log(`  Health: http://localhost:${PORT}/api/health`);
  console.log('════════════════════════════════════════');
  console.log(` Total buku: ${books.length}`);
  console.log(' Server ready!');
  console.log('════════════════════════════════════════');
});
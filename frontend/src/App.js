import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);

  const [formData, setFormData] = useState({
    judul: '',
    penulis: '',
    penerbit: '',
    tahun: '',
    cover: null
  });

  // Fetch books
  const fetchBooks = async (search = '') => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/books`, {
        params: { search }
      });
      setBooks(response.data.data || response.data);
    } catch (error) {
      console.error('Error:', error);
      alert('Gagal memuat data buku');
    } finally {
      setLoading(false);
    }
  };

  // Add book
  const addBook = async (bookData) => {
  try {
    const formData = new FormData();
    formData.append('judul', bookData.judul);
    formData.append('penulis', bookData.penulis);
    formData.append('penerbit', bookData.penerbit);
    formData.append('tahun', bookData.tahun);
    
    // Pastikan file ada sebelum append
    if (bookData.cover) {
      formData.append('cover', bookData.cover);
    } else {
      alert('Pilih file cover terlebih dahulu!');
      return;
    }

    console.log('Mengirim data ke server...');

    const response = await axios.post(`${API_BASE}/books`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      timeout: 10000 // Timeout 10 detik
    });

    console.log('Response dari server:', response.data);

    setShowForm(false);
    resetForm();
    fetchBooks(searchTerm);
    alert('Buku berhasil ditambahkan!');

  } catch (error) {
    console.error('Error detail:', error);
    
    if (error.response) {
      // Server responded dengan error status
      alert('Error dari server: ' + error.response.data.error);
    } else if (error.request) {
      // Request dibuat tapi tidak dapat response
      alert('Tidak dapat terhubung ke server. Pastikan backend sedang berjalan!');
    } else {
      // Error lainnya
      alert('Error: ' + error.message);
    }
  }
};
  // Delete book
  const deleteBook = async (id) => {
    if (window.confirm('Yakin hapus buku ini?')) {
      try {
        await axios.delete(`${API_BASE}/books/${id}`);
        fetchBooks(searchTerm);
        alert('Buku berhasil dihapus!');
      } catch (error) {
        alert('Gagal menghapus buku');
      }
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      judul: '',
      penulis: '',
      penerbit: '',
      tahun: '',
      cover: null
    });
  };

  // Handle form submit
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.judul || !formData.penulis || !formData.penerbit || !formData.tahun || !formData.cover) {
      alert('Harap isi semua field!');
      return;
    }
    addBook(formData);
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // Search with delay
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBooks(searchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Katalog Buku</h1>
              <p className="text-gray-600">Kelola koleksi buku Anda</p>
            </div>
            <button 
              onClick={() => setShowForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
            >
              + Tambah Buku
            </button>
          </div>
        </div>
      </header>

      {/* Search */}
      <div className="max-w-6xl mx-auto px-4 mt-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <input
            type="text"
            placeholder="Cari buku berdasarkan judul atau penulis..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {loading && (
          <div className="text-center py-8">
            <div className="text-gray-600">Loading...</div>
          </div>
        )}

        {!loading && books.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <div className="text-4xl mb-4"></div>
            <h3 className="text-xl font-medium text-gray-800 mb-2">
              {searchTerm ? 'Buku tidak ditemukan' : 'Belum ada buku'}
            </h3>
            <p className="text-gray-600">
              {searchTerm ? 'Coba gunakan kata kunci lain' : 'Tambahkan buku pertama Anda'}
            </p>
          </div>
        )}

        {/* Books Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {books.map(book => (
            <div key={book.id} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
              {/* Book Cover */}
              <div className="h-48 bg-gray-200 overflow-hidden">
                <img 
                  src={`http://localhost:5000/uploads/${book.cover}`}
                  alt={book.judul}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x200/cccccc/969696?text=No+Cover';
                  }}
                />
              </div>
              
              {/* Book Info */}
              <div className="p-4">
                <h3 className="font-semibold text-lg text-gray-800 mb-2 line-clamp-2">
                  {book.judul}
                </h3>
                <p className="text-gray-600 text-sm mb-1">
                  <span className="font-medium">Penulis:</span> {book.penulis}
                </p>
                <p className="text-gray-600 text-sm mb-1">
                  <span className="font-medium">Penerbit:</span> {book.penerbit}
                </p>
                <p className="text-gray-600 text-sm mb-4">
                  <span className="font-medium">Tahun:</span> {book.tahun}
                </p>

                {/* Actions */}
                <div className="flex gap-2">
                  <button 
                    onClick={() => setSelectedBook(book)}
                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-3 rounded text-sm"
                  >
                    Detail
                  </button>
                  <button 
                    onClick={() => deleteBook(book.id)}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 px-3 rounded text-sm"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Add Book Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-800">Tambah Buku Baru</h2>
              <button 
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Judul Buku *
                </label>
                <input
                  type="text"
                  value={formData.judul}
                  onChange={(e) => setFormData({...formData, judul: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Penulis *
                </label>
                <input
                  type="text"
                  value={formData.penulis}
                  onChange={(e) => setFormData({...formData, penulis: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Penerbit *
                  </label>
                  <input
                    type="text"
                    value={formData.penerbit}
                    onChange={(e) => setFormData({...formData, penerbit: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tahun *
                  </label>
                  <input
                    type="number"
                    value={formData.tahun}
                    onChange={(e) => setFormData({...formData, tahun: e.target.value})}
                    min="1900"
                    max="2025"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cover Buku *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFormData({...formData, cover: e.target.files[0]})}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-3 rounded-lg font-medium"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-medium"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Book Detail Modal */}
      {selectedBook && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-800">Detail Buku</h2>
              <button 
                onClick={() => setSelectedBook(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Cover */}
                <div className="md:w-1/3">
                  <img 
                    src={`http://localhost:5000/uploads/${selectedBook.cover}`}
                    alt={selectedBook.judul}
                    className="w-full rounded-lg shadow-md"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/400x600/cccccc/969696?text=No+Cover';
                    }}
                  />
                </div>

                {/* Details */}
                <div className="md:w-2/3">
                  <h3 className="text-2xl font-bold text-gray-800 mb-4">
                    {selectedBook.judul}
                  </h3>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center">
                      <span className="font-medium text-gray-700 w-24">Penulis:</span>
                      <span className="text-gray-600">{selectedBook.penulis}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium text-gray-700 w-24">Penerbit:</span>
                      <span className="text-gray-600">{selectedBook.penerbit}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium text-gray-700 w-24">Tahun:</span>
                      <span className="text-gray-600">{selectedBook.tahun}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium text-gray-700 w-24">Ditambahkan:</span>
                      <span className="text-gray-600">
                        {new Date(selectedBook.created_at).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <h4 className="font-semibold text-gray-800 mb-2">Deskripsi</h4>
                    <p className="text-gray-600 leading-relaxed">
                      Buku "{selectedBook.judul}" karya {selectedBook.penulis} 
                      diterbitkan oleh {selectedBook.penerbit} pada tahun {selectedBook.tahun}.
                      Buku ini merupakan bagian dari koleksi katalog digital.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
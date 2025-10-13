import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BookModal from './BookModal';

const BookList = ({ books, onDeleteBook }) => {
  const [selectedBook, setSelectedBook] = useState(null);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, scale: 0.9 },
    show: { opacity: 1, scale: 1 }
  };

  return (
    <>
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        <AnimatePresence>
          {books.map((book) => (
            <motion.div
              key={book.id}
              variants={item}
              layout
              initial="hidden"
              animate="show"
              exit="hidden"
              whileHover={{ 
                scale: 1.02,
                transition: { duration: 0.2 }
              }}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden cursor-pointer transform transition-all duration-200 hover:shadow-lg"
              onClick={() => setSelectedBook(book)}
            >
              {/* Book Cover */}
              <div className="aspect-[3/4] bg-gray-100 overflow-hidden">
                <img
                  src={`http://localhost:5000/uploads/${book.cover}`}
                  alt={book.judul}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x400/3B82F6/FFFFFF?text=No+Cover';
                  }}
                />
              </div>

              {/* Book Info */}
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 text-lg mb-1 line-clamp-2">
                  {book.judul}
                </h3>
                <p className="text-gray-600 text-sm mb-2">Oleh: {book.penulis}</p>
                <div className="flex justify-between items-center text-sm text-gray-500">
                  <span>{book.penerbit}</span>
                  <span>{book.tahun}</span>
                </div>
              </div>

              {/* Delete Button */}
              <div className="px-4 pb-4">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteBook(book.id);
                  }}
                  className="w-full bg-red-50 hover:bg-red-100 text-red-600 py-2 px-4 rounded-lg font-medium text-sm transition-colors duration-200"
                >
                  Hapus
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Book Detail Modal */}
      <BookModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
      />
    </>
  );
};

export default BookList;
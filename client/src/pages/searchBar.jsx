import React, { useState, useEffect } from 'react';
import axios from 'axios';

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.length > 2) {
        setLoading(true);
        try {
          // Changed to relative URL if using a proxy, or kept full URL
          const response = await axios.get(`http://localhost:5000/api/search?query=${query}`);
          console.log("Frontend received results:", response.data.results); // DEBUG
          setResults(response.data.results || []);
        } catch (err) {
          console.error("Search failed", err);
        } finally {
          setLoading(false);
        }
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  return (
    <div className="relative w-full max-w-lg mx-auto" style={{ zIndex: 999 }}>
      <input
        type="text"
        className="w-full p-4 text-black bg-white border-2 border-gray-200 rounded-full shadow-lg focus:border-blue-500 outline-none transition-all"
        placeholder="Type 'Testing' to search..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {loading && (
        <div className="absolute right-4 top-4">
          <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
        </div>
      )}

      {results.length > 0 && (
        <div className="absolute w-full bg-white text-black border border-gray-200 rounded-2xl mt-2 shadow-2xl overflow-hidden z-[9999]">
          {results.map((post) => (
            <div 
              key={post.id} 
              className="p-4 border-b border-gray-100 hover:bg-blue-50 cursor-pointer transition-colors"
              onClick={() => console.log("Clicked post:", post.id)}
            >
              <h3 className="font-bold text-blue-700">{post.title}</h3>
              <p className="text-sm text-gray-600 line-clamp-2">{post.content}</p>
              <div className="flex justify-between mt-2">
                <span className="text-xs font-medium text-gray-400">@{post.username}</span>
                <span className="text-xs text-blue-500 font-semibold">Match Score: {Math.round(post.score)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Helper message if query is long but no results */}
      {query.length > 2 && !loading && results.length === 0 && (
        <div className="absolute w-full bg-white p-4 text-center text-gray-400 rounded-lg shadow mt-2">
          No matches found for "{query}"
        </div>
      )}
    </div>
  );
};

export default SearchBar;
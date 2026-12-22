import { useState } from "react";

function SearchBox({ onsearch, placeholder = "Search tasks..." }) {
  const [search, setSearch] = useState("");

  return (
    <input
      value={search}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          onsearch(search);
        }
      }}
      onChange={(e) => setSearch(e.target.value)}
      className="border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 flex-1 rounded outline-none focus:border-violet-700 dark:focus:border-violet-500 p-2 transition-colors"
      placeholder={placeholder}
    />
  );
}

export default SearchBox;

import { useState } from "react";

function SearchBox({ onsearch }) {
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
      className="border border-slate-500 flex-1 rounded outline-none focus:border-violet-700 p-2"
      placeholder="Search tasks..."
    />
  );
}

export default SearchBox;

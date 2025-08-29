import { Search } from 'lucide-react';

const SearchBar = ({ 
  placeholder = 'Search...',
  value,
  onChange,
  className = '',
  disabled = false,
  onSubmit,
  ...props 
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(value);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`relative ${className}`}>
      <div className="flex items-center">
        <Search className="h-5 w-5 text-gray-400 absolute left-3" />
        <input
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="pl-10 pr-4 py-2 border border-gray-300 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full"
          disabled={disabled}
          {...props}
        />
      </div>
    </form>
  );
};

export default SearchBar;
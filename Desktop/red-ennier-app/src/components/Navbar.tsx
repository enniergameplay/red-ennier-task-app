// src/components/Navbar.tsx
import React from "react";

type NavbarProps = {
  isOpen?: boolean;                 // opcional para no romper otros usos
  onClose?: () => void;
  onToggle?: () => void;
};

const Navbar: React.FC<NavbarProps> = ({ onToggle }) => {
  return (
    <header className="w-full bg-gray-900 text-white">
      <div className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between">
        <div className="font-semibold">RED ENNIER • Task App</div>
        <button
          className="rounded-lg px-3 py-1 bg-gray-700 hover:bg-gray-600 transition"
          onClick={onToggle}
          aria-label="Toggle sidebar"
        >
          ☰
        </button>
      </div>
    </header>
  );
};

export default Navbar;

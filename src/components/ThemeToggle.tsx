import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

// Runs in the document head before first paint, so a saved dark choice never flashes light.
export const THEME_INIT = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);

  const flip = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    setDark(next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  return (
    <button
      className="rounded-lg p-2 hover:bg-muted"
      aria-label="Dark theme"
      aria-pressed={dark}
      title={dark ? "Switch to light" : "Switch to dark"}
      onClick={flip}
    >
      {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
}

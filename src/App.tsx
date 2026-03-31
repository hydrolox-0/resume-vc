import "./App.css";
import { BrowserRouter } from "react-router-dom";
import AppRouter from "./components/layout/AppRouter";
import { ThemeProvider } from "./context/ThemeContext";

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-background text-foreground">
          <AppRouter />
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;

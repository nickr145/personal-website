import { render } from "preact";
import "./style.css";
import "./components/theme.css"
import { App } from "./app";
import { Snitch } from "./components/Snitch";
import { MotionProvider } from "./contexts/MotionContext";
import { ThemeProvider } from "./contexts/ThemeContext";

render(
  <ThemeProvider>
    <MotionProvider>
      <App />
      <Snitch />
    </MotionProvider>
  </ThemeProvider>,
  document.getElementById("app")!
);

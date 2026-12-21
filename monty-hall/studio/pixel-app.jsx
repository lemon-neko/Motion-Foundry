import { createRoot } from "react-dom/client";
import { Playground } from "./Playground";
import "./style.css";
import "./pixel.css";

createRoot(document.getElementById("root")).render(<Playground edition="pixel" />);

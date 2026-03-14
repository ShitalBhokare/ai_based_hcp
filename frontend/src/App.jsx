import { Toaster } from "react-hot-toast";
import LogInteractionPage from "./pages/LogInteractionPage";

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontFamily: "'Inter', sans-serif",
            fontSize: "13px",
          },
        }}
      />
      <LogInteractionPage />
    </>
  );
}
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import CreateJob from "./pages/CreateJob";
import Workers from "./pages/Workers";
import DLQ from "./pages/DLQ";
import Navbar from "./components/Navbar";

function App() {
  return (
    <BrowserRouter>
    <Navbar/>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/create" element={<CreateJob />} />
        <Route path="/workers" element={<Workers />} />
        <Route path="/dlq" element={<DLQ />} />
      </Routes>
   
    </BrowserRouter>
 
  );
}

export default App;
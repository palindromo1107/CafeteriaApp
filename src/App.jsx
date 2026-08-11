import { BrowserRouter, Route, Routes } from "react-router";
import Clientes from "./views/Clientes";
import Produtos from "./views/Produtos";

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Clientes />} path="/" />
        <Route element={<Produtos />} path="/produtos" />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
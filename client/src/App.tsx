import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import Login from './pages/Login'
import Recipes from './pages/Recipes'
import List from "./pages/ShoppingList"
import SignUp from './pages/SignUp'
import NewRecipe from './pages/NewRecipe'
import Recipe from './pages/Recipe'
import EditRecipe from "./pages/EditRecipe";
import ForgotPassword from "./pages/ForgotPassword";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Navigate to="/login" replace />} />
        <Route path='/login' element={<Login/>} />
        <Route path='/signup' element={<SignUp />} />
        <Route path='/forgot-password' element={<ForgotPassword />} />
        <Route path='/recipes' element={<Recipes />} />
        <Route path='/recipes/:id' element={<Recipe />} />
        <Route path='/new-recipe' element={<NewRecipe />} />
        <Route path='/edit-recipe/:id' element={<EditRecipe />} />
        <Route path={'/list'} element={<List />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

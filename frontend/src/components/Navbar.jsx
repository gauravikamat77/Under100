import { Link } from "react-router-dom"

export default function Navbar() {
  return (
    <nav className="bg-black text-white px-4 py-3 flex justify-between items-center">
      <Link to="/" className="text-xl font-bold text-green-500">
        Under100
      </Link>

      <div className="space-x-4">
        <Link to="/login" className="hover:text-green-400">
          Login
        </Link>
        <Link to="/register" className="hover:text-green-400">
          Register
        </Link>
        <Link to="/cart" className="hover:text-green-400">
          Cart
        </Link>
      </div>
    </nav>
  )
}

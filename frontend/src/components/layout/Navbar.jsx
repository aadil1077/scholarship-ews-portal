import { FaBell } from "react-icons/fa";

function Navbar() {
  return (
    <div className="bg-white p-5 rounded-3xl shadow-md flex justify-between items-center">

      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Student Dashboard
        </h1>

        <p className="text-slate-500 mt-1">
          Welcome back 👋
        </p>
      </div>

      <div className="flex items-center gap-6">

        <div className="relative">
          <FaBell className="text-2xl text-slate-600" />

          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 rounded-full">
            3
          </span>
        </div>

        <div className="w-12 h-12 rounded-full bg-blue-500"></div>

      </div>

    </div>
  );
}

export default Navbar;
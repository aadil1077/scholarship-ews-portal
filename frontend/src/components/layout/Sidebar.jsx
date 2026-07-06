import {
  FaHome,
  FaFileAlt,
  FaBell,
  FaUser,
  FaSignOutAlt,
} from "react-icons/fa";

function Sidebar() {
  return (
    <div className="w-72 min-h-screen bg-slate-900 text-white p-6">

      <h1 className="text-3xl font-bold mb-12">
        Portal
      </h1>

      <ul className="space-y-4">

        <li className="bg-blue-600 p-4 rounded-2xl flex items-center gap-4 cursor-pointer">
          <FaHome />
          Dashboard
        </li>

        <li className="hover:bg-slate-800 p-4 rounded-2xl flex items-center gap-4 cursor-pointer transition">
          <FaFileAlt />
          Applications
        </li>

        <li className="hover:bg-slate-800 p-4 rounded-2xl flex items-center gap-4 cursor-pointer transition">
          <FaBell />
          Notifications
        </li>

        <li className="hover:bg-slate-800 p-4 rounded-2xl flex items-center gap-4 cursor-pointer transition">
          <FaUser />
          Profile
        </li>

      </ul>

      <button className="mt-20 flex items-center gap-3 text-red-400 hover:text-red-300">
        <FaSignOutAlt />
        Logout
      </button>

    </div>
  );
}

export default Sidebar;
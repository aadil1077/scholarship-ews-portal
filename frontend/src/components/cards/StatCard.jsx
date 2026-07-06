import { motion } from "framer-motion";

function StatCard({ title, value, color }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white p-6 rounded-3xl shadow-md border border-slate-100"
    >
      <h2 className="text-slate-500 font-medium">
        {title}
      </h2>

      <p className={`text-4xl font-bold mt-4 ${color}`}>
        {value}
      </p>
    </motion.div>
  );
}

export default StatCard;
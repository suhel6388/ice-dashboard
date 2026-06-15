import { FiBarChart2 } from "react-icons/fi";

export default function ReportFilter({ value, onChange }) {
  return (
    <div className="flex justify-between gap-3 py-5">
      
      {/* Label */}
      <div className="flex items-center gap-2 justify-between  px-4 py-2 rounded-xl bg-slate-900 text-white shadow-md mt-5">
        <FiBarChart2 size={18} />
        <span className="font-semibold">Report</span>
      </div>

      {/* Filter */}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="
            appearance-none
            pl-5 pr-12 py-3
            rounded-2xl
           bg-gradient-to-r from-[#f59e0b]  to-[#f59e0b]
            text-white
            font-semibold
            shadow-lg
            shadow-blue-500/40
            border border-white/20
            cursor-pointer
            transition-all
            duration-300
            hover:scale-105
            hover:shadow-2xl
            hover:shadow-blue-500/50
            focus:outline-none
            focus:ring-4
            focus:ring-blue-300/30
          "
        >
          <option value="weekly" className="text-black">
            Weekly
          </option>
          <option value="weekly" className="text-black">
           Today
          </option>
          <option value="monthly" className="text-black">
            Monthly
          </option>
          <option value="3month" className="text-black">
            3 Months
          </option>
          <option value="6month" className="text-black">
            6 Months
          </option>
          <option value="yearly" className="text-black">
            Yearly
          </option>
        </select>

        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white pointer-events-none">
          ▼
        </div>
      </div>
    </div>
  );
}
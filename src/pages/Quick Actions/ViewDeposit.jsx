import React, { useState, useEffect, useMemo, useRef } from "react";
import { supabase_client } from "../../utils/supabaseClient";
import * as XLSX from "xlsx";
import BackButton from "../../components/Backbutton";
import { ArrowUp } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const PAGE_SIZE = 10;

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

const DATE_FILTERS = [
  { label: "All", value: "all" },
  { label: "Today", value: "today" },
  { label: "Last 7 Days", value: "week" },
  { label: "Last 30 Days", value: "month" },
  { label: "This Year", value: "year" },
];

export default function ViewDepositFee() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [dateFilter, setDateFilter] = useState("all");
  const [showScrollTop, setShowScrollTop] = useState(false);

  const scrollContainerRef = useRef(null);

  const [summary, setSummary] = useState({
    totalAmount: 0,
    totalCount: 0,
    todayAmount: 0,
    weekAmount: 0,
  });
  const [courseChartData, setCourseChartData] = useState([]);
  const [paymentChartData, setPaymentChartData] = useState([]);

  // Scroll listener on the inner div instead of window
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const handleScroll = () => {
      setShowScrollTop(el.scrollTop > 300);
    };

    el.addEventListener("scroll", handleScroll);
    return () => el.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getDateRange = (filter) => {
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    switch (filter) {
      case "today":
        return { from: todayStr, to: todayStr };
      case "week": {
        const weekAgo = new Date();
        weekAgo.setDate(today.getDate() - 6);
        return { from: weekAgo.toISOString().split("T")[0], to: todayStr };
      }
      case "month": {
        const monthAgo = new Date();
        monthAgo.setDate(today.getDate() - 29);
        return { from: monthAgo.toISOString().split("T")[0], to: todayStr };
      }
      case "year": {
        const yearStart = new Date(today.getFullYear(), 0, 1);
        return { from: yearStart.toISOString().split("T")[0], to: todayStr };
      }
      default:
        return null;
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [page, search, dateFilter]);

  useEffect(() => {
    fetchSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, dateFilter]);

  const applyFilters = (query) => {
    if (search.trim()) {
      query = query.or(
        `s_name.ilike.%${search}%,student_id.ilike.%${search}%,receipt_id.ilike.%${search}%`
      );
    }

    const range = getDateRange(dateFilter);
    if (range) {
      query = query.gte("date", range.from).lte("date", range.to);
    }

    return query;
  };

  const fetchRecords = async () => {
    setLoading(true);
    const from = (page - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    let query = supabase_client
      .from("add_fee")
      .select("*", { count: "exact" })
      .order("date", { ascending: false })
      .range(from, to);

    query = applyFilters(query);

    const { data, count, error } = await query;
    if (!error) {
      setRecords(data || []);
      setTotalCount(count || 0);
    } else {
      console.error(error);
    }
    setLoading(false);
  };

  const fetchSummary = async () => {
    let query = supabase_client
      .from("add_fee")
      .select("fee_amt, course, payment_mode, date");

    query = applyFilters(query);

    const { data, error } = await query;
    if (error) {
      console.error(error);
      return;
    }

    const today = new Date().toISOString().split("T")[0];
    const weekAgo = new Date();
    weekAgo.setDate(new Date().getDate() - 6);
    const weekAgoStr = weekAgo.toISOString().split("T")[0];

    let totalAmount = 0;
    let todayAmount = 0;
    let weekAmount = 0;
    const courseMap = {};
    const paymentMap = {};

    (data || []).forEach((r) => {
      const amt = Number(r.fee_amt) || 0;
      totalAmount += amt;

      if (r.date === today) todayAmount += amt;
      if (r.date >= weekAgoStr) weekAmount += amt;

      const courseKey = r.course || "Unknown";
      courseMap[courseKey] = (courseMap[courseKey] || 0) + amt;

      const payKey = r.payment_mode || "Unknown";
      paymentMap[payKey] = (paymentMap[payKey] || 0) + amt;
    });

    setSummary({
      totalAmount,
      totalCount: data.length,
      todayAmount,
      weekAmount,
    });

    setCourseChartData(
      Object.entries(courseMap).map(([name, value]) => ({ name, value }))
    );
    setPaymentChartData(
      Object.entries(paymentMap).map(([name, value]) => ({ name, value }))
    );
  };

  const totalPages = useMemo(
    () => Math.ceil(totalCount / PAGE_SIZE) || 1,
    [totalCount]
  );

  const exportToExcel = async () => {
    let query = supabase_client
      .from("add_fee")
      .select("*")
      .order("date", { ascending: false });

    query = applyFilters(query);

    const { data, error } = await query;
    if (error) {
      console.error(error);
      return;
    }

    const exportData = data.map((r) => ({
      "Student ID": r.student_id,
      "Student Name": r.s_name,
      Course: r.course,
      Date: r.date,
      "Receipt No": r.receipt_no,
      "Receipt ID": r.id,
      "Fee Amount": r.fee_amt,
      Mobile: r.mob,
      "Submitted By": r.submit_by,
      "Payment Mode": r.payment_mode,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "DepositFee");
    XLSX.writeFile(wb, `Deposit_Fee_Records_${Date.now()}.xlsx`);
  };

  return (
    <div
      ref={scrollContainerRef}
      className="relative h-screen overflow-y-auto p-4"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-3">
          <BackButton />
          Deposit Fee Records
        </h2>

        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search by name, ID or receipt..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            onClick={exportToExcel}
            className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-md transition whitespace-nowrap"
          >
            Export to Excel
          </button>
        </div>
      </div>

      {/* Date Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-4">
        {DATE_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => {
              setDateFilter(f.value);
              setPage(1);
            }}
            className={`px-3 py-1.5 text-sm rounded-full border transition ${
              dateFilter === f.value
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
          <p className="text-xs text-gray-500 uppercase">Total Collected</p>
          <p className="text-2xl font-bold text-green-700 mt-1">
           ₹{Number(summary.totalAmount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}
          </p>
          <p className="text-xs text-gray-400 mt-1">{summary.totalCount} records</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
          <p className="text-xs text-gray-500 uppercase">Today</p>
          <p className="text-2xl font-bold text-blue-700 mt-1">
                    ₹{Number(summary.todayAmount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
          <p className="text-xs text-gray-500 uppercase">Last 7 Days</p>
          <p className="text-2xl font-bold text-purple-700 mt-1">
                    ₹{Number(summary.weekAmount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
          <p className="text-xs text-gray-500 uppercase">Avg / Record</p>
          <p className="text-2xl font-bold text-orange-700 mt-1">
            ₹
            {summary.totalCount
              ? (summary.totalAmount / summary.totalCount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
              : "0.00"}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">
            Collection by Course
          </h3>
          {courseChartData.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-10">No data</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={courseChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => `₹${Number(v).toFixed(2)}`} />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">
            Collection by Payment Mode
          </h3>
          {paymentChartData.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-10">No data</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={paymentChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {paymentChartData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `₹${Number(v).toFixed(2)}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
        <table className="min-w-full text-sm text-left">
          <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
            <tr>
            <th className="px-4 py-3">Sr no</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Student ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Course</th>
              <th className="px-4 py-3">Receipt No</th>
              
              <th className="px-4 py-3">Fee Amount</th>
              <th className="px-4 py-3">Mobile</th>
              <th className="px-4 py-3">Submitted By</th>
              <th className="px-4 py-3">Payment Mode</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan="10" className="text-center py-6 text-gray-500">
                  Loading...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan="10" className="text-center py-6 text-gray-500">
                  No records found
                </td>
              </tr>
            ) : (
              records.map((r) => (
                <tr
                  key={`${r.id}-${r.receipt_no}-${r.student_id}`}
                  className="hover:bg-gray-50"
                >
                    <td className="px-4 py-2">{r.id}</td>
                  <td className="px-4 py-2 whitespace-nowrap">{r.date}</td>
                  <td className="px-4 py-2">{r.student_id}</td>
                  <td className="px-4 py-2">{r.s_name}</td>
                  <td className="px-4 py-2">{r.course}</td>
                  <td className="px-4 py-2">{r.receipt_no}</td>
                  
                  <td className="px-4 py-2 font-medium text-green-700">
                      ₹{Number(r.fee_amt).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}
                  </td>
                  <td className="px-4 py-2">{r.mob}</td>
                  <td className="px-4 py-2">{r.submit_by}</td>
                  <td className="px-4 py-2">{r.payment_mode}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4">
        <span className="text-sm text-gray-600">
          Page {page} of {totalPages} ({totalCount} records)
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1 text-sm rounded-md border border-gray-300 disabled:opacity-50 hover:bg-gray-100"
          >
            Previous
          </button>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-3 py-1 text-sm rounded-md border border-gray-300 disabled:opacity-50 hover:bg-gray-100"
          >
            Next
          </button>
        </div>
      </div>

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg transition-all z-50"
          aria-label="Scroll to top"
        >
          <ArrowUp size={20} />
        </button>
      )}
    </div>
  );
}
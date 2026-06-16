import React, { useState, useEffect } from "react";
import { PiStudentDuotone } from "react-icons/pi";
import { BiSolidInstitution } from "react-icons/bi";
import { SiDepositphotos } from "react-icons/si";
import Barchart from "../charts/Barchart";
import Piechart from "../charts/Piechart";
import LabelPieChart from "../charts/Pie_withLabel";
import DonutChart from "../charts/Donutchart";
import { supabase_client } from "../utils/supabaseClient";
import LoadingSpinner from "../components/Loadingspiner";
import DashboardFilter from "../components/Filterlist";
import Carddashboard from "../components/Carddashboard";
import { getAllFilteredData } from "../utils/functions/FilterData";
import ProfileMenu from "../components/Profilemmennu";

const RANGE_LABELS = {
  today: "Today",
  weekly: "Weekly",
  monthly: "Monthly",
  "3month": "3 Month",
  "6month": "6 Month",
  yearly: "Yearly",
};

const Home = () => {
  const [range, setRange] = useState("monthly");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [students, setStudents] = useState([]);
  const [fees, setFees] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const [totaldeposit, setTotaldeposit] = useState(0);
  const [weekly, setWeekly] = useState(0);
  const [today, setToday] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchWeeklyDeposit = async (isActive) => {
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);

      const { data, error } = await supabase_client
        .from("register_students")
        .select("deposit_fee")
        .gte("admision_date", lastWeek.toISOString());

      if (error) {
        console.log(error);
        return;
      }

      const weeklyDeposit = data.reduce(
        (sum, item) => sum + Number(item.deposit_fee || 0),
        0
      );
      if (isActive) setWeekly(weeklyDeposit);
    };

    const fetchTodayDeposit = async (isActive) => {
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      const { data, error } = await supabase_client
        .from("register_students")
        .select("deposit_fee")
        .gte("admision_date", startOfToday.toISOString());

      if (error) {
        console.log(error);
        return;
      }

      const todayDeposit = data.reduce(
        (sum, item) => sum + Number(item.deposit_fee || 0),
        0
      );
      if (isActive) setToday(todayDeposit);
    };

    const loadAll = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await getAllFilteredData(range);
        if (!active) return;

        const studentRows = result.register_students || [];
        const feeRows = result.add_fee || [];
        const expenseRows = result.add_expenses || [];

        setStudents(studentRows);
        setFees(feeRows);
        setExpenses(expenseRows);

        const totalDeposit = studentRows.reduce(
          (sum, s) => sum + Number(s.deposit_fee || 0),
          0
        );
        setTotaldeposit(totalDeposit);

        await Promise.all([fetchWeeklyDeposit(active), fetchTodayDeposit(active)]);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAll();
    return () => {
      active = false;
    };
  }, [range]);

  const rangeLabel = RANGE_LABELS[range] || "Monthly";

  // Bar chart: number of students registered per date (admision_date)
  const registrationCountByDate = students.reduce((acc, s) => {
    const dateKey = s.admision_date
      ? new Date(s.admision_date).toLocaleDateString()
      : "Unknown";
    const existing = acc.find((row) => row.date === dateKey);
    if (existing) {
      existing.count += 1;
    } else {
      acc.push({ date: dateKey, count: 1 });
    }
    return acc;
  }, []);

  // Pie chart: total fee collected grouped by student name (filtered by range)
  const feeCollectionByStudent = fees.reduce((acc, f) => {
    const name = f.s_name || f.student_name || "Unknown";
    const amount = Number(f.amount || 0);
    const existing = acc.find((row) => row.s_name === name);
    if (existing) {
      existing.amount += amount;
    } else {
      acc.push({ s_name: name, amount });
    }
    return acc;
  }, []);

  const totalFeeCollected = fees.reduce(
    (sum, f) => sum + Number(f.amount || 0),
    0
  );

  const totalExpenses = expenses.reduce(
    (sum, e) => sum + Number(e.amount || 0),
    0
  );

  return (
    <div className="w-full min-h-screen overflow-y-auto p-2 sm:p-4 lg:p-5">
      <div
        className="w-full min-h-screen flex flex-col gap-4 text-base sm:text-lg lg:text-xl
        text-black font-semibold relative
        scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent
        px-2 sm:px-4 py-12 sm:py-16"
      >
       
        {/* Header */}
        <div className="flex justify-between items-center w-full">
           <ProfileMenu/>
          <p className="text-sm sm:text-lg md:text-xl text-gray-500">
            Home /<span className="text-emerald-500 ml-1 ">Dashboard </span>
          </p>
        </div>

        {loading && <LoadingSpinner />}
        {error && <p className="text-red-500">{error}</p>}
        

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 w-full max-w-7xl mx-auto">
          <Carddashboard
            title={`${rangeLabel} Deposit`}
            amount_value={totaldeposit}
            icon={<SiDepositphotos />}
          />
          <Carddashboard
            title="Weekly Deposit"
            amount_value={weekly}
            icon={<SiDepositphotos />}
          />
          <Carddashboard
            title="Today Deposit"
            amount_value={today}
            icon={<PiStudentDuotone />}
          />
          <Carddashboard
            title={`${rangeLabel} Admissions`}
            amount_value={students.length}
            icon={<PiStudentDuotone />}
          />
          <Carddashboard
            title={`${rangeLabel} Fee Collection`}
            amount_value={totalFeeCollected}
            icon={<PiStudentDuotone />}
          />
          <Carddashboard
            title={`${rangeLabel} Expenses`}
            amount_value={totalExpenses}
            icon={<BiSolidInstitution />}
          />
        </div>

        {/* Filter */}
        <div className="w-full max-w-7xl mx-auto">
          <DashboardFilter value={range} onChange={setRange} />
        </div>

        {/* Charts */}
        <div className="chart-section w-full max-w-7xl mx-auto">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full items-stretch">
            {/* Student registrations - Bar */}
            <div className="w-full overflow-x-auto bg-white rounded-xl shadow p-4 flex flex-col items-center">
              <h3 className="text-sm sm:text-base mb-2 text-gray-600">
                {rangeLabel} Student Registrations
              </h3>
              <Barchart
                data_is={registrationCountByDate}
                Xdata="date"
                barData="count"
                width={700}
                height={250}
              />
            </div>

            {/* Fee collection - Pie */}
            <div className="w-full overflow-x-auto bg-white rounded-xl shadow p-4">
              <h3 className="text-sm sm:text-base mb-2 text-gray-600">
                {rangeLabel} Fee Collection
              </h3>
              <div className="w-full">
                <Piechart
                  data_is={feeCollectionByStudent}
                  data_key="amount"
                  name_key="s_name"
                />
              </div>
            </div>

            {/* Deposit fee - Label Pie */}
            <div className="w-full overflow-x-auto bg-white rounded-xl shadow p-4 flex flex-col items-center">
              <h3 className="text-sm sm:text-base mb-2 text-gray-600">
                {rangeLabel} Deposit Fee
              </h3>
              <LabelPieChart data_is={students} data_key="deposit_fee"  />
            </div>

            {/* Expenses - Donut */}
            <div className="w-full overflow-x-auto bg-white rounded-xl shadow p-4 flex flex-col items-center">
              <h3 className="text-sm sm:text-base mb-2 text-gray-600">
                {rangeLabel} Expenses
              </h3>
              <DonutChart
                data_is={expenses}
                data_Key="amount"
                name_Key="expense_name"
              />
            </div>
          </div>
        </div>

        {/* Expense Table */}
        <div className="w-full max-w-7xl mx-auto bg-white rounded-xl shadow p-4 overflow-x-auto">
          <h3 className="text-sm sm:text-base mb-3 text-gray-600">
            {rangeLabel} Expenses List
          </h3>
          <table className="min-w-full text-sm sm:text-base text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500">
                <th className="py-2 px-3 whitespace-nowrap">Date</th>
                <th className="py-2 px-3 whitespace-nowrap">Expense Name</th>
                <th className="py-2 px-3 whitespace-nowrap">Amount</th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-3 px-3 text-center text-gray-400">
                    No expenses found for {rangeLabel.toLowerCase()} range
                  </td>
                </tr>
              ) : (
                expenses.map((exp, idx) => (
                  <tr key={exp.id || idx} className="border-b border-gray-100">
                    <td className="py-2 px-3 whitespace-nowrap">
                      {exp.date ? new Date(exp.date).toLocaleDateString() : "-"}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      {exp.expense_name || "-"}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      {Number(exp.amount || 0).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Home;
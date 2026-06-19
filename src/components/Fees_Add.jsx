import React, { useState, useEffect } from 'react';
import { GrClose } from "react-icons/gr";
import { supabase_client } from '../utils/supabaseClient';
import toast, { Toaster } from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import Loader from './Loader';
import { pdf } from '@react-pdf/renderer';
import { useLocation } from "react-router-dom";

import generateStudentID from '../components/Student_id'
import LoadingSpinner from './Loadingspiner';
import { FaCalendarAlt } from 'react-icons/fa';
import Installmentupdate from '../utils/functions/Payinstallment';
import { ReceiptDocument } from './invoice/Receipt';

const FeesAdd = ({ close }) => {
  const today = new Date();
  const todayDate = today.toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      date: todayDate,
    },
  });

  const studentID = watch("student_id");

  const [loading, setLoading] = useState(false);

  // =========================
  // SEARCH STUDENT
  // =========================

  const handleSearch = async (id) => {

    if (!id?.trim()) return;

    const toastId = toast.loading("Searching Student...");

    try {

      const { data, error } = await supabase_client
        .from("register_students")
        .select("*")
        .eq("student_id", id)
        .maybeSingle();

      toast.dismiss(toastId);

      if (error) {
        toast.error(error.message);
        return;
      }

      if (!data) {
        toast.error("Student not found!");
        return;
      }

      toast.success("Student Found");

      // Autofill
      setValue("s_name", data.s_name || "");
      setValue("f_name", data.f_name || "");
      setValue("course", data.course || "");
      setValue("mob", data.mob || "");

    } catch (error) {

      toast.dismiss(toastId);
      toast.error("Something went wrong");

    }
  };

  // =========================
  // AUTO SEARCH
  // =========================

  useEffect(() => {

    if (studentID?.length >= 8) {
      handleSearch(studentID);
    }

  }, [studentID]);

  // =========================
  // SUBMIT
  // =========================

  const onSubmit = async (formData) => {

    setLoading(true);

    const toastId = toast.loading("Submitting Fee...");

    try {

      // Cast fee_amt to number before inserting
      const feeAmount = Number(formData?.fee_amt ?? 0);

      // =========================
      // INSERT FEE
      // =========================

      const { data: saveRecordRaw, error: insertError } = await supabase_client
        .from("add_fee")
        .insert([{ ...formData, fee_amt: feeAmount }])
        .select()
        .maybeSingle();

      if (insertError) {

        toast.dismiss(toastId);
        toast.error(insertError.message);
        setLoading(false);
        return;
      }

      // Fallback: if RLS blocks select-after-insert, saveRecordRaw will be null.
      // Reconstruct a usable record from the form data so the receipt still works.
      const saveRecord = saveRecordRaw ?? { ...formData, fee_amt: feeAmount };

      // =========================
      // GET STUDENT DATA
      // =========================

      const {
        data: studentData,
        error: studentError,
      } = await supabase_client
        .from("register_students")
        .select("*")
        .eq("student_id", formData.student_id)
        .maybeSingle();

      if (studentError) {

        toast.dismiss(toastId);
        toast.error(studentError.message);
        setLoading(false);
        return;
      }

      if (!studentData) {

        toast.dismiss(toastId);
        toast.error("Student not found — check the Student ID");
        setLoading(false);
        return;
      }

      // =========================
      // SAFE CALCULATION
      // =========================

      const currentDepositFee = Number(studentData?.deposit_fee ?? 0);
      const newDepositFee = currentDepositFee + feeAmount;

      // =========================
      // UPDATE STUDENT TABLE
      // =========================

      const { error: updateError } = await supabase_client
        .from("register_students")
        .update({
          deposit_fee: newDepositFee,
        })
        .eq("student_id", formData.student_id);

      if (updateError) {

        toast.dismiss(toastId);
        toast.error(updateError.message);
        setLoading(false);
        return;
      }

      // =========================
      // UPDATE INSTALLMENT RECORD
      // =========================

      try {
        await Installmentupdate(formData.student_id, feeAmount);
      } catch (installmentErr) {
        console.log("Installment update failed:", installmentErr);
        toast.error("Fee saved, but installment record failed to update");
      }

      toast.dismiss(toastId);
      toast.success("Fee Added Successfully");

      // =========================
      // GENERATE PDF
      // =========================

      const courseFee = Number(studentData?.course_fee ?? 0);
      const dueAmount = courseFee - newDepositFee;

      const receiptData = {
        ...saveRecord,
        f_name: studentData?.f_name ?? "",
        no_of_installments: studentData?.no_of_installments ?? "-",
        dueAmount,
      };

      try {
        const blob = await pdf(<ReceiptDocument data={receiptData} />).toBlob();
        const url = URL.createObjectURL(blob);

        window.open(url, "_blank");

        // Release the blob URL once the new tab has had a chance to load it.
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      } catch (pdfErr) {
        console.log("Receipt generation failed:", pdfErr);
        toast.error("Fee saved, but receipt could not be generated");
      }

      reset({ date: todayDate });

    } catch (error) {

      toast.dismiss(toastId);
      toast.error("Something went wrong!");
      console.log(error);

    }

    setLoading(false);
  };

  return (
    <div
      data-aos="flip-left"
      className="min-h-screen fixed inset-0 z-50 flex items-center justify-center 
      bg-black/40 backdrop-blur-sm"
    >

      <div
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(244,114,182,0.25), transparent 70%), #000000",
        }}
        className="min-h-screen w-full sm:w-4/5 md:w-2/3 lg:w-1/2 
        flex flex-col items-center justify-center p-4 sm:p-5
        rounded-sm backdrop-blur-lg bg-white/10 border overflow-y-auto"
      >

        <h1
          className="text-2xl sm:text-4xl font-semibold 
          bg-[radial-gradient(ellipse_at_left,_var(--tw-gradient-stops))]
          from-teal-500 via-purple-500 to-red-500
          text-transparent bg-clip-text mb-4"
        >
          Deposit Fee
        </h1>

        <Toaster position="top-right" reverseOrder={false} />

        <form
          onSubmit={handleSubmit(onSubmit)}

          className="relative shadow-xl p-4 sm:p-6 w-full max-w-[600px]
          grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 text-white"
        >

          <GrClose
            onClick={close}
            className="absolute top-2 right-2 cursor-pointer"
          />

          {/* Student ID */}
          <div className="flex flex-col">

            <label className="text-xl mb-1 text-gray-200">
              Student ID
            </label>

            <input
              {...register("student_id", {
                required: "Student ID is required",
              })}
              onChange={(e) =>
                setValue(
                  "student_id",
                  e.target.value.toUpperCase()
                )
              }
              type="text"
              className="glass-input text-gray-400 px-5 py-2 rounded-md outline-none bg-transparent border-2"
            />

            {errors.student_id && (
              <p className="text-red-500 text-sm">
                {errors.student_id.message}
              </p>
            )}

          </div>

          {/* Student Name */}
          <div className="flex flex-col">

            <label className="text-xl mb-1 text-gray-200">
              Student Name
            </label>

            <input
              {...register("s_name", {
                required: "Student Name is required",
              })}
              type="text"
              className="glass-input text-gray-400 px-5 py-2 rounded-md outline-none bg-transparent border-2"
            />

            {errors.s_name && (
              <p className="text-red-500 text-sm">
                {errors.s_name.message}
              </p>
            )}

          </div>

          {/* Father Name */}
          <div className="flex flex-col">

            <label className="text-xl mb-1 text-gray-200">
              Student Father Name
            </label>

            <input
              {...register("f_name", {
                required: "Father Name is required",
              })}
              type="text"
              className="glass-input text-gray-400 px-5 py-2 rounded-md outline-none bg-transparent border-2"
            />

            {errors.f_name && (
              <p className="text-red-500 text-sm">
                {errors.f_name.message}
              </p>
            )}

          </div>

          {/* Fee Amount */}
          <div className="flex flex-col">

            <label className="text-xl mb-1 text-gray-200">
              Fee Amount
            </label>

            <input
              {...register("fee_amt", {
                required: "Fee Amount is required",
                min: { value: 1, message: "Fee Amount must be greater than 0" },
              })}
              type="number"
              min="1"
              step="any"
              className="glass-input text-gray-400 px-5 py-2 rounded-md outline-none bg-transparent border-2"
            />

            {errors.fee_amt && (
              <p className="text-red-500 text-sm">
                {errors.fee_amt.message}
              </p>
            )}

          </div>

          {/* Payment Mode */}
          <div className="flex flex-col">
            <label className="text-xl mb-1 text-gray-200">
              Payment Mode
            </label>

            <select
              {...register("payment_mode", {
                required: "Payment Mode is required",
              })}
              className="glass-input text-white px-5 py-2 rounded-md outline-none bg-transparent border-2 border-gray-600"
            >
              <option value="" className="bg-gray-900 text-gray-300">
                Select Payment Mode
              </option>
              <option value="CASH" className="bg-gray-900 text-white">
                Cash
              </option>
              <option value="UPI" className="bg-gray-900 text-white">
                UPI
              </option>
              <option value="NET_BANKING" className="bg-gray-900 text-white">
                Net Banking
              </option>
              <option value="CHEQUE" className="bg-gray-900 text-white">
                Cheque
              </option>
            </select>

            {errors.payment_mode && (
              <p className="text-red-500 text-sm">
                {errors.payment_mode.message}
              </p>
            )}
          </div>

          {/* Course */}
          <div className="flex flex-col">

            <label className="text-xl mb-1 text-gray-200">
              Course
            </label>

            <input
              {...register("course", {
                required: "Course is required",
              })}
              type="text"
              className="glass-input text-gray-400 px-5 py-2 rounded-md outline-none bg-transparent border-2"
            />

            {errors.course && (
              <p className="text-red-500 text-sm">
                {errors.course.message}
              </p>
            )}

          </div>

          {/* Date */}
          <div className="flex flex-col relative">

            <label className="text-xl mb-1 text-gray-200">
              Date
            </label>

            <input
              {...register("date", {
                required: "Date is required",
              })}
              type="date"
              className="white-date-icon glass-input text-gray-400 rounded-md outline-none bg-transparent border-2 px-4 py-2 pr-10"
            />

            {errors.date && (
              <p className="text-red-500 text-sm">
                {errors.date.message}
              </p>
            )}

          </div>

          {/* Receipt No */}
          <div className="flex flex-col">

            <label className="text-xl mb-1 text-gray-200">
              Receipt No
            </label>

            <input
              {...register("receipt_no", {
                required: "Receipt No is required",
              })}
              type="text"
              className="glass-input text-gray-400 px-5 py-2 rounded-md outline-none bg-transparent border-2"
            />

            {errors.receipt_no && (
              <p className="text-red-500 text-sm">
                {errors.receipt_no.message}
              </p>
            )}

          </div>

          {/* Submit By */}
          <div className="flex flex-col">

            <label className="text-xl mb-1 text-gray-200">
              Submit By
            </label>

            <input
              {...register("submit_by", {
                required: "Submit By is required",
              })}
              type="text"
              className="glass-input text-gray-400 px-5 py-2 rounded-md outline-none bg-transparent border-2"
            />

            {errors.submit_by && (
              <p className="text-red-500 text-sm">
                {errors.submit_by.message}
              </p>
            )}

          </div>

          {/* Mobile */}
          <div className="flex flex-col">

            <label className="text-xl mb-1 text-gray-200">
              Mobile
            </label>

            <input
              {...register("mob", {
                required: "Mobile number is required",
                pattern: {
                  value: /^[6-9]\d{9}$/,
                  message: "Enter a valid 10-digit mobile number",
                },
              })}
              type="text"
              maxLength={10}
              className="glass-input text-gray-400 px-5 py-2 rounded-md outline-none bg-transparent border-2"
            />

            {errors.mob && (
              <p className="text-red-500 text-sm">
                {errors.mob.message}
              </p>
            )}

          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="col-span-1 sm:col-span-2 mt-2 bg-blue-500/70 hover:bg-blue-600/80 transition py-2 rounded-xl disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Submitting..." : "Submit"}
          </button>

        </form>

      </div>

    </div>
  );
};

export default FeesAdd;
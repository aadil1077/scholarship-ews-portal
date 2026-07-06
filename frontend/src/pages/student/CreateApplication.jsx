import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { createApplication, uploadFile, } from "../../api/applicationApi";



function CreateApplication() {
  const initialFormData = {
  application_type: "scholarship",
  full_name: "",
  father_name: "",
  date_of_birth: "",
  gender: "",
  category: "",
  annual_income: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  phone: "",
  institution: "",
  course: "",
  year_of_study: "",
  bank_account: "",
  ifsc_code: "",
  purpose: "",
  document_ids: [],
};
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  // const [selectedFile, setSelectedFile] = useState(null);
  const [incomeCertificate, setIncomeCertificate] = useState(null);
  const [aadhaarCard, setAadhaarCard] = useState(null);
  const [bonafideCertificate, setBonafideCertificate] = useState(null);
  const incomeRef = useRef(null);
  const aadhaarRef = useRef(null);
  const bonafideRef = useRef(null);


  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    setLoading(true);

    const uploadedDocs = [];

if (incomeCertificate) {
  const file = await uploadFile(incomeCertificate);
  uploadedDocs.push(file.id);
}

if (aadhaarCard) {
  const file = await uploadFile(aadhaarCard);
  uploadedDocs.push(file.id);
}

if (bonafideCertificate) {
  const file = await uploadFile(bonafideCertificate);
  uploadedDocs.push(file.id);
}
    console.log("Uploaded Docs:", uploadedDocs);
    await createApplication({
  ...formData,
   document_ids: uploadedDocs,
});

    toast.success("Application Submitted Successfully!");

    setFormData(initialFormData);

    setIncomeCertificate(null);
    setAadhaarCard(null);
    setBonafideCertificate(null);

    incomeRef.current.value = "";
    aadhaarRef.current.value = "";
    bonafideRef.current.value = "";

    // Optional redirect after 2 sec
    // setTimeout(() => {
    //   navigate("/my-applications");
    // }, 2000);

  } catch (error) {
    console.error(error);

    toast.error("Failed to submit application");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-3xl shadow-lg">
        <h1 className="text-3xl font-bold mb-2">
          New Application
        </h1>

        <p className="text-gray-500 mb-8">
          Fill in the details below to apply for Scholarship or EWS Certificate.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Application Type */}
          <div>
            <label className="block mb-2 font-medium">
              Application Type
            </label>

            <select
              name="application_type"
              value={formData.application_type}
              onChange={handleChange}
              className="w-full border p-3 rounded-xl"
              required
            >
              <option value="scholarship">
                Scholarship
              </option>
              <option value="ews">
                EWS Certificate
              </option>
            </select>
          </div>

          {/* Personal Details */}
          <input
            type="text"
            name="full_name"
            placeholder="Full Name"
            value={formData.full_name}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          <input
            type="text"
            name="father_name"
            placeholder="Father Name"
            value={formData.father_name}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          <input
            type="date"
            name="date_of_birth"
            value={formData.date_of_birth}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          <input
            type="text"
            name="gender"
            placeholder="Gender"
            value={formData.gender}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          <input
            type="text"
            name="category"
            placeholder="Category"
            value={formData.category}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          <input
            type="number"
            name="annual_income"
            placeholder="Annual Income"
            value={formData.annual_income}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          {/* Address */}
          <textarea
            name="address"
            placeholder="Address"
            rows="3"
            value={formData.address}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          <input
            type="text"
            name="city"
            placeholder="City"
            value={formData.city}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          <input
            type="text"
            name="state"
            placeholder="State"
            value={formData.state}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          <input
            type="text"
            name="pincode"
            placeholder="Pincode"
            value={formData.pincode}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          <input
            type="text"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          {/* Education */}
          <input
            type="text"
            name="institution"
            placeholder="Institution Name"
            value={formData.institution}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          <input
            type="text"
            name="course"
            placeholder="Course"
            value={formData.course}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          <input
            type="text"
            name="year_of_study"
            placeholder="Year Of Study"
            value={formData.year_of_study}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          {/* Bank Details */}
          <input
            type="text"
            name="bank_account"
            placeholder="Bank Account Number"
            value={formData.bank_account}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

          <input
            type="text"
            name="ifsc_code"
            placeholder="IFSC Code"
            value={formData.ifsc_code}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
            
          />

          {/* Purpose */}
          <textarea
            name="purpose"
            placeholder="Purpose of Application"
            rows="4"
            value={formData.purpose}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
            required
          />

         {/* Documents Upload */}

<div>
  <label className="block mb-2 font-medium">
    Income Certificate
  </label>

  <input
    ref={incomeRef}
    type="file"
    accept=".pdf,.jpg,.jpeg,.png"
    onChange={(e) =>
      setIncomeCertificate(e.target.files[0])
    }
    className="w-full border p-3 rounded-xl"
    required
  />

  {incomeCertificate && (
    <p className="text-sm text-green-600 mt-2">
      ✓ {incomeCertificate.name}
    </p>
  )}
</div>

<div>
  <label className="block mb-2 font-medium">
    Aadhaar Card
  </label>

  <input
    ref={aadhaarRef}
    type="file"
    accept=".pdf,.jpg,.jpeg,.png"
    onChange={(e) =>
      setAadhaarCard(e.target.files[0])
    }
    className="w-full border p-3 rounded-xl"
    required
  />

  {aadhaarCard && (
    <p className="text-sm text-green-600 mt-2">
      ✓ {aadhaarCard.name}
    </p>
  )}
</div>

<div>
  <label className="block mb-2 font-medium">
    Bonafide Certificate
  </label>

  <input
    ref={bonafideRef}
    type="file"
    accept=".pdf,.jpg,.jpeg,.png"
    onChange={(e) =>
      setBonafideCertificate(e.target.files[0])
    }
    className="w-full border p-3 rounded-xl"
    required
  />

  {bonafideCertificate && (
    <p className="text-sm text-green-600 mt-2">
      ✓ {bonafideCertificate.name}
    </p>
  )}
</div>

          {/* Submit Button (UI only for now) */}
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
             disabled={loading}
          >
            {loading ? "Submitting..." : "Submit Application"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateApplication;
import { useState } from "react";
import "./Registration.css";

const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbw1tuk89bCYa84aqHiq1GRKRxxs_dL2AqzrieNXIdKVNNrHGff0HxiNbjVmRJ7L_8FcGg/exec";

function Registration({ onBack }) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    contactNumber: "",
    townVillage: "",
    playerRole: "",
    battingStyle: "",
    bowlingStyle: "",
    tshirtName: "",
    tshirtNumber: "",
    tshirtSize: "",
    playerPhoto: null,

    // Payment Information
    paymentReference: "",
    paymentStarted: false,
  });

  const [preview, setPreview] = useState("");

  function handleChange(e) {
    const { name, value, files } = e.target;

    if (name === "playerPhoto") {
      const file = files?.[0];
      if (!file) return;

      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        alert("Please upload JPG, PNG or WEBP image.");
        e.target.value = "";
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        alert("Photo size must be under 2 MB.");
        e.target.value = "";
        return;
      }

      setForm((prev) => ({ ...prev, playerPhoto: file }));
      setPreview(URL.createObjectURL(file));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  }

  const OWNER_UPI_ID = "8626016605@kotakbank";
  const OWNER_NAME = "Himanshu Yadav";

  function handlePayNow() {
  const formElement = document.querySelector(".registration-form");

  if (!formElement.reportValidity()) {
    return;
  }

  setForm((prev) => ({ ...prev, paymentStarted: true }));

  const upiLink =
    `upi://pay?pa=${encodeURIComponent(OWNER_UPI_ID)}` +
    `&pn=${encodeURIComponent(OWNER_NAME)}` +
    `&am=300&cu=INR` +
    `&tn=${encodeURIComponent("RNPL Season 2 Registration")}`;

  window.location.href = upiLink;
}

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.paymentStarted) {
      alert("Please complete the payment step first.");
      return;
    }

    if (!form.playerPhoto) {
      alert("Please upload your player photo.");
      return;
    }

    if (!form.paymentReference?.trim()) {
      alert("Please enter your UPI transaction reference.");
      return;
    }

    try {
      const reader = new FileReader();

      const photoData = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Photo could not be read."));
        reader.readAsDataURL(form.playerPhoto);
      });

      const payload = {
        ...form,
        playerPhoto: photoData,
      };

      const response = await fetch(SCRIPT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (result.success) {
        alert(
          `Registration successful!\nYour Registration ID: ${result.registrationId}`,
        );
      } else {
        alert(result.message || "Registration failed.");
      }
    } catch (error) {
      console.error("Registration error:", error);
      alert(
        "Could not confirm registration. Please check your connection and contact the organizer before trying again.",
      );
    }
  }

  return (
    <main className="registration-page">
      <header className="registration-header">
        <p>STEP 2 OF 2</p>
        <h1>PLAYER DETAILS</h1>
        <span>Fill in your information below</span>
      </header>

      <form className="registration-form" onSubmit={handleSubmit}>
        {/* PLAYER INFORMATION */}
        <section className="form-section">
          <h2 className="section-heading">
            <span>PLAYER INFORMATION</span>
          </h2>

          <div className="form-field">
            <label>
              FIRST NAME <b>*</b>
            </label>
            <input
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label>
              LAST NAME <b>*</b>
            </label>
            <input
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label>
              PLAYER PHOTO <b>*</b>
            </label>
            <input
              type="file"
              name="playerPhoto"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleChange}
              required
            />

            {preview && (
              <img
                src={preview}
                alt="Player preview"
                className="photo-preview"
              />
            )}
          </div>
        </section>

        {/* CONTACT INFORMATION */}
        <section className="form-section">
          <h2 className="section-heading">
            <span>CONTACT INFORMATION</span>
          </h2>

          <div className="form-field">
            <label>
              WHATSAPP/CONTACT NUMBER <b>*</b>
            </label>
            <input
              type="tel"
              name="contactNumber"
              value={form.contactNumber}
              onChange={handleChange}
              placeholder="Enter 10 digit number"
              pattern="[0-9]{10}"
              maxLength="10"
              required
            />
          </div>

          <div className="form-field">
            <label>
              VILLAGE / TOWN <b>*</b>
            </label>
            <input
              name="townVillage"
              value={form.townVillage}
              onChange={handleChange}
              required
            />
          </div>
        </section>

        {/* PLAYER STYLE */}
        <section className="form-section">
          <h2 className="section-heading">
            <span>PLAYER STYLE</span>
          </h2>

          <div className="form-field">
            <label>
              PLAYER ROLE <b>*</b>
            </label>
            <select
              name="playerRole"
              value={form.playerRole}
              onChange={handleChange}
              required
            >
              <option value="">Select Player Role</option>
              <option>None</option>
              <option>All Rounder</option>
              <option>Batsman</option>
              <option>Bowler</option>
              <option>Wicket Keeper</option>
            </select>
          </div>

          <div className="form-field">
            <label>
              BATTING STYLE <b>*</b>
            </label>
            <select
              name="battingStyle"
              value={form.battingStyle}
              onChange={handleChange}
              required
            >
              <option value="">Select Batting Style</option>
              <option>None</option>
              <option>Right Hand</option>
              <option>Left Hand</option>
            </select>
          </div>

          <div className="form-field">
            <label>
              BOWLING STYLE <b>*</b>
            </label>
            <select
              name="bowlingStyle"
              value={form.bowlingStyle}
              onChange={handleChange}
              required
            >
              <option value="">Select Bowling Style</option>
              <option>None</option>
              <option>Right Hand</option>
              <option>Left Hand</option>
            </select>
          </div>
        </section>

        {/* CLOTHING INFORMATION */}
        <section className="form-section">
          <h2 className="section-heading">
            <span>CLOTHING INFORMATION</span>
          </h2>

          <div className="form-field">
            <label>
              NAME ON T-SHIRT <b>*</b>
            </label>
            <input
              name="tshirtName"
              value={form.tshirtName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label>
              T-SHIRT NUMBER <b>*</b>
            </label>
            <input
              type="number"
              name="tshirtNumber"
              value={form.tshirtNumber}
              onChange={handleChange}
              min="0"
              max="999"
              required
            />
          </div>

          <div className="form-field">
            <label>
              T-SHIRT SIZE <b>*</b>
            </label>
            <select
              name="tshirtSize"
              value={form.tshirtSize}
              onChange={handleChange}
              required
            >
              <option value="">Select T-shirt Size</option>
              <option>Extra Small (XS) - 34</option>
              <option>Small (S) - 36</option>
              <option>Medium (M) - 38</option>
              <option>Large (L) - 40</option>
              <option>Extra Large (XL) - 42</option>
              <option>Double XL - 44</option>
              <option>Triple XL - 46</option>
              <option>4XL - 48</option>
              <option>5XL - 50</option>
              <option>6XL - 52</option>
            </select>
          </div>
        </section>

        {/* PAYMENT INFORMATION */}
        <section className="form-section">
          <h2 className="section-heading">
            <span>PAYMENT INFORMATION</span>
          </h2>

          <div className="payment-box">
            <p>Registration Fee</p>
            <h2>₹300</h2>
            <div className="upi-qr-section">
              <p>SCAN & PAY ₹300</p>

              <img
                src="/images/owner-upi-qr.png"
                alt="RNPL Tournament UPI QR Code"
                className="upi-qr"
              />

              <p style={{ color: "#03005a" }}>Scan using any UPI app</p>
            </div>
            <p>Pay using the tournament owner's UPI account.</p>

            <p className="upi-id">UPI ID: {OWNER_UPI_ID}</p>
          </div>

          {form.paymentStarted && (
            <div className="form-field">
              <label>
                UPI TRANSACTION ID / UTR <b>*</b>
              </label>

              <input
                name="paymentReference"
                value={form.paymentReference}
                onChange={handleChange}
                placeholder="Enter your UPI transaction reference"
                required
              />
            </div>
          )}
        </section>

        {/* BOTTOM ACTIONS */}
        <div className="registration-actions">
          <button type="button" className="back-button" onClick={onBack}>
            ← Back
          </button>

          {!form.paymentStarted ? (
            <button type="button" className="pay-button" onClick={handlePayNow}>
              Pay ₹300 ✓
            </button>
          ) : (
            <button type="submit" className="pay-button">
              Submit Registration ✓
            </button>
          )}
        </div>
      </form>
    </main>
  );
}

export default Registration;

import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

const BookAppointmentPage = () => {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [loading, setLoading] = useState(false);
  const [resultMessage, setResultMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/doctors`);
        const data = await res.json();
        if (res.ok && data.doctors) {
          setDoctors(data.doctors);
          const firstAvailable = data.doctors.find((d) => d.isAvailable) || data.doctors[0];
          if (firstAvailable) setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        setErrorMessage('Failed to load doctors list.');
      }
    };
    fetchDoctors();
  }, []);

  // Derived during render, not stored in a separate state variable
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResultMessage('');
    setErrorMessage('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.message || 'Could not book appointment.');
        return;
      }

      setResultMessage(`Appointment booked! Appointment No: ${data.appointment.appointmentNo}`);
    } catch (err) {
      setErrorMessage('Network error while booking appointment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="form-card">
        <h2>Book Appointment</h2>

        {resultMessage && <p className="success-message">{resultMessage}</p>}
        {errorMessage && <p className="alert-message">{errorMessage}</p>}

        <form onSubmit={handleSubmit}>
          <label>
            Doctor
            <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} ({doc.specialization}) - ₹{doc.consultationFee}
                  {!doc.isAvailable ? ' [Unavailable]' : ''}
                </option>
              ))}
            </select>
          </label>

          <label>
            Date
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          <label>
            Time Slot
            <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} required>
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>

          <label>
            Visit Type
            <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
              <option value="in-person">In-Person</option>
              <option value="video">Video (20% off)</option>
            </select>
          </label>

          <p className="payable-fee">Payable fee: ₹{payableFee}</p>

          <button type="submit" disabled={loading || !doctorId}>
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookAppointmentPage;

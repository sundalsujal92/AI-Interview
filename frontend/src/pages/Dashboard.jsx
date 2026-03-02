import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [interviews, setInterviews] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    const q = query(
      collection(db, "interviews"),
      where("userId", "==", auth.currentUser.uid)
    );

    const querySnapshot = await getDocs(q);
    const data = querySnapshot.docs.map(doc => doc.data());
    setInterviews(data);
  };

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-3xl font-bold mb-6">📊 Your Dashboard</h1>

      <button
        onClick={() => navigate("/interview")}
        className="bg-blue-600 px-5 py-2 rounded-lg mb-6"
      >
        Start New Interview
      </button>

      <div className="space-y-4">
        {interviews.length === 0 && <p>No interviews yet.</p>}

        {interviews.map((item, index) => (
          <div
            key={index}
            className="bg-gray-800 p-4 rounded-xl"
          >
            <p><strong>Date:</strong> {item.date}</p>
            <p><strong>Score:</strong> {item.score}</p>
            <p><strong>Language:</strong> {item.language}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db, storage } from "../firebase";
import { addDoc, collection } from "firebase/firestore";
import { ref, uploadBytes } from "firebase/storage";

const fields = [
  "Software Engineer",
  "Web Developer",
  "Graphic Designer",
  "Data Scientist",
  "Product Manager",
];

const questionBank = {
  "Software Engineer": [
    "Explain a challenging backend system you built.",
    "What is system design?",
    "How do you optimize performance?",
  ],
  "Web Developer": [
    "What is React reconciliation?",
    "Explain REST vs GraphQL.",
    "What is responsive design?",
  ],
  "Graphic Designer": [
    "Explain your creative workflow.",
    "How do you handle client revisions?",
  ],
  "Data Scientist": [
    "Explain bias-variance tradeoff.",
    "What is overfitting?",
  ],
  "Product Manager": [
    "How do you prioritize features?",
    "Explain MVP.",
  ],
};

export default function Home() {
  const navigate = useNavigate();

  const [selectedField, setSelectedField] = useState("");
  const [question, setQuestion] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [loading, setLoading] = useState(false);

  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    let timer;
    if (isRecording && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    }
    if (timeLeft === 0 && isRecording) stopInterview();
    return () => clearInterval(timer);
  }, [isRecording, timeLeft]);

  const startInterview = async () => {
    if (!selectedField) {
      alert("Please select a field first!");
      return;
    }

    const randomQuestion =
      questionBank[selectedField][
        Math.floor(Math.random() * questionBank[selectedField].length)
      ];

    setQuestion(randomQuestion);
    setTimeLeft(60);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      streamRef.current = stream;
      videoRef.current.srcObject = stream;

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        chunksRef.current = [];
        await processInterview(blob);
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      alert("Camera/Microphone permission denied");
    }
  };

  const stopInterview = () => {
    mediaRecorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    setIsRecording(false);
  };

  const processInterview = async (videoBlob) => {
    setLoading(true);

    const formData = new FormData();
    formData.append("audio", videoBlob);

    try {
      const response = await fetch("http://127.0.0.1:8000/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      // Upload video to Firebase Storage
      const videoRefStorage = ref(
        storage,
        `videos/${auth.currentUser.uid}-${Date.now()}.webm`
      );
      await uploadBytes(videoRefStorage, videoBlob);

      // Save interview record in Firestore
      await addDoc(collection(db, "interviews"), {
        userId: auth.currentUser.uid,
        field: selectedField,
        question: question,
        date: new Date().toLocaleString(),
        score: data.interview_analysis?.score || 0,
        language: data.detected_language,
        transcript: data.original_transcript,
        translation: data.english_translation,
      });

      alert("Interview saved successfully 🚀");
      navigate("/dashboard");

    } catch (err) {
      console.error(err);
      alert("Error processing interview");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-4xl bg-gray-800 rounded-2xl shadow-2xl p-8">

        <h1 className="text-4xl font-bold text-center mb-8">
          🎤 AI Interview Practice
        </h1>

        <h2 className="text-lg font-semibold mb-4">Select Your Field</h2>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {fields.map((field) => (
            <button
              key={field}
              onClick={() => setSelectedField(field)}
              className={`py-3 px-4 rounded-xl transition ${
                selectedField === field
                  ? "bg-blue-600 scale-105"
                  : "bg-gray-700 hover:bg-gray-600"
              }`}
            >
              {field}
            </button>
          ))}
        </div>

        {question && (
          <div className="bg-gray-700 p-5 rounded-xl mb-6">
            <h3 className="text-blue-400 font-semibold mb-2">
              Interview Question:
            </h3>
            <p>{question}</p>
          </div>
        )}

        {isRecording && (
          <div className="text-center mb-4 text-red-400 animate-pulse">
            🔴 Recording... {timeLeft}s
          </div>
        )}

        {loading && (
          <div className="text-center mb-4 text-yellow-400 animate-pulse">
            ⏳ Analyzing & Saving Interview...
          </div>
        )}

        <div className="flex justify-center gap-6 mb-6">
          {!isRecording ? (
            <button
              onClick={startInterview}
              className="bg-green-600 px-6 py-3 rounded-xl hover:bg-green-500"
            >
              Start Interview
            </button>
          ) : (
            <button
              onClick={stopInterview}
              className="bg-red-600 px-6 py-3 rounded-xl hover:bg-red-500"
            >
              Stop Interview
            </button>
          )}
        </div>

        <div className="flex justify-center">
          <video
            ref={videoRef}
            autoPlay
            muted
            className="w-96 rounded-xl border border-gray-600"
          />
        </div>

      </div>
    </div>
  );
}
import React, { useState, useEffect } from "react";
import api from "../services/api";

function Dashboard() {
  const [username, setUsername] = useState("");
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  // quiz play states
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [responses, setResponses] = useState([]);
  const [score, setScore] = useState(null);

  // create quiz states
  const [showCreate, setShowCreate] = useState(false);
  const [quizName, setQuizName] = useState("");
  const [numQ, setNumQ] = useState("");
  const [createResponse, setCreateResponse] = useState("");

  useEffect(() => {
    const storedUsername = localStorage.getItem("username");
    if (storedUsername) setUsername(storedUsername);
    loadQuizzes();
  }, []);

  // Load all quizzes
  const loadQuizzes = async () => {
    setLoading(true);
    try {
      const res = await api.get("/quiz/");
      setQuizzes(res.data || []);
    } catch (err) {
      console.error("Error loading quizzes", err);
    } finally {
      setLoading(false);
    }
  };

  // Click on a quiz → load questions
  const handleQuizClick = async (quiz) => {
    setSelectedQuiz(quiz);
    setScore(null);
    setResponses([]); // reset previous quiz responses

    try {
      const res = await api.get(`/quiz/questions/user/${quiz.id}`);
      setQuestions(res.data || []);
    } catch (err) {
      console.error("Error loading questions", err);
    }
  };

  // Select option for a question
  const handleOptionSelect = (questionId, option) => {
    setResponses((prev) => {
      const existing = prev.find((r) => r.Qid === questionId);
      if (existing) {
        return prev.map((r) =>
          r.Qid === questionId ? { ...r, ans: option } : r
        );
      }
      return [...prev, { Qid: questionId, ans: option }];
    });
  };

  // Submit quiz responses
  const handleSubmitQuiz = async () => {
    console.log("Submitting responses:", responses);
    if (responses.length !== questions.length) {
      alert("Please answer all questions before submitting!");
      return;
    }

    try {
      const res = await api.post(
        `/quiz/submit/${selectedQuiz.id}`,
        responses
      );
      setScore(res.data); // backend returns integer score
    } catch (err) {
      console.error("Error submitting quiz", err);
    }
  };

  // Create a new quiz
  const handleCreateQuiz = async () => {
    if (!quizName || !numQ) {
      setCreateResponse("Please fill all fields");
      return;
    }

    try {
      const res = await api.post(
        `/quiz/create?name=${quizName}&numQ=${numQ}`
      );
      setCreateResponse(res.data);
      setQuizName("");
      setNumQ("");
      loadQuizzes();
    } catch (err) {
      console.error("Error creating quiz", err);
      setCreateResponse("Failed to create quiz");
    }
  };

  return (
    <div>
      <h2>Dashboard</h2>
      <h3>Welcome, {username}</h3>

      {/* CREATE QUIZ */}
      <button onClick={() => setShowCreate(!showCreate)}>
        Create Quiz
      </button>

      {showCreate && (
        <div>
          <input
            type="text"
            placeholder="Quiz Name"
            value={quizName}
            onChange={(e) => setQuizName(e.target.value)}
          />
          <input
            type="number"
            placeholder="Number of Questions"
            value={numQ}
            onChange={(e) => setNumQ(e.target.value)}
          />
          <button onClick={handleCreateQuiz}>Submit</button>
          {createResponse && <p>{createResponse}</p>}
        </div>
      )}

      <hr />

      {/* QUIZ LIST */}
      <h3>Available Quizzes</h3>
      {loading ? (
        <p>Loading quizzes...</p>
      ) : quizzes.length === 0 ? (
        <p>No quizzes found</p>
      ) : (
        <ul>
          {quizzes.map((quiz) => (
            <li key={quiz.id}>
              <button onClick={() => handleQuizClick(quiz)}>
                {quiz.name}
              </button>
            </li>
          ))}
        </ul>
      )}

      <hr />

      {/* QUIZ PLAYER */}
      {selectedQuiz && questions.length > 0 && (
        <div>
          <h3>{selectedQuiz.name}</h3>
          <ol>
            {questions.map((q) => (
              <li key={q.id}>
                <p>{q.question}</p>

                {[q.option1, q.option2, q.option3, q.option4].map(
                  (opt, idx) => (
                    <label key={idx}>
                      <input
                        type="radio"
                        name={`quiz-${selectedQuiz.id}-q-${q.id}`} // unique per quiz
                        value={opt}
                        checked={
                          responses.find((r) => r.Qid === q.id)?.ans ===
                          opt
                        }
                        onChange={() => handleOptionSelect(q.id, opt)}
                      />
                      {opt}
                    </label>
                  )
                )}
              </li>
            ))}
          </ol>

          <button onClick={handleSubmitQuiz}>Submit Quiz</button>

          {score !== null && <h3>Your Score: {score}</h3>}
        </div>
      )}
    </div>
  );
}

export default Dashboard;

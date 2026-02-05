let questions = [];
let currentIndex = 0;
let score = 0;
let selectedOption = null;
let timeLeft = 15 * 60; // 15 minutes timer
const user = JSON.parse(localStorage.getItem("quiz_user"));

// DOM elements
const questionText = document.getElementById("questionText");
const optionsDiv = document.getElementById("options");
const nextBtn = document.getElementById("nextBtn");
const timerEl = document.getElementById("timer");
const questionNumber = document.getElementById("questionNumber");

// Disable Next button until an option is selected
nextBtn.disabled = true;

// Fetch questions from backend
async function fetchQuestions() {
  if (!user) {
    alert("Please register first.");
    window.location.href = "index.html";
    return;
  }

  try {
    const res = await fetch("https://quizapp-ajc3.onrender.com/questions/get");
    const data = await res.json();
    questions = data.questions;
    loadQuestion();
    startTimer();
  } catch (err) {
    console.error("Error fetching questions:", err);
    alert("Could not load questions. Try again later.");
  }
}

// Timer function
function startTimer() {
  const timer = setInterval(() => {
    timeLeft--;
    const min = Math.floor(timeLeft / 60);
    const sec = timeLeft % 60;
    timerEl.textContent = `${min}:${sec < 10 ? "0" : ""}${sec}`;

    if (timeLeft <= 0) {
      clearInterval(timer);
      alert("Time's up!");
      submitQuiz();
    }
  }, 1000);
}

// Load a question
function loadQuestion() {
  selectedOption = null;
  nextBtn.disabled = true;

  const q = questions[currentIndex];
  questionText.textContent = q.question;

  if (questionNumber) {
    questionNumber.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
  }

  optionsDiv.innerHTML = "";
  q.option.forEach((opt, index) => {
    const div = document.createElement("div");
    div.className = "option";
    div.textContent = opt;
    div.onclick = () => selectOption(div, index);
    optionsDiv.appendChild(div);
  });
}

// Option selection
function selectOption(element, index) {
  document.querySelectorAll(".option").forEach(o => o.classList.remove("selected"));
  element.classList.add("selected");
  selectedOption = index;
  nextBtn.disabled = false;
}

// Handle Next button
nextBtn.addEventListener("click", () => {
  if (selectedOption === null) {
    alert("Select an option");
    return;
  }

  // Increment score if correct
  if (selectedOption === questions[currentIndex].answer) {
    score++;
  }

  currentIndex++;
  if (currentIndex < questions.length) {
    loadQuestion();
  } else {
    submitQuiz();
  }
});

// Submit quiz
async function submitQuiz() {
  localStorage.setItem("quiz_attempted", "true");
  localStorage.setItem("quiz_score", score);

  const answers = questions.map((q, index) => {
    const selected = Array.from(document.querySelectorAll(".option")).findIndex(div =>
      div.classList.contains("selected")
    );
    return {
      questionId: q._id,
      selectedAnswer: selected !== -1 ? q.option[selected] : null
    };
  });

  try {
    const res = await fetch("https://quizapp-ajc3.onrender.com/questions/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Error submitting quiz");
      return;
    }

    alert(`Quiz submitted! Your score: ${data.score} / ${questions.length}`);
    window.location.href = "result.html";
  } catch (err) {
    console.error("Error submitting quiz:", err);
    alert("Server error. Please try again later.");
  }
}

// Start fetching questions on page load
fetchQuestions();

const score = localStorage.getItem("quiz_score");
document.getElementById("score").textContent = score ?? 0;

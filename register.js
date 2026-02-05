const form = document.getElementById("registerForm");

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();

  if (!name || !email) {
    alert("All fields are required");
    return;
  }

  try {
    // Call backend to register user
    const res = await fetch("https://quizapp-ajc3.onrender.com/register/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email }),
    });

    const data = await res.json();

    if (!res.ok) {
      // backend returns "User already exists" if they attempted
      alert(data.message);
      if (data.message.includes("already attempt")) {
        window.location.href = "result.html"; // redirect existing users
      }
      return;
    }

    // Only new users get here
    localStorage.setItem("quiz_user", JSON.stringify({ name, email }));

    // Clear previous attempt just in case
    localStorage.removeItem("quiz_attempted");

    window.location.href = "quiz.html";
  } catch (error) {
    console.error("Error registering user:", error);
    alert("Server error. Please try again later.");
  }
});

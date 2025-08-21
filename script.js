const API_BASE = "http://localhost:5000";

// === ADMIN CREATE SURVEY ===
const createForm = document.getElementById("createSurveyForm");
    if (createForm) {
      createForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const formData = Object.fromEntries(new FormData(e.target).entries());
        
        // Show loader
        const surveyResult = document.getElementById("surveyResult");
        surveyResult.innerHTML = '<div class="loader"></div>';
        
        try {
          const res = await fetch(`${API_BASE}/admin/create`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData),
          });

          const data = await res.json();
          
          // Show success message with survey ID
          surveyResult.innerHTML = `
            <div class="success-message">
              <p>✅ Survey Created Successfully!</p>
              <p>ID: <span class="survey-id">${data.survey._id}</span></p>
            </div>
          `;
        } catch (error) {
          surveyResult.innerHTML = `
            <div class="error-message">
              <p>❌ Error creating survey. Please try again.</p>
            </div>
          `;
        }
      });
    }

// === ADMIN DASHBOARD ===
const loadBtn = document.getElementById("loadAnalyticsBtn");
if (loadBtn) {
  loadBtn.addEventListener("click", async () => {
    const surveyId = document.getElementById("surveyId").value;

    // Fetch analytics
    const analyticsRes = await fetch(`${API_BASE}/survey/${surveyId}/analytics`);
    const analytics = await analyticsRes.json();

    document.getElementById("totalResponses").innerText =
      analytics.totalResponses;

    // State Chart
    const ctxState = document.getElementById("stateChart").getContext("2d");
    new Chart(ctxState, {
      type: "bar",
      data: {
        labels: Object.keys(analytics.stateCount),
        datasets: [
          {
            label: "Responses per State",
            data: Object.values(analytics.stateCount),
            backgroundColor: "rgba(54, 162, 235, 0.6)",
          },
        ],
      },
    });

    // Fetch survey + responses
    const surveyRes = await fetch(`${API_BASE}/survey/${surveyId}`);
    const survey = await surveyRes.json();

    const respRes = await fetch(`${API_BASE}/survey/${surveyId}/responses`);
    const responses = await respRes.json();

    const container = document.getElementById("questionsContainer");
    container.innerHTML = "";

    survey.questions.forEach((q, idx) => {
      const answers = responses
        .map((r) => {
          const ans = r.answers.find((a) => a.questionId == idx.toString());
          return ans ? ans.answer : null;
        })
        .filter((a) => a);

      const chartId = `qChart${idx}`;
      container.innerHTML += `<h4>Q${idx + 1}: ${q.text}</h4><canvas id="${chartId}" width="300" height="100"></canvas>`;

      const ctxQ = document.getElementById(chartId).getContext("2d");

      if (q.type === "mcq") {
        const counts = {};
        answers.forEach((a) => {
          counts[a] = (counts[a] || 0) + 1;
        });

        new Chart(ctxQ, {
          type: "pie",
          data: {
            labels: Object.keys(counts),
            datasets: [
              {
                data: Object.values(counts),
                backgroundColor: [
                  "#FF6384",
                  "#36A2EB",
                  "#FFCE56",
                  "#4BC0C0",
                ],
              },
            ],
          },
        });
      } else {
        const textCounts = {};
        answers.forEach((a) => {
          textCounts[a] = (textCounts[a] || 0) + 1;
        });

        new Chart(ctxQ, {
          type: "bar",
          data: {
            labels: Object.keys(textCounts),
            datasets: [
              {
                label: "Text Responses",
                data: Object.values(textCounts),
                backgroundColor: "rgba(255,99,132,0.6)",
              },
            ],
          },
          options: {
            indexAxis: "y",
            scales: { x: { beginAtZero: true } },
          },
        });
      }
    });
  });
}

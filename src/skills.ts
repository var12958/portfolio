export const branches = [
  [
    "Programming",
    "Python · SQL · Go",
    "Python, SQL, Go, data structures, algorithms",
    ["BEAST", "MEDICARE", "MOBILESHIELD", "Statistella"],
  ],
  [
    "Machine Learning",
    "SVM · LightGBM",
    "scikit-learn, classification, regression, supervised and unsupervised learning, Random Forest, SVM, LightGBM, ensemble learning, cross-validation, hyperparameter optimization, model evaluation",
    ["MOBILESHIELD", "MEDICARE", "BTC Prediction"],
  ],
  [
    "Data Science",
    "pandas · NumPy · Power BI",
    "Power BI, NumPy, pandas, exploratory data analysis, preprocessing, feature engineering, statistical analysis, Matplotlib, Plotly",
    ["Statistella", "MOBILESHIELD"],
  ],
  [
    "Deep Learning",
    "PyTorch · Keras",
    "PyTorch, TensorFlow, Keras, artificial neural networks, model optimization (research interest)",
    [],
  ],
  [
    "Databases",
    "SQLite · MongoDB",
    "PostgreSQL, MySQL, MongoDB, SQLite, Firebase",
    ["MEDICARE"],
  ],
  [
    "Generative AI",
    "LLMs · Ollama",
    "Large language models, agentic AI, agent orchestration, tool calling, prompt engineering, LLM inference, context retrieval, Ollama",
    ["BEAST"],
  ],
  [
    "Data Engineering",
    "Pipelines · Live data",
    "Data pipelines, normalization, real-time data processing, aggregation",
    ["MatchPulse"],
  ],
  [
    "Software Engineering",
    "Git · Docker · APIs",
    "Git, GitHub, Docker, FastAPI, Flask, Streamlit, REST APIs, Pytest, Jupyter Notebook",
    ["BEAST", "MatchPulse", "Carrom Empire", "MEDICARE"],
  ],
] as [string, string, string, string[]][];
export const books = [
  "Python",
  "Algorithms",
  "Data Science",
  "Databases",
  "Machine Learning",
  "Deep Learning",
  "Generative AI",
  "Data Engineering",
  "Software Engineering",
];
export const branchFor = (name: string) =>
  branches.findIndex(
    ([n]) =>
      n === (["Python", "Algorithms"].includes(name) ? "Programming" : name),
  );
export function hitBranch(u: number, v: number) {
  if (u > 0.35 && u < 0.65 && v > 0.22 && v < 0.78) return "Whiteboard";
  return branches[
    2 * Math.min(3, Math.floor((1 - v) * 4)) + Number(u > 0.5)
  ][0];
}
export function drawMap(c: CanvasRenderingContext2D, selected = -1, t = 1) {
  c.save();
  c.scale(2, 2);
  c.fillStyle = "#f6f7ee";
  c.fillRect(0, 0, 1100, 606);
  const navy = "#203750",
    green = "#176750",
    red = "#ad4535";
  c.lineCap = "round";
  c.textAlign = "center";
  function stroke(
    color: string,
    w: number,
    x: number,
    y: number,
    a: number,
    b: number,
    X: number,
    Y: number,
  ) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(a, b, X, Y);
    c.stroke();
  }
  for (let j = 0; j < 34; j++)
    stroke("#8599950b", 12, j * 34, 58, j * 33, 320, j * 34 + 40, 555);
  branches.forEach(([name, examples], i) => {
    const right = i % 2,
      k = right ? 1 : -1,
      row = i >> 1,
      x = 550 + k * (row === 0 || row === 3 ? 295 : 352),
      y = 70 + row * 151,
      on = i === selected,
      col = [navy, green, "#2d5490"][i % 3];
    c.globalAlpha = selected < 0 || on ? 1 : 0.53;
    const end = x - k * 177;
    stroke(
      col,
      on ? 6 : 3,
      550 + k * 119,
      305 + (row - 1.5) * 42,
      550 + k * 152,
      y + 9,
      end,
      y,
    );
    stroke(col, 3, end - k * 10, y - 7, end, y, end - k * 10, y + 9);
    c.save();
    c.translate(x, y);
    c.rotate([-0.035, 0.021, 0.025, -0.03][i % 4]);
    c.fillStyle = on ? "#081d30" : col;
    c.font = "700 " + (name.length > 17 ? 30 : 35) + "px Kalam, cursive";
    c.fillText(name, 0, 0, 341);
    c.font = "400 28px Kalam, cursive";
    c.fillStyle = navy;
    c.fillText(examples, 0, 41);
    if (on || i === 0 || i === 5)
      stroke(red, 3, -95, 8, -48, 4, -95 + 190 * (on ? t : 0.6), 6);
    c.restore();
  });
  c.globalAlpha = 1;
  c.translate(550, 303);
  c.rotate(-0.045);
  c.strokeStyle = green;
  c.lineWidth = 4;
  c.beginPath();
  c.ellipse(0, 0, 147, 87, 0, -0.21, 6.34);
  c.stroke();
  c.font = "700 39px Kalam,cursive";
  c.fillStyle = navy;
  c.fillText("VARUN’S", 0, -7);
  c.fillText("TECH STACK", 0, 39);
  stroke(red, 3, -82, 51, 0, 46, 95, 51);
  c.restore();
}

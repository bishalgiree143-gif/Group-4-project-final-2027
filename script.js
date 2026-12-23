// KBC-style quiz game. Voice uses the browser's built-in speech synthesis.
const questions = [
  { category: "कम्प्युटर ज्ञान", question: "कम्प्युटरको मस्तिष्क भनेर कुन भागलाई चिनिन्छ?", options: ["मोनिटर", "सीपीयू", "किबोर्ड", "माउस"], answer: 1, explain: "सीपीयूले निर्देशनहरू प्रशोधन गर्छ र कम्प्युटरका कामहरू नियन्त्रण गर्छ।" },
  { category: "जाभास्क्रिप्ट", question: "JavaScript मा variable घोषणा गर्न तलका मध्ये कुन keyword प्रयोग गर्न सकिन्छ?", options: ["var", "int", "string", "define"], answer: 0, explain: "var JavaScript मा variable घोषणा गर्ने keyword हो। let र const पनि प्रयोग हुन्छन्।" },
  { category: "वेब विकास", question: "HTML को पूरा रूप के हो?", options: ["High Text Machine Language", "Hyper Text Markup Language", "Home Tool Markup Language", "Hyper Transfer Main Language"], answer: 1, explain: "HTML को पूरा रूप Hyper Text Markup Language हो।" },
  { category: "CSS", question: "वेबपेजको background color परिवर्तन गर्न कुन CSS property प्रयोग हुन्छ?", options: ["font-color", "text-style", "background-color", "border-color"], answer: 2, explain: "background-color property ले background को रङ सेट गर्छ।" },
  { category: "प्रोग्रामिङ", question: "JavaScript मा condition अनुसार निर्णय लिन कुन statement प्रयोग हुन्छ?", options: ["if...else", "print", "input", "style"], answer: 0, explain: "if...else ले condition अनुसार फरक code चलाउँछ।" },
  { category: "नेटवर्क", question: "LAN को पूरा रूप के हो?", options: ["Large Access Network", "Local Area Network", "Long Active Number", "Linked Application Network"], answer: 1, explain: "LAN को अर्थ Local Area Network हो।" },
  { category: "जाभास्क्रिप्ट", question: "JavaScript array को अन्त्यमा नयाँ item थप्न कुन method प्रयोग हुन्छ?", options: ["pop()", "shift()", "push()", "slice()"], answer: 2, explain: "push() method ले array को अन्त्यमा item थप्छ।" },
  { category: "HTML", question: "HTML मा hyperlink बनाउन कुन tag प्रयोग गरिन्छ?", options: ["<link>", "<a>", "<href>", "<url>"], answer: 1, explain: "a tag ले href attribute प्रयोग गरेर hyperlink बनाउँछ।" },
  { category: "डेटाबेस", question: "SQL मा database बाट data प्राप्त गर्न कुन command प्रयोग गरिन्छ?", options: ["DELETE", "UPDATE", "INSERT", "SELECT"], answer: 3, explain: "SELECT command ले database बाट data प्राप्त गर्छ।" },
  { category: "कम्प्युटर सुरक्षा", question: "Phishing भनेको के हो?", options: ["प्रोग्रामिङ भाषा", "नक्कली सन्देश वा वेबसाइटबाट व्यक्तिगत जानकारी चोर्ने प्रयास", "कम्प्युटर मनिटर", "डेटाबेस प्रणाली"], answer: 1, explain: "Phishing नक्कली सन्देश वा वेबसाइट प्रयोग गरेर व्यक्तिगत जानकारी चोर्ने प्रयास हो।" }
];

const prizes = [1000, 2000, 5000, 10000, 20000, 50000, 100000, 500000, 1000000, 10000000];
const nepaliDigits = value => String(value).replace(/\d/g, d => "०१२३४५६७८९"[Number(d)]);
const formatPrize = value => "रु. " + nepaliDigits(value.toLocaleString("en-IN"));
let currentQuestion = 0;
let wonAmount = 0;
let answered = false;
let soundOn = true;

const $ = id => document.getElementById(id);
const startScreen = $("startScreen");
const gameScreen = $("gameScreen");
const resultScreen = $("resultScreen");

function speak(text) {
  if (!soundOn || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ne-NP";
  utterance.rate = 0.88;
  utterance.pitch = 1;
  const voices = window.speechSynthesis.getVoices();
  const nepaliVoice = voices.find(v => v.lang.toLowerCase().startsWith("ne"));
  if (nepaliVoice) utterance.voice = nepaliVoice;
  window.speechSynthesis.speak(utterance);
}

function renderLadder() {
  $("prizeLadder").innerHTML = "";
  prizes.slice().reverse().forEach((prize, reverseIndex) => {
    const questionIndex = prizes.length - 1 - reverseIndex;
    const li = document.createElement("li");
    li.textContent = `${nepaliDigits(questionIndex + 1)}. ${formatPrize(prize)}`;
    li.dataset.index = questionIndex;
    $("prizeLadder").appendChild(li);
  });
}

function updateLadder() {
  document.querySelectorAll(".prize-ladder li").forEach(li => {
    const index = Number(li.dataset.index);
    li.classList.toggle("active", index === currentQuestion);
    li.classList.toggle("passed", index < currentQuestion && wonAmount >= prizes[index]);
  });
}

function startGame() {
  currentQuestion = 0;
  wonAmount = 0;
  answered = false;
  startScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  renderLadder();
  showQuestion();
  speak("कौन बनेगा करोडपतिमा तपाईंलाई हार्दिक स्वागत छ। खेल सुरु हुँदैछ। पहिलो प्रश्नका लागि तयार हुनुहोस्।");
}

function showQuestion() {
  answered = false;
  const q = questions[currentQuestion];
  $("questionNumber").textContent = `${nepaliDigits(currentQuestion + 1)} / ${nepaliDigits(questions.length)}`;
  $("currentPrize").textContent = formatPrize(wonAmount);
  $("category").textContent = q.category;
  $("questionText").textContent = q.question;
  $("feedback").className = "feedback hidden";
  $("feedback").textContent = "";
  $("nextButton").classList.add("hidden");
  $("optionsContainer").innerHTML = "";
  q.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer-btn";
    const letter = document.createElement("span");
    letter.className = "answer-letter";
    letter.textContent = "ABCD"[index];
    const text = document.createElement("span");
    text.textContent = option;
    button.append(letter, text);
    button.addEventListener("click", () => checkAnswer(index, button));
    $("optionsContainer").appendChild(button);
  });
  updateLadder();
}

function checkAnswer(selectedIndex, selectedButton) {
  if (answered) return;
  answered = true;
  const q = questions[currentQuestion];
  const buttons = [...$("optionsContainer").querySelectorAll(".answer-btn")];
  buttons.forEach(button => button.disabled = true);

  if (selectedIndex === q.answer) {
    wonAmount = prizes[currentQuestion];
    selectedButton.classList.add("correct");
    $("currentPrize").textContent = formatPrize(wonAmount);
    $("feedback").textContent = `सही जवाफ! ${q.explain} तपाईंले ${formatPrize(wonAmount)} जित्नुभयो।`;
    $("feedback").className = "feedback success";
    speak(`एकदम सही जवाफ! बधाई छ। तपाईंले ${nepaliDigits(prizes[currentQuestion].toLocaleString("en-IN"))} रुपैयाँ जित्नुभयो।`);
    updateLadder();
    $("nextButton").textContent = currentQuestion === questions.length - 1 ? "एक करोडको नतिजा हेर्नुहोस् 🏆" : "अर्को प्रश्नमा जानुहोस् →";
    $("nextButton").classList.remove("hidden");
  } else {
    selectedButton.classList.add("incorrect");
    buttons[q.answer].classList.add("correct");
    $("feedback").textContent = `गलत जवाफ। सही उत्तर: ${q.options[q.answer]}। ${q.explain} खेल समाप्त भयो। अर्को पटक राम्रो गर्नुहोला।`;
    $("feedback").className = "feedback failure";
    speak(`अफसोस, तपाईंको जवाफ गलत भयो। खेल यहीँ समाप्त हुन्छ। तपाईंले ${formatPrize(wonAmount)} जित्नुभयो। अर्को पटक राम्रो गर्नुहोला।`);
    window.setTimeout(() => showResult(false), 3600);
  }
}

function nextQuestion() {
  if (!answered) return;
  if (currentQuestion === questions.length - 1) {
    showResult(true);
    return;
  }
  currentQuestion++;
  showQuestion();
  speak(`अब प्रश्न नम्बर ${nepaliDigits(currentQuestion + 1)}। ध्यान दिएर जवाफ दिनुहोस्।`);
}

function showResult(wonCrore) {
  gameScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");
  if (wonCrore) {
    $("resultTitle").textContent = "अविश्वसनीय! तपाईं करोडपति बन्नुभयो!";
    $("resultMessage").textContent = "दशैवटा प्रश्नको सही उत्तर दिनुभएकोमा धेरै धेरै बधाई छ।";
    wonAmount = 10000000;
    speak("अद्भुत! तपाईंले सबै प्रश्नको सही जवाफ दिनुभयो। तपाईं एक करोड रुपैयाँको विजेता बन्नुभएको छ। हार्दिक बधाई!");
  } else {
    $("resultTitle").textContent = "खेल समाप्त भयो";
    $("resultMessage").textContent = "यस पटक तपाईंको यात्रा यहीँ रोकियो। फेरि प्रयास गर्नुहोस्!";
  }
  $("wonAmount").textContent = formatPrize(wonAmount);
}

function restartGame() {
  window.speechSynthesis?.cancel();
  resultScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
  speak("फेरि स्वागत छ। तयार भएपछि खेल सुरु गर्नुहोस्।");
}

$("startButton").addEventListener("click", startGame);
$("nextButton").addEventListener("click", nextQuestion);
$("restartButton").addEventListener("click", restartGame);
$("soundToggle").addEventListener("click", () => {
  soundOn = !soundOn;
  $("soundToggle").textContent = soundOn ? "🔊 आवाज: ON" : "🔇 आवाज: OFF";
  $("soundToggle").setAttribute("aria-pressed", String(soundOn));
  if (!soundOn) window.speechSynthesis?.cancel();
  else speak("नेपाली आवाज फेरि सुरु भयो।");
});

// Load available browser voices. Nepali voice availability depends on the device/browser.
if ("speechSynthesis" in window) window.speechSynthesis.onvoiceschanged = () => {};

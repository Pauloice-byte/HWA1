(() => {
  "use strict";

  // Speaking is intentionally Student Book only.
  const params = new URLSearchParams(location.search);
  const unit = Math.max(1, Number(params.get("unit")) || 1);
  const page = Math.max(1, Number(params.get("page")) || 7);
  const BOOK = "student";

  const $ = id => document.getElementById(id);
  const views = ["home-view", "interactive-view", "challenges-view", "challenge-session-view"];
  const pageContext = $("page-context");
  pageContext.textContent = `STUDENT BOOK · UNIT ${String(unit).padStart(2,"0")} · PAGE ${String(page).padStart(2,"0")}`;

  function showView(id) {
    views.forEach(viewId => $(viewId).classList.toggle("active", viewId === id));
    window.scrollTo({top:0, behavior:"smooth"});
  }
  document.querySelectorAll(".back-home").forEach(btn => btn.addEventListener("click", () => showView("home-view")));
  $("interactive-mode-btn").addEventListener("click", async () => {
    showView("interactive-view");
    await loadPageSpeaking();
  });
  $("challenges-mode-btn").addEventListener("click", () => showView("challenges-view"));

  const scenarioData = [
    {id:"restaurant",emoji:"🍽️",title:"At a Restaurant",desc:"Welcome a guest, ask for a table and order food and drinks.",partner:"James · Waiter",role:"You are a customer at a restaurant. James is your waiter.",mission:"You are at a restaurant. Order something to eat and drink, and ask a question about the menu.",phrases:["Could I see the menu, please?","I would like…","Can I have some water, please?","How much is it?"] ,opening:"Good afternoon! Welcome to our restaurant. How many people are in your party?"},
    {id:"hotel",emoji:"🏨",title:"At a Hotel",desc:"Check availability, book a room and ask about hotel services.",partner:"Anna · Receptionist",role:"You are checking in at a hotel.",mission:"You have a reservation. Check in and ask about breakfast and your room.",phrases:["I have a reservation.","I would like a single room.","What time is breakfast?","Where is my room?"],opening:"Good evening! Welcome to the hotel. How can I help you?"},
    {id:"shopping",emoji:"🛍️",title:"Shopping",desc:"Ask about prices, sizes, colours and products.",partner:"Lucy · Shop assistant",role:"You are shopping for a new T-shirt.",mission:"Find a T-shirt, ask about its size and colour, and decide whether to buy it.",phrases:["How much is this?","Do you have a larger size?","Do you have it in blue?","Can I try it on?"],opening:"Hello! Can I help you find anything today?"},
    {id:"airport",emoji:"✈️",title:"At the Airport",desc:"Check in, show your passport and ask about your flight.",partner:"Mark · Airport agent",role:"You are checking in for your flight.",mission:"Check in for your flight and ask where your gate is.",phrases:["Here is my passport.","I am travelling to…","Where is gate number…?","What time does boarding start?"],opening:"Good morning. May I see your passport and ticket, please?"},
    {id:"introductions",emoji:"👋",title:"Meeting Someone",desc:"Introduce yourself and ask friendly questions.",partner:"Alex · New friend",role:"You have just met someone at an English club.",mission:"Introduce yourself, talk about where you are from and share your interests.",phrases:["My name is…","I am from…","Nice to meet you.","What do you like doing?"],opening:"Hi! I don't think we've met before. What's your name?"},
    {id:"taxi",emoji:"🚕",title:"Taking a Taxi",desc:"Tell the driver where you want to go and ask about the journey.",partner:"David · Taxi driver",role:"You are taking a taxi to the city centre.",mission:"Tell the driver your destination and ask how long the journey will take.",phrases:["Can you take me to…?","How long does it take?","Please stop here.","How much is the fare?"],opening:"Hello! Where would you like to go?"},
    {id:"phone",emoji:"📞",title:"Making a Phone Call",desc:"Call a business, ask for information and leave a message.",partner:"Sarah · Receptionist",role:"You are calling a language school.",mission:"Ask about English classes, times and prices.",phrases:["I am calling to ask about…","What time do classes start?","How much does it cost?","Thank you for your help."],opening:"Good morning, English Language School. How can I help you?"}
  ];

  const scenarioGrid = $("scenario-grid");
  scenarioGrid.innerHTML = scenarioData.map(s => `
    <button class="scenario-card" data-scenario="${s.id}">
      <span class="scenario-emoji">${s.emoji}</span>
      <h3>${s.title}</h3><p>${s.desc}</p><span class="scenario-level">A1 · BEGINNER</span>
    </button>`).join("");
  scenarioGrid.addEventListener("click", e => {
    const card = e.target.closest("[data-scenario]");
    if (card) openScenario(card.dataset.scenario);
  });
  $("back-to-scenarios").addEventListener("click", () => showView("challenges-view"));

  let activeScenario = null;
  let recognition = null;
  let activeMode = null;
  let sessionStarted = false;
  let currentPrompt = "";
  let chatHistory = [];

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const speechSupported = Boolean(SpeechRecognition);
  const speechSynthesisSupported = "speechSynthesis" in window;

  function addMessage(container, text, who="ai") {
    const bubble = document.createElement("div");
    bubble.className = `chat-bubble ${who === "ai" ? "ai-bubble" : "user-bubble"}`;
    bubble.textContent = text;
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
  }
  function speak(text) {
    if (!speechSynthesisSupported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }
  function setSpeechStatus(id, text) { $(id).textContent = text; }

  function setupRecognition(onText, statusId) {
    if (!speechSupported) {
      setSpeechStatus(statusId, "Speech recognition is not supported in this browser. Try Chrome or Edge.");
      return null;
    }
    const rec = new SpeechRecognition();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onstart = () => setSpeechStatus(statusId, "Listening… speak clearly");
    rec.onerror = event => setSpeechStatus(statusId, event.error === "not-allowed" ? "Microphone permission was denied." : "I couldn't hear that. Please try again.");
    rec.onend = () => {
      const button = activeMode === "interactive" ? $("speak-btn") : $("challenge-speak-btn");
      if (button) button.classList.remove("listening");
      if (sessionStarted) setSpeechStatus(statusId, "Your turn — press the microphone to speak");
    };
    rec.onresult = event => {
      let finalText = "";
      let interim = "";
      for (let i=event.resultIndex;i<event.results.length;i++) {
        if (event.results[i].isFinal) finalText += event.results[i][0].transcript;
        else interim += event.results[i][0].transcript;
      }
      onText(finalText.trim(), interim.trim());
    };
    return rec;
  }

  async function requestAIReply(payload) {
    // The secure server endpoint is added in the backend phase.
    // Do not put an AI provider API key in this browser file.
    try {
      const response = await fetch("/api/speaking-chat", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(`AI endpoint returned ${response.status}`);
      const data = await response.json();
      if (!data.reply) throw new Error("No reply returned by the AI service");
      return {reply:data.reply, feedback:data.feedback || ""};
    } catch (error) {
      console.info("AI speaking endpoint is not connected yet:", error.message);
      return null;
    }
  }

  async function loadPageSpeaking() {
    $("lesson-meta").textContent = `Student Book · Unit ${String(unit).padStart(2,"0")} · Page ${String(page).padStart(2,"0")}`;
    $("lesson-title").textContent = `Unit ${String(unit).padStart(2,"0")} · Page ${String(page).padStart(2,"0")}`;
    $("focus-list").innerHTML = '<div class="focus-item">Speaking goals will load from this page\\'s content file.</div>';
    $("phrase-list").textContent = "Loading useful language…";
    $("chat-log").innerHTML = "";
    addMessage($("chat-log"), "Hello! I'm your speaking partner. Let's practise the English from this Student Book page. Press Start when you're ready.");
    $("transcript-preview").textContent = "Your spoken words will appear here.";
    try {
      const path = `content/interactive-speaking/unit-${String(unit).padStart(2,"0")}/page-${String(page).padStart(2,"0")}.json`;
      const response = await fetch(path, {cache:"no-cache"});
      if (!response.ok) throw new Error(`No speaking content file found for Student Book Unit ${unit}, Page ${page}.`);
      const data = await response.json();
      $("lesson-title").textContent = data.title || `Unit ${unit} · Page ${page}`;
      $("interactive-intro").textContent = data.introduction || "Practise the vocabulary, grammar and topic from this page aloud.";
      $("focus-list").innerHTML = (data.focus || []).map(item => `<div class="focus-item">${escapeHTML(item)}</div>`).join("");
      $("phrase-list").innerHTML = (data.phrases || []).map(item => `<div class="phrase">${escapeHTML(item)}</div>`).join("");
      currentPrompt = data.opening || "Hello! Tell me a little about today's topic.";
      $("start-session-btn").dataset.opening = currentPrompt;
    } catch (error) {
      $("focus-list").innerHTML = `<div class="focus-item">${escapeHTML(error.message)}</div>`;
      $("phrase-list").textContent = "Add this page's vocabulary and useful phrases to its JSON content file.";
      $("start-session-btn").dataset.opening = "Hello! Tell me a little about yourself.";
    }
  }

  function startInteractive() {
    activeMode = "interactive"; sessionStarted = true; chatHistory = [];
    $("chat-log").innerHTML = "";
    const opening = $("start-session-btn").dataset.opening || "Hello! Let's start speaking.";
    addMessage($("chat-log"), opening);
    speak(opening);
    $("start-session-btn").disabled = true;
    $("speak-btn").disabled = !speechSupported;
    $("stop-session-btn").disabled = false;
    setSpeechStatus("conversation-status", "Your AI partner is speaking");
  }
  $("start-session-btn").addEventListener("click", startInteractive);
  $("speak-btn").addEventListener("click", () => listen("interactive"));
  $("stop-session-btn").addEventListener("click", finishSession);

  function openScenario(id) {
    activeScenario = scenarioData.find(s => s.id === id);
    $("scenario-title").textContent = activeScenario.title;
    $("scenario-mission").textContent = activeScenario.mission;
    $("scenario-emoji").textContent = activeScenario.emoji;
    $("scenario-partner").textContent = activeScenario.partner;
    $("scenario-role").textContent = activeScenario.role;
    $("partner-name").textContent = activeScenario.partner;
    $("scenario-phrases").innerHTML = activeScenario.phrases.map(p => `<div class="phrase">${escapeHTML(p)}</div>`).join("");
    $("challenge-chat-log").innerHTML = "";
    addMessage($("challenge-chat-log"), `Your mission: ${activeScenario.mission}`);
    $("challenge-transcript").textContent = "Your spoken words will appear here.";
    $("begin-challenge-btn").disabled = false;
    $("challenge-speak-btn").disabled = true;
    $("end-challenge-btn").disabled = true;
    showView("challenge-session-view");
  }
  $("begin-challenge-btn").addEventListener("click", () => {
    activeMode = "challenge"; sessionStarted = true; chatHistory = [];
    $("begin-challenge-btn").disabled = true;
    $("challenge-speak-btn").disabled = !speechSupported;
    $("end-challenge-btn").disabled = false;
    addMessage($("challenge-chat-log"), activeScenario.opening);
    speak(activeScenario.opening);
    setSpeechStatus("challenge-status", "Your AI partner is speaking");
  });
  $("challenge-speak-btn").addEventListener("click", () => listen("challenge"));
  $("end-challenge-btn").addEventListener("click", finishSession);

  function listen(mode) {
    if (!speechSupported || !sessionStarted) return;
    const statusId = mode === "interactive" ? "conversation-status" : "challenge-status";
    const transcriptId = mode === "interactive" ? "transcript-preview" : "challenge-transcript";
    const button = mode === "interactive" ? $("speak-btn") : $("challenge-speak-btn");
    if (recognition) { try { recognition.stop(); } catch(e) {} }
    recognition = setupRecognition(async (finalText, interim) => {
      if (interim) $(transcriptId).textContent = interim;
      if (!finalText) return;
      $(transcriptId).textContent = finalText;
      const log = mode === "interactive" ? $("chat-log") : $("challenge-chat-log");
      addMessage(log, finalText, "user");
      chatHistory.push({role:"user",content:finalText});
      button.classList.remove("listening");
      setSpeechStatus(statusId, "Thinking…");
      const context = mode === "interactive"
        ? {mode:"interactive-speaking",book:BOOK,unit,page,history:chatHistory}
        : {mode:"speaking-challenge",scenario:activeScenario.id,scenarioTitle:activeScenario.title,mission:activeScenario.mission,history:chatHistory};
      const result = await requestAIReply(context);
      let reply;
      if (result) {
        reply = result.reply;
        if (result.feedback) addMessage(log, `Tip: ${result.feedback}`);
      } else {
        reply = "Thanks for sharing! Your speech was recognised. The AI conversation service is not connected yet, so I can't continue with a personalised response. Once the secure AI endpoint is connected, this will become a fully adaptive conversation.";
      }
      addMessage(log, reply);
      chatHistory.push({role:"assistant",content:reply});
      speak(reply);
      setSpeechStatus(statusId, "Your turn — press the microphone to speak");
    }, statusId);
    if (!recognition) return;
    button.classList.add("listening");
    try { recognition.start(); } catch(e) { button.classList.remove("listening"); setSpeechStatus(statusId,"Microphone is already active. Try again."); }
  }

  function finishSession() {
    sessionStarted = false;
    if (recognition) { try { recognition.stop(); } catch(e) {} recognition = null; }
    if (speechSynthesisSupported) window.speechSynthesis.cancel();
    if (activeMode === "interactive") {
      $("start-session-btn").disabled = false;
      $("speak-btn").disabled = true;
      $("stop-session-btn").disabled = true;
      setSpeechStatus("conversation-status","Practice finished");
    } else {
      $("begin-challenge-btn").disabled = false;
      $("challenge-speak-btn").disabled = true;
      $("end-challenge-btn").disabled = true;
      setSpeechStatus("challenge-status","Challenge finished");
    }
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  }

  if (!speechSupported) {
    $("speech-support-note").textContent = "Speech recognition is not available in this browser. Please use a recent version of Chrome or Edge.";
    $("challenge-support-note").textContent = "Speech recognition is not available in this browser. Please use a recent version of Chrome or Edge.";
  }
})();

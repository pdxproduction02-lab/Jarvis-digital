const $ = (id) => document.getElementById(id);
const STORAGE = { tasks: "jarvis_tasks_v1", notes: "jarvis_notes_v1" };
const getList = (key) => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } };
const saveList = (key, value) => localStorage.setItem(key, JSON.stringify(value));

function addMessage(text, who = "assistant", label = "LOCAL CORE") {
  const row = document.createElement("div");
  row.className = `message ${who}`;
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = who === "assistant" ? "J" : "S";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  if (who === "assistant") {
    const sender = document.createElement("div");
    sender.className = "sender";
    sender.textContent = `JARVIS  ${label}`;
    bubble.appendChild(sender);
  }
  bubble.appendChild(document.createTextNode(text));
  row.append(avatar, bubble);
  $("messages").appendChild(row);
  $("messages").scrollTop = $("messages").scrollHeight;

  // Spoken responses use the browser's built-in text-to-speech when available.
  if (who === "assistant" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const spoken = new SpeechSynthesisUtterance(text);
    spoken.lang = "en-IN";
    spoken.rate = 0.96;
    window.speechSynthesis.speak(spoken);
  }
}

function updateOrganizer() {
  const tasks = getList(STORAGE.tasks);
  const notes = getList(STORAGE.notes);
  $("taskCount").textContent = tasks.length;
  $("noteCount").textContent = notes.length;
  $("taskPreview").textContent = tasks.length
    ? tasks.slice(0, 3).map((t, i) => `${i + 1}. ${t}`).join("  •  ")
    : "No tasks saved. Ask JARVIS to add one.";
}
function localCommand(raw) {
  const text = raw.trim();
  const lower = text.toLowerCase();
  if (/^(hi|hello|hey jarvis|good morning|good evening)[!. ]*$/.test(lower)) return "Greetings, Sir. All local systems are operational.";
  if (lower === "help" || lower.includes("what can you do")) return "LOCAL COMMANDS:\n• Add task: add task finish mathematics homework\n• Show tasks\n• Clear tasks\n• Add note: note remember science project idea\n• Show notes\n• What time is it?\n• What is today's date?\n• Activate study mode\n\nFor open-ended questions, the online AI connection is used when available.";
  if (lower.includes("time")) return `The current time is ${new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})}, Sir.`;
  if (lower.includes("date") || lower.includes("today")) return `Today is ${new Date().toLocaleDateString([], {weekday:"long", year:"numeric", month:"long", day:"numeric"})}, Sir.`;
  if (lower.includes("study mode")) return "STUDY MODE activated, Sir. Suggested focus session: 25 minutes of focused work, followed by a short break.";
  if (lower.startsWith("add task ")) {
    const task = text.slice(9).trim();
    if (!task) return "Please provide the task after the words 'add task'.";
    const tasks = getList(STORAGE.tasks); tasks.push(task); saveList(STORAGE.tasks, tasks); updateOrganizer();
    return `Task saved, Sir: "${task}".`;
  }
  if (lower === "show tasks" || lower === "list tasks") {
    const tasks = getList(STORAGE.tasks);
    return tasks.length ? "Your pending tasks, Sir:\n" + tasks.map((t,i)=>`${i+1}. ${t}`).join("\n") : "You have no saved tasks, Sir.";
  }
  if (lower === "clear tasks") { saveList(STORAGE.tasks, []); updateOrganizer(); return "All locally saved tasks have been cleared, Sir."; }
  if (lower.startsWith("note ")) {
    const note = text.slice(5).trim();
    if (!note) return "Please provide the note after the word 'note'.";
    const notes = getList(STORAGE.notes); notes.push(note); saveList(STORAGE.notes, notes); updateOrganizer();
    return "Note saved on this device, Sir.";
  }
  if (lower === "show notes") {
    const notes = getList(STORAGE.notes);
    return notes.length ? "Your saved notes, Sir:\n" + notes.map((n,i)=>`${i+1}. ${n}`).join("\n") : "There are no saved notes, Sir.";
  }
  return null;
}

async function onlineReply(message) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({message})
  });
  if (!response.ok) throw new Error("Online AI unavailable");
  const data = await response.json();
  if (!data.reply) throw new Error("No response from AI service");
  return data.reply;
}

async function sendMessage(value) {
  const message = value.trim();
  if (!message) return;
  addMessage(message, "user");
  $("messageInput").value = "";
  const local = localCommand(message);
  if (local !== null) {
    addMessage(local, "assistant", "OFFLINE CORE");
    return;
  }
  $("statusText").textContent = "CONTACTING ONLINE AI";
  $("statusDot").style.background = "#f3c77e";
  try {
    if (!navigator.onLine) throw new Error("Offline");
    const reply = await onlineReply(message);
    addMessage(reply, "assistant", "ONLINE AI");
  } catch {
    addMessage("I can't reach the online AI service right now, Sir. Your local functions are still available. Try 'help' to see offline commands.", "assistant", "OFFLINE FALLBACK");
  } finally {
    $("statusText").textContent = "LOCAL SYSTEM READY";
    $("statusDot").style.background = "#52e5ad";
  }
}

$("sendButton").addEventListener("click", () => sendMessage($("messageInput").value));
$("messageInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") sendMessage($("messageInput").value);
});
document.querySelectorAll("[data-command]").forEach(button => button.addEventListener("click", () => sendMessage(button.dataset.command)));

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => { $("voiceHint").textContent = "Listening, Sir…"; $("micButton").classList.add("listening"); };
  recognition.onend = () => { $("voiceHint").textContent = "Enter to send · Microphone support depends on your browser"; $("micButton").classList.remove("listening"); };
  recognition.onerror = () => { $("voiceHint").textContent = "Voice input unavailable. Please use text."; };
  recognition.onresult = (event) => sendMessage(event.results[0][0].transcript);
  $("micButton").addEventListener("click", () => { try { recognition.start(); } catch {} });
} else {
  $("micButton").disabled = true;
  $("micButton").title = "Speech recognition is not supported in this browser";
  $("voiceHint").textContent = "Voice recognition is not supported here yet. Text commands are ready.";
}

updateOrganizer();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}

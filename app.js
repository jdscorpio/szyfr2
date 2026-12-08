"use strict";

(() => {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const message = document.querySelector("#message");
  const result = document.querySelector("#result");
  const shift = document.querySelector("#shift");
  const shiftValue = document.querySelector("#shift-value");
  const before = document.querySelector("#alphabet-before");
  const after = document.querySelector("#alphabet-after");
  const copyButton = document.querySelector("#copy");
  const feedback = document.querySelector("#quiz-feedback");

  function rotateText(text, amount) {
    const offset = ((amount % 26) + 26) % 26;
    return Array.from(text, (character) => {
      const upper = character.toUpperCase();
      const index = alphabet.indexOf(upper);
      if (index === -1) return character;
      const shifted = alphabet[(index + offset) % alphabet.length];
      return character === upper ? shifted : shifted.toLowerCase();
    }).join("");
  }

  function renderAlphabet() {
    const amount = Number(shift.value);
    shiftValue.value = String(amount);
    shiftValue.textContent = String(amount);
    document.querySelector("#alphabet-caption").textContent = `PRZESUNIĘCIE +${amount}`;
    before.replaceChildren();
    after.replaceChildren();
    Array.from(alphabet).forEach((letter, index) => {
      const source = document.createElement("span");
      source.className = "alphabet-letter";
      source.textContent = letter;
      source.style.animationDelay = `${index * 9}ms`;
      before.append(source);

      const destination = document.createElement("span");
      destination.className = "alphabet-letter";
      destination.textContent = alphabet[(index + amount) % alphabet.length];
      destination.style.animationDelay = `${index * 9}ms`;
      after.append(destination);
    });
  }

  function runCipher(direction) {
    result.value = rotateText(message.value, direction * Number(shift.value));
    copyButton.disabled = result.value.length === 0;
    result.focus();
  }

  document.querySelector("#encrypt").addEventListener("click", () => runCipher(1));
  document.querySelector("#decrypt").addEventListener("click", () => runCipher(-1));
  shift.addEventListener("input", renderAlphabet);
  document.querySelector("#clear").addEventListener("click", () => {
    message.value = "";
    result.value = "";
    copyButton.disabled = true;
    message.focus();
  });
  document.querySelector("#try-example").addEventListener("click", () => {
    message.value = "ALA MA KOTA";
    shift.value = "3";
    renderAlphabet();
    runCipher(1);
    document.querySelector("#szyfrator").scrollIntoView({ behavior: "smooth" });
  });
  copyButton.addEventListener("click", async () => {
    if (!result.value) return;
    try {
      await navigator.clipboard.writeText(result.value);
      copyButton.innerHTML = '<span aria-hidden="true">✓</span> Skopiowano';
      window.setTimeout(() => {
        copyButton.innerHTML = '<span aria-hidden="true">▣</span> Kopiuj wynik';
      }, 1600);
    } catch {
      result.focus();
      result.select();
      const copied = document.execCommand("copy");
      copyButton.innerHTML = copied
        ? '<span aria-hidden="true">✓</span> Skopiowano'
        : '<span aria-hidden="true">▣</span> Zaznacz i skopiuj';
      window.setTimeout(() => {
        copyButton.innerHTML = '<span aria-hidden="true">▣</span> Kopiuj wynik';
      }, 1800);
    }
  });
  renderAlphabet();

  const questions = [
    {
      question: "Co dzieje się z literą A przy przesunięciu o 3?",
      answers: ["Zamienia się w C", "Zamienia się w D", "Pozostaje literą A"],
      correct: 1,
      explanation: "A → B → C → D. Trzy kroki w prawo."
    },
    {
      question: "Jak odszyfrować wiadomość zaszyfrowaną przesunięciem +3?",
      answers: ["Przesunąć litery o 3 w lewo", "Przesunąć litery o 3 w prawo", "Odwrócić kolejność liter"],
      correct: 0,
      explanation: "Odszyfrowanie cofa każdą literę o tyle samo miejsc."
    },
    {
      question: "Co zrobi szyfrator ze spacją lub cyfrą?",
      answers: ["Usunie ją", "Zamieni na literę", "Pozostawi bez zmian"],
      correct: 2,
      explanation: "Szyfrujemy tylko litery A–Z; pozostałe znaki zostają na miejscu."
    }
  ];
  let questionIndex = 0;
  let score = 0;
  let answered = false;
  let finished = false;

  function renderQuestion() {
    const item = questions[questionIndex];
    document.querySelector("#quiz-progress").textContent = `PYTANIE ${questionIndex + 1} Z ${questions.length}`;
    document.querySelector("#quiz-score").textContent = `WYNIK ${score} / ${questions.length}`;
    document.querySelector("#quiz-question").textContent = item.question;
    const options = document.querySelector("#quiz-options");
    options.replaceChildren();
    item.answers.forEach((answer, index) => {
      const label = document.createElement("label");
      label.className = "quiz-option";
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "quiz-answer";
      radio.value = String(index);
      radio.required = true;
      const text = document.createElement("span");
      text.textContent = answer;
      label.append(radio, text);
      options.append(label);
    });
    feedback.textContent = "";
    feedback.className = "quiz-feedback";
    answered = false;
    finished = false;
    document.querySelector("#quiz-submit").innerHTML = 'Sprawdź odpowiedź <span aria-hidden="true">→</span>';
  }

  document.querySelector("#quiz-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const submit = document.querySelector("#quiz-submit");
    if (finished) {
      score = 0;
      questionIndex = 0;
      renderQuestion();
      return;
    }
    if (answered) {
      questionIndex += 1;
      if (questionIndex >= questions.length) {
        document.querySelector("#quiz-question").textContent = `Ukończono quiz — ${score} / ${questions.length} poprawnych odpowiedzi!`;
        document.querySelector("#quiz-options").replaceChildren();
        feedback.textContent = score === questions.length
          ? "Świetna pamięć. Jesteś mistrzem szyfrów!"
          : "Dobra robota — wróć do historii i spróbuj ponownie.";
        feedback.className = "quiz-feedback correct";
        submit.textContent = "Zagraj ponownie";
        finished = true;
        answered = false;
        return;
      }
      renderQuestion();
      return;
    }
    const selected = document.querySelector('input[name="quiz-answer"]:checked');
    if (!selected) {
      feedback.textContent = "Wybierz jedną odpowiedź, zanim sprawdzisz.";
      feedback.className = "quiz-feedback incorrect";
      return;
    }
    const item = questions[questionIndex];
    const isCorrect = Number(selected.value) === item.correct;
    if (isCorrect) score += 1;
    feedback.textContent = `${isCorrect ? "Dobrze!" : "Jeszcze nie."} ${item.explanation}`;
    feedback.className = `quiz-feedback ${isCorrect ? "correct" : "incorrect"}`;
    document.querySelectorAll('input[name="quiz-answer"]').forEach((radio) => { radio.disabled = true; });
    document.querySelector("#quiz-score").textContent = `WYNIK ${score} / ${questions.length}`;
    submit.innerHTML = questionIndex === questions.length - 1
      ? 'Zobacz wynik <span aria-hidden="true">→</span>'
      : 'Następne pytanie <span aria-hidden="true">→</span>';
    answered = true;
  });

  renderQuestion();
})();

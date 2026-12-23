// Página de los mails. Llega con la clave de la persona (?m=). Con &do=stay ya eligió seguir en la lista.
(function () {
  var title = document.querySelector("#mails h1"), text = document.getElementById("mText"), out = document.getElementById("mOut"), err = document.getElementById("mErr");
  var NO_KEY = "Open this page from the link in one of our emails.", FAIL = "That did not work. Check your connection and try again.";
  function fail(e) { err.textContent = e.message === "no_key" ? NO_KEY : FAIL; err.hidden = false; }

  out.onclick = function () {
    err.hidden = true; out.disabled = true; out.textContent = "One moment…";
    mailAction("baja").then(function () {
      title.textContent = "You are unsubscribed"; text.textContent = "We deleted your email. You will not get more game ideas or reminders."; out.hidden = true;
    }).catch(function (e) { out.disabled = false; out.textContent = "Unsubscribe"; fail(e); });
  };
  if (/[?&]do=stay/.test(location.search)) {
    text.textContent = "One moment…";
    mailAction("seguir").then(function (r) {
      if (!r.estaba) { title.textContent = "You are not on the list"; text.textContent = "This email is not on our list anymore. You will not get more emails."; out.hidden = true; return; }
      title.textContent = "You are on the list"; text.textContent = "We will send you more game ideas. You can stop anytime.";
    }).catch(function (e) { text.textContent = "Do you want to stay on the list? Reload this page to try again."; fail(e); });
  }
})();

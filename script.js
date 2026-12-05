// Année du pied de page.
document.querySelectorAll("[data-current-year]").forEach(element => {
  element.textContent = new Date().getFullYear();
});

// URL publique de production du workflow commun. Aucune clé API dans le site.
const WEBHOOK_URL = "https://davidethanhenricosta.app.n8n.cloud/webhook/contact-portfolio";
const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  const status = document.querySelector("#form-status");
  const button = contactForm.querySelector('button[type="submit"]');
  const date = contactForm.elements.date_souhaitee;
  function updateMinDate() {
    const today = new Date();
    date.min = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
  }
  updateMinDate();
  function show(message, state) {
    status.textContent = message;
    status.dataset.state = state;
  }
  contactForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (button.disabled) return;
    updateMinDate();
    if (!contactForm.reportValidity()) return;
    const fields = ["nom", "email", "organisation", "message", "date_souhaitee", "heure_souhaitee"];
    const payload = new URLSearchParams();
    for (const key of fields) payload.set(key, contactForm.elements[key].value.trim());
    if (payload.get("nom").length < 2 || payload.get("message").length < 10) {
      show("Vérifiez votre nom et votre message (10 caractères minimum).", "error");
      return;
    }
    button.disabled = true;
    show("Envoi en cours…", "pending");
    try {
      const response = await fetch(WEBHOOK_URL, { method: "POST", body: payload });
      let result;
      try { result = await response.json(); } catch { result = null; }
      if (!response.ok || result?.ok !== true || !result?.reference) {
        show(result?.message && typeof result.message === "string" && !response.ok ? result.message : "L’envoi n’a pas pu être confirmé. Vérifiez le formulaire ou contactez l’équipe du TP.", "error");
        return;
      }
      contactForm.reset();
      show(`Demande reçue. Référence : ${result.reference}. Vous recevrez une réponse par e-mail.`, "success");
    } catch (error) {
      show("Impossible de joindre le serveur. Vérifiez votre connexion ou la publication du workflow n8n.", "error");
    } finally {
      button.disabled = false;
    }
  });
}

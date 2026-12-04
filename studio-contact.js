const contactForm = document.querySelector("#studio-contact-form");
const contactSubmit = contactForm.querySelector('button[type="submit"]');
const contactStatuses = contactForm.querySelectorAll("[data-contact-state]");

function showContactStatus(state) {
  for (const status of contactStatuses) {
    status.hidden = status.dataset.contactState !== state;
  }
}

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (contactSubmit.disabled) return;

  contactSubmit.disabled = true;
  showContactStatus("sending");
  try {
    const response = await fetch(contactForm.action, {
      method: "POST",
      body: new FormData(contactForm),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      showContactStatus("error");
      return;
    }
    const result = await response.json();
    if (result.ok !== true) {
      showContactStatus("error");
      return;
    }
    contactForm.reset();
    showContactStatus("success");
    trackAnalytics("contact_form_success");
  } catch {
    showContactStatus("error");
  } finally {
    contactSubmit.disabled = false;
  }
});

const wechatTrigger = document.querySelector(".wechat-trigger");
const wechatDialog = document.querySelector("#wechat-dialog");

wechatTrigger.addEventListener("click", () => wechatDialog.showModal());
wechatDialog.addEventListener("click", (event) => {
  if (event.target === wechatDialog) wechatDialog.close();
});
wechatDialog.addEventListener("close", () => wechatTrigger.focus());

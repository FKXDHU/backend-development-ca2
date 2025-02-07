function showNotification(message, type = 'info') {
    let container = document.getElementById('notification-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'notification-container';
      container.style.position = 'fixed';
      container.style.top = '70px'; 
      container.style.right = '20px';
      container.style.zIndex = '1050';
      container.style.width = '300px';
      document.body.appendChild(container);
    }
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.setAttribute('role', 'alert');
    alertDiv.innerHTML = `
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    container.appendChild(alertDiv);
    setTimeout(() => {
      alertDiv.classList.remove('show');
      setTimeout(() => {if (container.contains(alertDiv)) {container.removeChild(alertDiv);}}, 500);
    }, 3000);
  }
  function customPrompt(message, defaultValue = "") {
    return new Promise((resolve) => {
      let modal = document.getElementById("customPromptModal");
      if (!modal) {
        modal = document.createElement("div");
        modal.innerHTML = `
          <div class="modal fade" id="customPromptModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog">
              <div class="modal-content">
                <div class="modal-header">
                  <h5 class="modal-title">Input</h5>
                  <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                  <p id="customPromptMessage"></p>
                  <input type="text" class="form-control" id="customPromptInput" placeholder="Enter text here">
                </div>
                <div class="modal-footer">
                  <button type="button" class="btn btn-secondary" id="customPromptCancel">Cancel</button>
                  <button type="button" class="btn btn-primary" id="customPromptOk">OK</button>
                </div>
              </div>
            </div>
          </div>
        `;
        document.body.appendChild(modal);
      }
      const promptModalEl = document.getElementById("customPromptModal");
      const bsModal = new bootstrap.Modal(promptModalEl);
      document.getElementById("customPromptMessage").innerText = message;
      const inputElem = document.getElementById("customPromptInput");
      inputElem.value = defaultValue;
      const okButton = document.getElementById("customPromptOk");
      const cancelButton = document.getElementById("customPromptCancel");
      okButton.onclick = () => {
        bsModal.hide();
        resolve(inputElem.value);
      };
      cancelButton.onclick = () => {
        bsModal.hide();
        resolve(null);
      };
      promptModalEl.addEventListener("hidden.bs.modal", () => {
        okButton.onclick = null;
        cancelButton.onclick = null;
      }, { once: true });
      bsModal.show();
    });
  }
  function customConfirm(message) {
    return new Promise((resolve) => {
      let modal = document.getElementById("customConfirmModal");
      if (!modal) {
        modal = document.createElement("div");
        modal.innerHTML = `
          <div class="modal fade" id="customConfirmModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog">
              <div class="modal-content">
                <div class="modal-header">
                  <h5 class="modal-title">Confirm</h5>
                  <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                  <p id="customConfirmMessage"></p>
                </div>
                <div class="modal-footer">
                  <button type="button" class="btn btn-secondary" id="customConfirmCancel">Cancel</button>
                  <button type="button" class="btn btn-danger" id="customConfirmOk">Confirm</button>
                </div>
              </div>
            </div>
          </div>
        `;
        document.body.appendChild(modal);
      }
      const confirmModalEl = document.getElementById("customConfirmModal");
      const bsModal = new bootstrap.Modal(confirmModalEl);
      document.getElementById("customConfirmMessage").innerText = message;
      const okButton = document.getElementById("customConfirmOk");
      const cancelButton = document.getElementById("customConfirmCancel");
      okButton.onclick = () => {
        bsModal.hide();
        resolve(true);
      };
      cancelButton.onclick = () => {
        bsModal.hide();
        resolve(false);
      };
      confirmModalEl.addEventListener("hidden.bs.modal", () => {
        okButton.onclick = null;
        cancelButton.onclick = null;
      }, { once: true });
      bsModal.show();
    });
  }
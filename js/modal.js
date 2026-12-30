/**
 * Certificate Lightbox Modal Controller
 */
window.openCertModal = function (imageSrc, title) {
  const modal = document.getElementById('cert-modal');
  const modalImg = document.getElementById('cert-modal-img');
  const modalTitle = document.getElementById('cert-modal-title');
  if (!modal || !modalImg) return;

  modalImg.src = imageSrc;
  if (modalTitle && title) modalTitle.textContent = title;

  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
};

window.closeCertModal = function () {
  const modal = document.getElementById('cert-modal');
  if (!modal) return;

  modal.classList.add('hidden');
  document.body.style.overflow = '';
};

function initCertificateModal() {
  const certModal = document.getElementById('cert-modal');
  if (certModal) {
    certModal.addEventListener('click', (e) => {
      if (e.target === certModal) window.closeCertModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') window.closeCertModal();
  });
}

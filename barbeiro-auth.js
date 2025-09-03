// Autenticação para barbeiros

function showAlert(message, type = "error") {
  const alertContainer = document.getElementById("alertContainer")
  const alertDiv = document.createElement("div")
  alertDiv.className = `alert alert-${type}`
  alertDiv.textContent = message

  alertContainer.innerHTML = ""
  alertContainer.appendChild(alertDiv)

  setTimeout(() => {
    alertDiv.remove()
  }, 5000)
}

document.addEventListener("DOMContentLoaded", () => {
  const barbeiroLoginForm = document.getElementById("barbeiroLoginForm")

  if (barbeiroLoginForm) {
    barbeiroLoginForm.addEventListener("submit", function (e) {
      e.preventDefault()

      const formData = new FormData(this)
      const codigo = formData.get("codigo")
      const senha = formData.get("senha")

      const barbeiros = JSON.parse(localStorage.getItem("barbeiros") || "[]")
      const barbeiro = barbeiros.find((b) => b.codigo === codigo && b.senha === senha)

      if (barbeiro) {
        localStorage.setItem("barbeiroLogado", JSON.stringify(barbeiro))
        showAlert("Login realizado com sucesso! Redirecionando...", "success")

        setTimeout(() => {
          window.location.href = "barbeiro-dashboard.html"
        }, 1500)
      } else {
        showAlert("Código ou senha incorretos!")
      }
    })
  }
})

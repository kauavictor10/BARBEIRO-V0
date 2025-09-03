// Funções de autenticação para clientes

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

// Cadastro de cliente
document.addEventListener("DOMContentLoaded", () => {
  const cadastroForm = document.getElementById("cadastroForm")
  const loginForm = document.getElementById("loginForm")

  if (cadastroForm) {
    cadastroForm.addEventListener("submit", (e) => {
      e.preventDefault()

      const formData = new FormData(cadastroForm)
      const nome = formData.get("nome")
      const email = formData.get("email")
      const telefone = formData.get("telefone")
      const senha = formData.get("senha")
      const confirmarSenha = formData.get("confirmarSenha")

      // Validações
      if (senha !== confirmarSenha) {
        showAlert("As senhas não coincidem!")
        return
      }

      // Verificar se email já existe
      const clientes = JSON.parse(localStorage.getItem("clientes") || "[]")
      const emailExiste = clientes.find((cliente) => cliente.email === email)

      if (emailExiste) {
        showAlert("Este email já está cadastrado!")
        return
      }

      // Criar novo cliente
      const novoCliente = {
        id: Date.now(),
        nome,
        email,
        telefone,
        senha,
        dataCadastro: new Date().toISOString(),
      }

      clientes.push(novoCliente)
      localStorage.setItem("clientes", JSON.stringify(clientes))

      // Login automático
      localStorage.setItem("clienteLogado", JSON.stringify(novoCliente))

      showAlert("Cadastro realizado com sucesso! Redirecionando...", "success")

      setTimeout(() => {
        window.location.href = "agendamento.html"
      }, 2000)
    })
  }

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault()

      const formData = new FormData(loginForm)
      const email = formData.get("email")
      const senha = formData.get("senha")

      const clientes = JSON.parse(localStorage.getItem("clientes") || "[]")
      const cliente = clientes.find((c) => c.email === email && c.senha === senha)

      if (cliente) {
        localStorage.setItem("clienteLogado", JSON.stringify(cliente))
        showAlert("Login realizado com sucesso! Redirecionando...", "success")

        setTimeout(() => {
          window.location.href = "agendamento.html"
        }, 1500)
      } else {
        showAlert("Email ou senha incorretos!")
      }
    })
  }
})

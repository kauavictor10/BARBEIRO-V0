// Sistema de agendamento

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

function checkAuth() {
  const clienteLogado = localStorage.getItem("clienteLogado")
  if (!clienteLogado) {
    window.location.href = "login.html"
    return null
  }
  return JSON.parse(clienteLogado)
}

function loadBarbeiros() {
  const barbeiros = JSON.parse(localStorage.getItem("barbeiros") || "[]")
  const barbeiroSelect = document.getElementById("barbeiro")

  barbeiroSelect.innerHTML = '<option value="">Selecione um barbeiro</option>'
  barbeiros.forEach((barbeiro) => {
    const option = document.createElement("option")
    option.value = barbeiro.id
    option.textContent = `${barbeiro.nome} - ${barbeiro.especialidade}`
    barbeiroSelect.appendChild(option)
  })
}

function updateResumo() {
  const barbeiro = document.getElementById("barbeiro")
  const servico = document.getElementById("servico")
  const data = document.getElementById("data")
  const horario = document.getElementById("horario")
  const resumoDiv = document.getElementById("resumoAgendamento")
  const resumoTexto = document.getElementById("resumoTexto")
  const resumoPreco = document.getElementById("resumoPreco")

  if (barbeiro.value && servico.value && data.value && horario.value) {
    const barbeiroNome = barbeiro.options[barbeiro.selectedIndex].text
    const servicoTexto = servico.options[servico.selectedIndex].text
    const preco = servico.options[servico.selectedIndex].dataset.price

    const dataFormatada = new Date(data.value).toLocaleDateString("pt-BR")

    resumoTexto.textContent = `${barbeiroNome} - ${servicoTexto} em ${dataFormatada} às ${horario.value}`
    resumoPreco.textContent = `Total: R$ ${preco},00`
    resumoDiv.style.display = "block"
  } else {
    resumoDiv.style.display = "none"
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const cliente = checkAuth()
  if (!cliente) return

  // Mostrar informações do usuário
  document.getElementById("userInfo").textContent = `Olá, ${cliente.nome}`

  // Logout
  document.getElementById("logoutBtn").addEventListener("click", (e) => {
    e.preventDefault()
    localStorage.removeItem("clienteLogado")
    window.location.href = "index.html"
  })

  loadBarbeiros()

  // Definir data mínima como hoje
  const hoje = new Date().toISOString().split("T")[0]
  document.getElementById("data").min = hoje

  // Listeners para atualizar resumo
  ;["barbeiro", "servico", "data", "horario"].forEach((id) => {
    document.getElementById(id).addEventListener("change", updateResumo)
  })

  // Form de agendamento
  document.getElementById("agendamentoForm").addEventListener("submit", function (e) {
    e.preventDefault()

    const formData = new FormData(this)
    const barbeiroId = Number.parseInt(formData.get("barbeiro"))
    const servico = formData.get("servico")
    const data = formData.get("data")
    const horario = formData.get("horario")
    const observacoes = formData.get("observacoes")

    // Verificar se horário está disponível
    const agendamentos = JSON.parse(localStorage.getItem("agendamentos") || "[]")
    const horarioOcupado = agendamentos.find(
      (ag) => ag.barbeiroId === barbeiroId && ag.data === data && ag.horario === horario && ag.status !== "cancelado",
    )

    if (horarioOcupado) {
      showAlert("Este horário já está ocupado! Escolha outro horário.")
      return
    }

    // Obter preço do serviço
    const servicoSelect = document.getElementById("servico")
    const preco = Number.parseInt(servicoSelect.options[servicoSelect.selectedIndex].dataset.price)

    // Criar agendamento
    const novoAgendamento = {
      id: Date.now(),
      clienteId: cliente.id,
      clienteNome: cliente.nome,
      clienteEmail: cliente.email,
      clienteTelefone: cliente.telefone,
      barbeiroId,
      servico,
      data,
      horario,
      observacoes,
      preco,
      status: "agendado",
      dataAgendamento: new Date().toISOString(),
    }

    agendamentos.push(novoAgendamento)
    localStorage.setItem("agendamentos", JSON.stringify(agendamentos))

    showAlert("Agendamento realizado com sucesso!", "success")

    // Limpar formulário
    this.reset()
    document.getElementById("resumoAgendamento").style.display = "none"

    setTimeout(() => {
      window.location.href = "index.html"
    }, 2000)
  })
})

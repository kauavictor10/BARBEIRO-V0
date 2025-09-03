// Dashboard do barbeiro

function checkBarbeiroAuth() {
  const barbeiroLogado = localStorage.getItem("barbeiroLogado")
  if (!barbeiroLogado) {
    window.location.href = "barbeiro-login.html"
    return null
  }
  return JSON.parse(barbeiroLogado)
}

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("pt-BR")
}

function getAgendamentosBarbeiro(barbeiroId) {
  const agendamentos = JSON.parse(localStorage.getItem("agendamentos") || "[]")
  return agendamentos.filter((ag) => ag.barbeiroId === barbeiroId)
}

function getAgendamentosMes(barbeiroId) {
  const agendamentos = getAgendamentosBarbeiro(barbeiroId)
  const hoje = new Date()
  const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
  const fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0)

  return agendamentos.filter((ag) => {
    const dataAgendamento = new Date(ag.data)
    return dataAgendamento >= inicioMes && dataAgendamento <= fimMes
  })
}

function calculateStats(barbeiro) {
  const agendamentosMes = getAgendamentosMes(barbeiro.id)
  const todosAgendamentos = getAgendamentosBarbeiro(barbeiro.id)

  // Total de atendimentos do mês
  const totalAtendimentos = agendamentosMes.length

  // Faturamento do mês
  const faturamentoMes = agendamentosMes.reduce((total, ag) => total + ag.preco, 0)

  // Total de clientes únicos
  const clientesUnicos = new Set(todosAgendamentos.map((ag) => ag.clienteId))
  const totalClientes = clientesUnicos.size

  // Serviço mais vendido
  const servicosCount = {}
  agendamentosMes.forEach((ag) => {
    servicosCount[ag.servico] = (servicosCount[ag.servico] || 0) + 1
  })

  const servicoMaisVendido = Object.keys(servicosCount).reduce(
    (a, b) => (servicosCount[a] > servicosCount[b] ? a : b),
    "-",
  )

  return {
    totalAtendimentos,
    faturamentoMes,
    totalClientes,
    servicoMaisVendido: servicoMaisVendido === "-" ? "-" : getServiceName(servicoMaisVendido),
  }
}

function getServiceName(serviceCode) {
  const services = {
    corte: "Corte",
    barba: "Barba",
    "corte-barba": "Corte + Barba",
  }
  return services[serviceCode] || serviceCode
}

function loadAgendamentos(barbeiro) {
  const agendamentos = getAgendamentosBarbeiro(barbeiro.id)
  const tbody = document.getElementById("agendamentosTable")

  tbody.innerHTML = ""

  // Ordenar por data (mais recentes primeiro)
  agendamentos.sort((a, b) => new Date(b.data) - new Date(a.data))

  agendamentos.slice(0, 10).forEach((ag) => {
    const row = document.createElement("tr")
    row.innerHTML = `
            <td>${formatDate(ag.data)}</td>
            <td>${ag.horario}</td>
            <td>${ag.clienteNome}</td>
            <td>${getServiceName(ag.servico)}</td>
            <td>${formatCurrency(ag.preco)}</td>
            <td><span style="color: #27ae60; font-weight: bold;">${ag.status}</span></td>
        `
    tbody.appendChild(row)
  })

  if (agendamentos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Nenhum agendamento encontrado</td></tr>'
  }
}

function loadClientes(barbeiro) {
  const agendamentos = getAgendamentosBarbeiro(barbeiro.id)
  const tbody = document.getElementById("clientesTable")

  // Agrupar por cliente
  const clientesMap = {}
  agendamentos.forEach((ag) => {
    if (!clientesMap[ag.clienteId]) {
      clientesMap[ag.clienteId] = {
        nome: ag.clienteNome,
        email: ag.clienteEmail,
        telefone: ag.clienteTelefone,
        ultimoAtendimento: ag.data,
        totalGasto: 0,
        atendimentos: [],
      }
    }

    clientesMap[ag.clienteId].atendimentos.push(ag)
    clientesMap[ag.clienteId].totalGasto += ag.preco

    // Atualizar último atendimento se for mais recente
    if (new Date(ag.data) > new Date(clientesMap[ag.clienteId].ultimoAtendimento)) {
      clientesMap[ag.clienteId].ultimoAtendimento = ag.data
    }
  })

  tbody.innerHTML = ""

  const clientes = Object.values(clientesMap)
  clientes.sort((a, b) => new Date(b.ultimoAtendimento) - new Date(a.ultimoAtendimento))

  clientes.forEach((cliente) => {
    const row = document.createElement("tr")
    row.innerHTML = `
            <td>${cliente.nome}</td>
            <td>${cliente.email}</td>
            <td>${cliente.telefone}</td>
            <td>${formatDate(cliente.ultimoAtendimento)}</td>
            <td>${formatCurrency(cliente.totalGasto)}</td>
        `
    tbody.appendChild(row)
  })

  if (clientes.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Nenhum cliente encontrado</td></tr>'
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const barbeiro = checkBarbeiroAuth()
  if (!barbeiro) return

  // Mostrar informações do barbeiro
  document.getElementById("barbeiroInfo").textContent = barbeiro.nome
  document.getElementById("welcomeMessage").textContent = `Bem-vindo, ${barbeiro.nome}!`

  // Logout
  document.getElementById("logoutBtn").addEventListener("click", (e) => {
    e.preventDefault()
    localStorage.removeItem("barbeiroLogado")
    window.location.href = "barbeiro-login.html"
  })

  // Calcular e exibir estatísticas
  const stats = calculateStats(barbeiro)

  document.getElementById("totalAtendimentos").textContent = stats.totalAtendimentos
  document.getElementById("faturamentoMes").textContent = formatCurrency(stats.faturamentoMes)
  document.getElementById("totalClientes").textContent = stats.totalClientes
  document.getElementById("servicoMaisVendido").textContent = stats.servicoMaisVendido

  // Carregar tabelas
  loadAgendamentos(barbeiro)
  loadClientes(barbeiro)
})

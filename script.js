// Inicializar dados dos barbeiros se não existirem
function initializeBarbeiros() {
  const barbeiros = localStorage.getItem("barbeiros")
  if (!barbeiros) {
    const defaultBarbeiros = [
      {
        id: 1,
        nome: "João Silva",
        codigo: "JOAO001",
        senha: "123456",
        especialidade: "Cortes clássicos",
      },
      {
        id: 2,
        nome: "Pedro Santos",
        codigo: "PEDRO002",
        senha: "123456",
        especialidade: "Barbas e bigodes",
      },
      {
        id: 3,
        nome: "Carlos Lima",
        codigo: "CARLOS003",
        senha: "123456",
        especialidade: "Cortes modernos",
      },
    ]
    localStorage.setItem("barbeiros", JSON.stringify(defaultBarbeiros))
  }
}

// Carregar barbeiros na página inicial
function loadBarbeiros() {
  const barbeiros = JSON.parse(localStorage.getItem("barbeiros") || "[]")
  const barbersGrid = document.getElementById("barbersGrid")

  if (barbersGrid) {
    barbersGrid.innerHTML = ""
    barbeiros.forEach((barbeiro) => {
      const barbeiroCard = document.createElement("div")
      barbeiroCard.className = "barber-card"
      barbeiroCard.innerHTML = `
                <div class="barber-avatar">${barbeiro.nome.charAt(0)}</div>
                <h4>${barbeiro.nome}</h4>
                <p>${barbeiro.especialidade}</p>
            `
      barbersGrid.appendChild(barbeiroCard)
    })
  }
}

// Inicializar quando a página carregar
document.addEventListener("DOMContentLoaded", () => {
  initializeBarbeiros()
  loadBarbeiros()
})

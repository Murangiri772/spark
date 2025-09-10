// ================================
// Spark Cargo Express System
// ================================
class TransportSystem {
  constructor() {
    this.users = JSON.parse(localStorage.getItem("users")) || {
      admin: {
        password: "admin123",
        isAdmin: true,
        shipments: []
      },
    };
    this.currentUser = localStorage.getItem("currentUser") || null;
    this.checkLoginStatus();
  }

  // --- AUTH METHODS ---
  registerUser(username, password) {
    if (this.users[username]) throw new Error("Username already exists");

    this.users[username] = {
      password,
      isAdmin: false,
      shipments: []
    };
    this.saveData();
    return "Registration successful!";
  }

  loginUser(username, password) {
    const user = this.users[username];
    if (!user || user.password !== password) {
      throw new Error("Invalid username or password");
    }
    if (user.isLocked) throw new Error("This account is locked");

    this.currentUser = username;
    localStorage.setItem("currentUser", username);
    this.saveData();
    return user.isAdmin;
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem("currentUser");
    return "Logged out successfully";
  }

  // --- SHIPMENT ACTIONS ---
  bookCargo(destination, weight) {
    if (!destination || weight <= 0) throw new Error("Invalid booking details");

    const shipment = {
      id: Date.now(),
      destination,
      weight,
      status: "Booked",
      date: new Date().toISOString()
    };

    this.users[this.currentUser].shipments.unshift(shipment);
    this.saveData();
    return `Cargo booked to ${destination} (${weight}kg)`;
  }

  cancelCargo(shipmentId) {
    const shipments = this.users[this.currentUser].shipments;
    const shipment = shipments.find(s => s.id == shipmentId);

    if (!shipment) throw new Error("Shipment not found");
    if (shipment.status !== "Booked") throw new Error("Cannot cancel this shipment");

    shipment.status = "Cancelled";
    this.saveData();
    return "Shipment cancelled successfully";
  }

  assignCargo(username, shipmentId) {
    if (!this.users[username]) throw new Error("Driver not found");

    const shipment = this.users[this.currentUser].shipments.find(s => s.id == shipmentId);
    if (!shipment) throw new Error("Shipment not found");

    shipment.status = `Assigned to ${username}`;
    this.users[username].shipments.unshift({ ...shipment, status: "Assigned" });

    this.saveData();
    return `Shipment assigned to ${username}`;
  }

  // --- DASHBOARD UPDATES ---
  updateDashboard() {
    if (!this.currentUser) return;
    const user = this.users[this.currentUser];

    const welcomeEl = document.getElementById("userWelcome");
    if (welcomeEl) welcomeEl.textContent = this.currentUser;

    this.updateShipmentList();

    if (user.isAdmin) {
      this.updateAdminDashboard();
    }
  }

  updateShipmentList() {
    const tableBody = document.getElementById("shipment-body");
    if (!tableBody) return;

    tableBody.innerHTML = "";
    this.users[this.currentUser].shipments.forEach((s) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${new Date(s.date).toLocaleString()}</td>
        <td>${s.destination}</td>
        <td>${s.weight}kg</td>
        <td>${s.status}</td>
        <td>${s.id}</td>
      `;
      tableBody.appendChild(row);
    });
  }

  updateAdminDashboard() {
    const userList = document.getElementById("adminUserList");
    if (!userList) return;
    userList.innerHTML = "";

    Object.entries(this.users).forEach(([username, data]) => {
      if (username !== "admin") {
        const card = document.createElement("div");
        card.className = "user-card";
        card.innerHTML = `
          <h3>${username}</h3>
          <p>Total Shipments: ${data.shipments.length}</p>
          <button onclick="transportSystem.toggleUserAccount('${username}')">
            ${data.isLocked ? "Unlock" : "Lock"} Account
          </button>
        `;
        userList.appendChild(card);
      }
    });
  }

  // --- HELPERS ---
  saveData() {
    localStorage.setItem("users", JSON.stringify(this.users));
    this.updateDashboard();
  }

  checkLoginStatus() {
    if (this.currentUser) {
      this.updateDashboard();
    }
  }

  toggleUserAccount(username) {
    this.users[username].isLocked = !this.users[username].isLocked;
    this.saveData();
    this.updateAdminDashboard();
  }
}

// ================================
// Initialize System
// ================================
const transportSystem = new TransportSystem();

// ================================
// Event Handlers
// ================================
function handleRegister() {
  try {
    const user = document.getElementById("registerUsername").value;
    const pass = document.getElementById("registerPassword").value;
    alert(transportSystem.registerUser(user, pass));
  } catch (e) {
    alert(e.message);
  }
}

function handleLogin() {
  try {
    const user = document.getElementById("loginUsername").value;
    const pass = document.getElementById("loginPassword").value;
    const isAdmin = transportSystem.loginUser(user, pass);
    alert(`Login successful! ${isAdmin ? "Admin" : "Client"} mode`);
  } catch (e) {
    alert(e.message);
  }
}

function handleLogout() {
  alert(transportSystem.logout());
}

function handleBookCargo() {
  try {
    const destination = document.getElementById("cargoDestination").value;
    const weight = document.getElementById("cargoWeight").value;
    alert(transportSystem.bookCargo(destination, weight));
  } catch (e) {
    alert(e.message);
  }
}

function handleCancelCargo() {
  try {
    const id = document.getElementById("cargoId").value;
    alert(transportSystem.cancelCargo(id));
  } catch (e) {
    alert(e.message);
  }
}

function handleAssignCargo() {
  try {
    const driver = document.getElementById("driverUsername").value;
    const id = document.getElementById("assignCargoId").value;
    alert(transportSystem.assignCargo(driver, id));
  } catch (e) {
    alert(e.message);
  }
}

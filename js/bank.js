// Cargo System Class
class CargoSystem {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('users')) || {
            admin: {
                password: 'admin123',
                isAdmin: true,
                shipments: []
            }
        };

        this.shipments = JSON.parse(localStorage.getItem('shipments')) || [];
        this.currentUser = null;

        this.initializeEventListeners();
        this.checkLoginStatus();
    }

    // Authentication
    registerUser(username, password) {
        if (this.users[username]) throw new Error('Username already exists');
        this.users[username] = { password, isAdmin: false, shipments: [] };
        this.saveData();
        window.location.reload();
    }

    loginUser(username, password) {
        const user = this.users[username];
        if (!user || user.password !== password) throw new Error('Invalid username or password');
        this.currentUser = username;
        localStorage.setItem('currentUser', username);
        window.location.reload();
        return user.isAdmin;
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.hideAllDashboards();
        window.location.reload();
    }

    // Shipment Management
    createShipment(details) {
        const shipment = {
            id: `SCX-${Date.now()}`,
            user: this.currentUser,
            origin: details.origin,
            destination: details.destination,
            status: "Pending Pickup",
            date: new Date().toISOString(),
            history: ["Shipment created"]
        };

        this.shipments.unshift(shipment);
        this.users[this.currentUser].shipments.push(shipment.id);
        this.saveData();
        return shipment.id;
    }

    updateShipmentStatus(shipmentId, statusUpdate) {
        const shipment = this.shipments.find(s => s.id === shipmentId);
        if (!shipment) throw new Error('Shipment not found');
        shipment.status = statusUpdate;
        shipment.history.unshift(`${statusUpdate} - ${new Date().toLocaleString()}`);
        this.saveData();
    }

    // Admin
    getAllShipments() {
        return this.shipments;
    }

    // Save
    saveData() {
        localStorage.setItem('users', JSON.stringify(this.users));
        localStorage.setItem('shipments', JSON.stringify(this.shipments));
        this.updateDashboard();
    }

    // UI Event Listeners
    initializeEventListeners() {
        // Login/Register
        document.getElementById('loginForm')?.addEventListener('submit', e => this.handleLogin(e));
        document.getElementById('registerForm')?.addEventListener('submit', e => this.handleRegister(e));

        // Shipment booking
        document.getElementById('shipmentForm')?.addEventListener('submit', e => this.handleNewShipment(e));

        // Logout
        document.getElementById('logoutBtn')?.addEventListener('click', () => this.logout());
        document.getElementById('adminLogoutBtn')?.addEventListener('click', () => this.logout());

        // Tabs
        document.querySelectorAll('.sidebar-menu li[data-tab]').forEach(tab => {
            tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
        });
    }

    // Event Handlers
    handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        const msg = document.getElementById('loginMessage');
        try {
            const isAdmin = this.loginUser(username, password);
            this.closeAllModals();
            if (isAdmin) {
                document.getElementById('adminDashboard').classList.remove('hidden');
            } else {
                document.getElementById('dashboard').classList.remove('hidden');
            }
            this.updateDashboard();
        } catch (err) {
            msg.textContent = err.message;
            msg.className = 'error message';
        }
    }

    handleRegister(e) {
        e.preventDefault();
        const u = document.getElementById('registerUsername').value;
        const p = document.getElementById('registerPassword').value;
        const cp = document.getElementById('confirmPassword').value;
        const msg = document.getElementById('registerMessage');
        if (p !== cp) {
            msg.textContent = 'Passwords do not match';
            msg.className = 'error message';
            return;
        }
        try {
            this.registerUser(u, p);
            msg.textContent = 'Registered successfully! Please login.';
            msg.className = 'success message';
        } catch (err) {
            msg.textContent = err.message;
            msg.className = 'error message';
        }
    }

    handleNewShipment(e) {
        e.preventDefault();
        const origin = document.getElementById('origin').value;
        const destination = document.getElementById('destination').value;
        const msg = document.getElementById('shipmentMessage');
        try {
            const id = this.createShipment({ origin, destination });
            msg.textContent = `Shipment booked successfully! Tracking ID: ${id}`;
            msg.className = 'success message';
            e.target.reset();
        } catch (err) {
            msg.textContent = err.message;
            msg.className = 'error message';
        }
    }

    // Dashboard Updates
    updateDashboard() {
        if (!this.currentUser) return;
        const user = this.users[this.currentUser];

        // Customer dashboard
        if (!user.isAdmin) {
            const list = document.getElementById('shipmentList');
            if (list) {
                list.innerHTML = '';
                const myShipments = this.shipments.filter(s => s.user === this.currentUser);
                myShipments.forEach(s => {
                    const li = document.createElement('li');
                    li.textContent = `${s.id} - ${s.origin} → ${s.destination} [$]()

const form  = document.getElementById("client-form");
const button = document.querySelector("button");
const list = document.getElementById("client-list")
const nameEl = document.getElementById("clientName");
const emailEl = document.getElementById("clientEmail");
const balanceEl = document.getElementById("clientBalance");
const exportBtn = document.getElementById("export-btn");
const emptyState = document.getElementById("empty-state")
let clients = JSON.parse(localStorage.getItem("clients")) || [];
let currency = localStorage.getItem("currency") || "$";
document.getElementById("currency").value = currency;

function saveToStorage(){
    localStorage.setItem("clients", JSON.stringify(clients));
}
function changeCurrency(newCurrency){
    currency = newCurrency;
    localStorage.setItem("currency", newCurrency);
    displayClient();
}

function displayClient() {
    list.innerHTML = "";
    if(clients.length===0){
        emptyState.style.display="block";
    } else {
        emptyState.style.display="none";
    }
    const totalClients = clients.length;
    const totalOwed = clients.reduce((sum, client) => sum + client.balance, 0);
    document.getElementById("total-clients").innerText = totalClients;
    document.getElementById("total-balance").innerText = `${currency}${totalOwed}`;
    clients.forEach(client => {
        const li = document.createElement("li");

        if(client.isEditing){
            li.innerHTML =  `<span><strong>${client.name}</strong><br>
            <div class="edit-container">New Balance: <input type="number" id="input-${client.id}" value="${client.balance}">
            <button onclick="editBalance('${client.id}')">✔</button></div>`
        }

        else {li.innerHTML = `<span>
        <strong>${client.name}</strong><br>${currency}${client.balance}</span>
        <div><button onclick="editBalance('${client.id}')">✎</button>
        <button onclick="deleteClient('${client.id}')">✘</button></div>`;
        }
        list.appendChild(li)
    });
}
function editBalance(clientId){
    const client = clients.find(c=> c.id === clientId);
    if(!client){return}

    if(client.isEditing){
        client.balance = parseFloat(document.getElementById(`input-${clientId}`).value) || 0;
        client.updatedAt = new Date().toISOString();
        client.isEditing=false;
        saveToStorage();
    }
    else {
        client.isEditing = true
    }
    displayClient()
}
function deleteClient(clientId){
    const client = clients.find(c=> c.id === clientId);
    const clientName = client? client.name : "this client";

    const confirmed = confirm(`Are you sure you want to delete ${clientName}?`)
    if(confirmed) {clients=clients.filter(c=> c.id!==clientId);
    saveToStorage()
    displayClient()
    }
}
function exportToCSV() {
    if (clients.length === 0) {
        alert("No data to export!");
        return;
    }

    let csvContent = "Name,Email,Balance (" + currency + "),Date Added\n";

    clients.forEach(client => {
        const row = `"${client.name}","${client.email}","${client.balance}","${new Date(client.createdAt).toLocaleDateString()}"`;
        csvContent += row + "\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `DueTrack_Report_${new Date().toISOString().slice(0,10)}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

form.addEventListener("submit", e=> {
    e.preventDefault();

    const client = {
        id: crypto.randomUUID(), 
        name: nameEl.value,
        email: emailEl.value,
        balance: parseFloat(balanceEl.value) || 0,
        isEditing: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    }
    clients.push(client);
    saveToStorage();
    displayClient();
    form.reset()
});
exportBtn.addEventListener("click", exportToCSV)

displayClient();
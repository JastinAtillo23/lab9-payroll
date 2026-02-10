
// Get all DOM elements
const form = document.getElementById('payrollForm');
const empNameInput = document.getElementById('empName');
const hoursInput = document.getElementById('hours');
const rateInput = document.getElementById('rate');
const taxInput = document.getElementById('tax');
const otherDedInput = document.getElementById('otherDed');
const submitBtn = document.getElementById('submitBtn');
const resetBtn = document.getElementById('resetBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const exportBtn = document.getElementById('exportBtn');
const tbody = document.getElementById('payrollTbody');

// Summary elements
const sumEmployees = document.getElementById('sumEmployees');
const sumGross = document.getElementById('sumGross');
const sumDed = document.getElementById('sumDed');
const sumNet = document.getElementById('sumNet');

// Store payroll records
let payrollRecords = [];
let editingIndex = null;


// LOAD DATA FROM LOCALSTORAGE
function loadFromStorage() {
    const saved = localStorage.getItem('payrollRecords');
    if (saved) {
        try {
            payrollRecords = JSON.parse(saved);
            renderTable();
            updateSummary();
        } catch (e) {
            console.error('Error loading data:', e);
        }
    }
}

function saveToStorage() {
    localStorage.setItem('payrollRecords', JSON.stringify(payrollRecords));
}


// HELPER FUNCTIONS
function formatPeso(amount) {
    return '₱' + parseFloat(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// PAYROLL CALCULATIONS
function calculatePayroll(hours, rate, taxPercent, otherDed) {
    const gross = hours * rate;
    const taxDeduction = gross * (taxPercent / 100);
    const totalDeductions = taxDeduction + otherDed;
    const netPay = gross - totalDeductions;
    
    return {
        gross: gross,
        taxDeduction: taxDeduction,
        otherDeductions: otherDed,
        totalDeductions: totalDeductions,
        netPay: netPay
    };
}

// UPDATE SUMMARY TOTALS
function updateSummary() {
    const totalEmployees = payrollRecords.length;
    let totalGross = 0;
    let totalDeductions = 0;
    let totalNet = 0;
    
    payrollRecords.forEach(record => {
        totalGross += record.gross;
        totalDeductions += record.totalDeductions;
        totalNet += record.netPay;
    });
    
    sumEmployees.textContent = totalEmployees;
    sumGross.textContent = formatPeso(totalGross);
    sumDed.textContent = formatPeso(totalDeductions);
    sumNet.textContent = formatPeso(totalNet);
}


// RENDER TABLE
function renderTable() {
    tbody.innerHTML = '';
    
    if (payrollRecords.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td colspan="9" class="empty-state">
                No payroll records yet. Add your first employee above! 📋
            </td>
        `;
        tbody.appendChild(tr);
        return;
    }
    
    payrollRecords.forEach((record, index) => {
        const tr = document.createElement('tr');
        
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${record.name}</td>
            <td>${record.hours}</td>
            <td>${formatPeso(record.rate)}</td>
            <td>${formatPeso(record.gross)}</td>
            <td>${formatPeso(record.taxDeduction)} (${record.taxPercent}%)</td>
            <td>${formatPeso(record.otherDeductions)}</td>
            <td style="font-weight: 700; color: #059669">${formatPeso(record.netPay)}</td>
            <td>
                <button class="action-btn edit" onclick="editRecord(${index})">Edit</button>
                <button class="action-btn delete" onclick="deleteRecord(${index})">Delete</button>
            </td>
        `;
        
        tbody.appendChild(tr);
    });
}

// ADD OR UPDATE PAYROLL
function addOrUpdatePayroll(e) {
    e.preventDefault();
    
    const name = empNameInput.value.trim();
    const hours = parseFloat(hoursInput.value);
    const rate = parseFloat(rateInput.value);
    const taxPercent = parseFloat(taxInput.value);
    const otherDed = parseFloat(otherDedInput.value);
    
    if (!name || hours <= 0 || rate <= 0) {
        alert('Please fill in all fields correctly!');
        return;
    }
    
    const payroll = calculatePayroll(hours, rate, taxPercent, otherDed);
    
    const record = {
        name: name,
        hours: hours,
        rate: rate,
        taxPercent: taxPercent,
        gross: payroll.gross,
        taxDeduction: payroll.taxDeduction,
        otherDeductions: payroll.otherDeductions,
        totalDeductions: payroll.totalDeductions,
        netPay: payroll.netPay
    };
    
    if (editingIndex !== null) {
        payrollRecords[editingIndex] = record;
        editingIndex = null;
        submitBtn.textContent = 'Add to Payroll';
    } else {
        payrollRecords.push(record);
    }
    
    saveToStorage();
    renderTable();
    updateSummary();
    form.reset();
    taxInput.value = 10;
    otherDedInput.value = 0;
}

// EDIT RECORD
function editRecord(index) {
    const record = payrollRecords[index];
    
    empNameInput.value = record.name;
    hoursInput.value = record.hours;
    rateInput.value = record.rate;
    taxInput.value = record.taxPercent;
    otherDedInput.value = record.otherDeductions;
    
    editingIndex = index;
    submitBtn.textContent = 'Update Payroll';
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// DELETE RECORD
function deleteRecord(index) {
    const record = payrollRecords[index];
    
    if (confirm(`Delete payroll record for ${record.name}?`)) {
        payrollRecords.splice(index, 1);
        
        if (editingIndex === index) {
            editingIndex = null;
            submitBtn.textContent = 'Add to Payroll';
            form.reset();
            taxInput.value = 10;
            otherDedInput.value = 0;
        }
        
        saveToStorage();
        renderTable();
        updateSummary();
    }
}

// CLEAR ALL
function clearAll() {
    if (payrollRecords.length === 0) {
        alert('No records to clear!');
        return;
    }
    
    if (confirm('Delete ALL payroll records? This cannot be undone!')) {
        payrollRecords = [];
        editingIndex = null;
        submitBtn.textContent = 'Add to Payroll';
        
        saveToStorage();
        renderTable();
        updateSummary();
    }
}

// EXPORT TO CSV
function exportToCSV() {
    if (payrollRecords.length === 0) {
        alert('No records to export!');
        return;
    }
    
    let csv = 'Name,Hours,Rate,Gross,Tax,Other Deductions,Net Pay\n';
    
    payrollRecords.forEach(record => {
        csv += `"${record.name}",${record.hours},${record.rate},${record.gross},${record.taxDeduction},${record.otherDeductions},${record.netPay}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'payroll_export.csv';
    a.click();
    window.URL.revokeObjectURL(url);
}

// RESET FORM
function resetForm() {
    form.reset();
    taxInput.value = 10;
    otherDedInput.value = 0;
    editingIndex = null;
    submitBtn.textContent = 'Add to Payroll';
}

// EVENT LISTENERS
form.addEventListener('submit', addOrUpdatePayroll);
resetBtn.addEventListener('click', resetForm);
clearAllBtn.addEventListener('click', clearAll);
exportBtn.addEventListener('click', exportToCSV);


// INITIALIZE
loadFromStorage();

console.log('✅ Basic Payroll System loaded successfully!');
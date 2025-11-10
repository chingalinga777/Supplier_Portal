// Helpy App - JavaScript Logic

// Data Storage Manager
const Storage = {
    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Error reading from storage:', e);
            return null;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.error('Error writing to storage:', e);
        }
    },
    getArray(key) {
        return this.get(key) || [];
    }
};

// Initialize data structures
let shoppingItems = Storage.getArray('shoppingItems');
let todoItems = Storage.getArray('todoItems');
let expenses = Storage.getArray('expenses');
let profiles = Storage.getArray('profiles');
let mealPlan = Storage.get('mealPlan');

// Utility Functions
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
        return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
        return 'Tomorrow';
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
}

function getTodayDate() {
    return new Date().toISOString().split('T')[0];
}

function getTomorrowDate() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
}

// Navigation
function showPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // Show selected page
    document.getElementById(`${pageName}-page`).classList.add('active');

    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    event.currentTarget.classList.add('active');

    // Refresh page content
    if (pageName === 'dashboard') renderDashboard();
    if (pageName === 'shopping') renderShoppingList();
    if (pageName === 'todo') renderTodoList();
    if (pageName === 'expenses') renderExpensesList();
    if (pageName === 'profile') renderProfileList();
}

// ============================================
// SHOPPING LIST
// ============================================

function renderShoppingList() {
    const container = document.getElementById('shopping-list');

    if (shoppingItems.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-basket"></i>
                <p>No shopping items yet. Add your first item!</p>
            </div>
        `;
        return;
    }

    const sortedItems = [...shoppingItems].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return new Date(a.date) - new Date(b.date);
    });

    let html = '';
    sortedItems.forEach(item => {
        html += `
            <div class="list-item ${item.completed ? 'completed' : ''}">
                <div class="checkbox ${item.completed ? 'checked' : ''}" onclick="toggleShoppingItem('${item.id}')">
                    ${item.completed ? '<i class="fas fa-check"></i>' : ''}
                </div>
                <div class="item-content">
                    <div class="item-text">${item.name}</div>
                    <div class="item-meta">
                        <span class="badge badge-primary">
                            <i class="fas fa-store"></i> ${item.category}
                        </span>
                        ${item.date ? `<span><i class="fas fa-calendar"></i> ${formatDate(item.date)}</span>` : ''}
                    </div>
                    ${item.notes ? `<div class="item-meta mt-1">${item.notes}</div>` : ''}
                </div>
                <button class="btn btn-icon btn-secondary" onclick="editShoppingItem('${item.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-icon btn-danger" onclick="deleteShoppingItem('${item.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    });

    container.innerHTML = html;
}

function openShoppingModal(itemId = null) {
    const modal = document.getElementById('shopping-modal');
    const form = document.getElementById('shopping-form');
    const title = document.getElementById('shopping-modal-title');

    form.reset();
    document.getElementById('shopping-date').value = getTodayDate();

    if (itemId) {
        const item = shoppingItems.find(i => i.id === itemId);
        if (item) {
            title.textContent = 'Edit Shopping Item';
            document.getElementById('shopping-id').value = item.id;
            document.getElementById('shopping-name').value = item.name;
            document.getElementById('shopping-category').value = item.category;
            document.getElementById('shopping-date').value = item.date;
            document.getElementById('shopping-notes').value = item.notes || '';
        }
    } else {
        title.textContent = 'Add Shopping Item';
    }

    modal.classList.add('active');
}

function closeShoppingModal() {
    document.getElementById('shopping-modal').classList.remove('active');
}

function editShoppingItem(id) {
    openShoppingModal(id);
}

function deleteShoppingItem(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        shoppingItems = shoppingItems.filter(item => item.id !== id);
        Storage.set('shoppingItems', shoppingItems);
        renderShoppingList();
        renderDashboard();
    }
}

function toggleShoppingItem(id) {
    const item = shoppingItems.find(i => i.id === id);
    if (item) {
        item.completed = !item.completed;
        Storage.set('shoppingItems', shoppingItems);
        renderShoppingList();
        renderDashboard();
    }
}

document.getElementById('shopping-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const id = document.getElementById('shopping-id').value;
    const itemData = {
        name: document.getElementById('shopping-name').value,
        category: document.getElementById('shopping-category').value,
        date: document.getElementById('shopping-date').value,
        notes: document.getElementById('shopping-notes').value,
        completed: false
    };

    if (id) {
        const index = shoppingItems.findIndex(i => i.id === id);
        shoppingItems[index] = { ...shoppingItems[index], ...itemData };
    } else {
        shoppingItems.push({
            id: generateId(),
            ...itemData
        });
    }

    Storage.set('shoppingItems', shoppingItems);
    closeShoppingModal();
    renderShoppingList();
    renderDashboard();
});

// ============================================
// TODO LIST
// ============================================

function renderTodoList() {
    const container = document.getElementById('todo-list');

    if (todoItems.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-tasks"></i>
                <p>No tasks yet. Add your first task!</p>
            </div>
        `;
        return;
    }

    const sortedItems = [...todoItems].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return new Date(a.date + ' ' + (a.time || '00:00')) - new Date(b.date + ' ' + (b.time || '00:00'));
    });

    let html = '';
    sortedItems.forEach(item => {
        html += `
            <div class="list-item ${item.completed ? 'completed' : ''}">
                <div class="checkbox ${item.completed ? 'checked' : ''}" onclick="toggleTodoItem('${item.id}')">
                    ${item.completed ? '<i class="fas fa-check"></i>' : ''}
                </div>
                <div class="item-content">
                    <div class="item-text">${item.name}</div>
                    <div class="item-meta">
                        <span class="badge badge-primary">
                            <i class="fas fa-tag"></i> ${item.category}
                        </span>
                        ${item.date ? `<span><i class="fas fa-calendar"></i> ${formatDate(item.date)}</span>` : ''}
                        ${item.time ? `<span><i class="fas fa-clock"></i> ${item.time}</span>` : ''}
                        ${item.recurrence !== 'none' ? `<span class="badge badge-warning"><i class="fas fa-redo"></i> ${item.recurrence}</span>` : ''}
                    </div>
                    ${item.notes ? `<div class="item-meta mt-1">${item.notes}</div>` : ''}
                </div>
                <button class="btn btn-icon btn-secondary" onclick="editTodoItem('${item.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-icon btn-danger" onclick="deleteTodoItem('${item.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    });

    container.innerHTML = html;
}

function openTodoModal(itemId = null) {
    const modal = document.getElementById('todo-modal');
    const form = document.getElementById('todo-form');
    const title = document.getElementById('todo-modal-title');

    form.reset();
    document.getElementById('todo-date').value = getTodayDate();
    document.getElementById('todo-recurrence').value = 'none';

    if (itemId) {
        const item = todoItems.find(i => i.id === itemId);
        if (item) {
            title.textContent = 'Edit Task';
            document.getElementById('todo-id').value = item.id;
            document.getElementById('todo-name').value = item.name;
            document.getElementById('todo-category').value = item.category;
            document.getElementById('todo-date').value = item.date;
            document.getElementById('todo-time').value = item.time || '';
            document.getElementById('todo-recurrence').value = item.recurrence || 'none';
            document.getElementById('todo-notes').value = item.notes || '';
        }
    } else {
        title.textContent = 'Add Task';
    }

    modal.classList.add('active');
}

function closeTodoModal() {
    document.getElementById('todo-modal').classList.remove('active');
}

function editTodoItem(id) {
    openTodoModal(id);
}

function deleteTodoItem(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        todoItems = todoItems.filter(item => item.id !== id);
        Storage.set('todoItems', todoItems);
        renderTodoList();
        renderDashboard();
    }
}

function toggleTodoItem(id) {
    const item = todoItems.find(i => i.id === id);
    if (item) {
        item.completed = !item.completed;
        Storage.set('todoItems', todoItems);
        renderTodoList();
        renderDashboard();
    }
}

document.getElementById('todo-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const id = document.getElementById('todo-id').value;
    const itemData = {
        name: document.getElementById('todo-name').value,
        category: document.getElementById('todo-category').value,
        date: document.getElementById('todo-date').value,
        time: document.getElementById('todo-time').value,
        recurrence: document.getElementById('todo-recurrence').value,
        notes: document.getElementById('todo-notes').value,
        completed: false
    };

    if (id) {
        const index = todoItems.findIndex(i => i.id === id);
        todoItems[index] = { ...todoItems[index], ...itemData };
    } else {
        todoItems.push({
            id: generateId(),
            ...itemData
        });
    }

    Storage.set('todoItems', todoItems);
    closeTodoModal();
    renderTodoList();
    renderDashboard();
});

// ============================================
// MEAL PLANNING
// ============================================

const mealTemplates = {
    'Beef-Chinese': ['Beef Stir Fry with Vegetables', 'Braised Beef Brisket', 'Beef Noodle Soup'],
    'Beef-Western': ['Beef Steak with Potatoes', 'Beef Burger', 'Beef Stroganoff'],
    'Beef-Thai': ['Thai Beef Salad', 'Massaman Beef Curry', 'Beef Pad Thai'],
    'Beef-Indian': ['Beef Curry', 'Beef Biryani', 'Beef Vindaloo'],
    'Pork-Chinese': ['Sweet and Sour Pork', 'Char Siu Pork', 'Pork Dumpling Soup'],
    'Pork-Western': ['Pork Chops with Apples', 'BBQ Ribs', 'Pork Schnitzel'],
    'Pork-Thai': ['Thai Basil Pork', 'Pork Larb', 'Pork Satay'],
    'Pork-Indian': ['Pork Vindaloo', 'Goan Pork Curry', 'Pork Tikka'],
    'Chicken-Chinese': ['Kung Pao Chicken', 'Chicken Congee', 'Steamed Chicken Rice'],
    'Chicken-Western': ['Roast Chicken', 'Chicken Parmesan', 'Grilled Chicken Salad'],
    'Chicken-Thai': ['Thai Green Curry Chicken', 'Chicken Pad Thai', 'Tom Yum Chicken'],
    'Chicken-Indian': ['Chicken Tikka Masala', 'Butter Chicken', 'Chicken Biryani'],
    'Seafood-Chinese': ['Steamed Fish', 'Shrimp Fried Rice', 'Seafood Hotpot'],
    'Seafood-Western': ['Grilled Salmon', 'Fish and Chips', 'Seafood Pasta'],
    'Seafood-Thai': ['Tom Yum Goong', 'Seafood Green Curry', 'Thai Fish Cakes'],
    'Seafood-Indian': ['Fish Curry', 'Prawn Masala', 'Goan Fish Curry']
};

function generateMealPlan() {
    const meats = Array.from(document.querySelectorAll('input[name="meat"]:checked')).map(el => el.value);
    const vegetables = Array.from(document.querySelectorAll('input[name="veg"]:checked')).map(el => el.value);
    const carbs = Array.from(document.querySelectorAll('input[name="carb"]:checked')).map(el => el.value);
    const cuisines = Array.from(document.querySelectorAll('input[name="cuisine"]:checked')).map(el => el.value);

    if (meats.length === 0 || cuisines.length === 0) {
        alert('Please select at least one type of meat and one cuisine.');
        return;
    }

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const plan = {};

    days.forEach(day => {
        const meat = meats[Math.floor(Math.random() * meats.length)];
        const cuisine = cuisines[Math.floor(Math.random() * cuisines.length)];
        const veg = vegetables.length > 0 ? vegetables[Math.floor(Math.random() * vegetables.length)] : 'Mixed Vegetables';
        const carb = carbs.length > 0 ? carbs[Math.floor(Math.random() * carbs.length)] : 'Rice';

        const templateKey = `${meat}-${cuisine}`;
        const meals = mealTemplates[templateKey] || [`${cuisine} Style ${meat}`];
        const meal = meals[Math.floor(Math.random() * meals.length)];

        plan[day] = {
            main: meal,
            side: `with ${veg} and ${carb}`
        };
    });

    mealPlan = plan;
    Storage.set('mealPlan', mealPlan);
    renderMealPlan();
    renderDashboard();
}

function renderMealPlan() {
    const container = document.getElementById('meal-plan-display');

    if (!mealPlan) {
        container.innerHTML = '';
        return;
    }

    let html = '<div class="card mt-2"><div class="card-header"><div class="card-title">Weekly Meal Plan</div></div><div class="week-calendar">';

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    days.forEach(day => {
        const meal = mealPlan[day];
        html += `
            <div class="calendar-day">
                <div class="day-header">${day}</div>
                <div class="day-meals">
                    <strong>Lunch/Dinner:</strong> ${meal.main} ${meal.side}
                </div>
            </div>
        `;
    });

    html += '</div></div>';
    container.innerHTML = html;
}

// ============================================
// EXPENSES
// ============================================

function renderExpensesList() {
    const container = document.getElementById('expenses-list');

    if (expenses.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-wallet"></i>
                <p>No expenses recorded yet. Add your first expense!</p>
            </div>
        `;
        return;
    }

    const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

    // Calculate monthly total
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyTotal = expenses
        .filter(exp => {
            const expDate = new Date(exp.date);
            return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
        })
        .reduce((sum, exp) => sum + parseFloat(exp.amount), 0);

    let html = `
        <div class="card mb-2">
            <div class="stat-value" style="color: var(--primary-color);">HKD $${monthlyTotal.toFixed(2)}</div>
            <div class="stat-label" style="color: var(--text-secondary);">This Month's Total</div>
        </div>
    `;

    sortedExpenses.forEach(expense => {
        html += `
            <div class="list-item">
                <div class="item-content">
                    <div class="item-text">${expense.description}</div>
                    <div class="item-meta">
                        <span class="badge badge-success">
                            <i class="fas fa-dollar-sign"></i> HKD $${parseFloat(expense.amount).toFixed(2)}
                        </span>
                        <span><i class="fas fa-calendar"></i> ${formatDate(expense.date)}</span>
                    </div>
                </div>
                <button class="btn btn-icon btn-danger" onclick="deleteExpense('${expense.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    });

    container.innerHTML = html;
}

function openExpenseModal() {
    const modal = document.getElementById('expense-modal');
    document.getElementById('expense-form').reset();
    document.getElementById('expense-date').value = getTodayDate();
    modal.classList.add('active');
}

function closeExpenseModal() {
    document.getElementById('expense-modal').classList.remove('active');
}

function deleteExpense(id) {
    if (confirm('Are you sure you want to delete this expense?')) {
        expenses = expenses.filter(exp => exp.id !== id);
        Storage.set('expenses', expenses);
        renderExpensesList();
        renderDashboard();
    }
}

function showOCRPlaceholder() {
    alert('OCR Feature Coming Soon!\n\nThis feature will allow you to scan receipts and automatically extract expense information.');
}

document.getElementById('expense-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const expenseData = {
        id: generateId(),
        description: document.getElementById('expense-description').value,
        amount: document.getElementById('expense-amount').value,
        date: document.getElementById('expense-date').value
    };

    expenses.push(expenseData);
    Storage.set('expenses', expenses);
    closeExpenseModal();
    renderExpensesList();
    renderDashboard();
});

// ============================================
// PROFILES
// ============================================

function renderProfileList() {
    const container = document.getElementById('profile-list');

    if (profiles.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <p>No profiles yet. Add family members and pets!</p>
            </div>
        `;
        return;
    }

    let html = '';
    profiles.forEach(profile => {
        const initials = (profile.firstname[0] + (profile.lastname[0] || '')).toUpperCase();
        html += `
            <div class="profile-card">
                <div class="profile-header">
                    <div class="profile-avatar">${initials}</div>
                    <div class="profile-info">
                        <div class="profile-name">${profile.firstname} ${profile.lastname}</div>
                        <div class="profile-type">${profile.type}</div>
                    </div>
                    <div class="profile-actions">
                        <button class="btn btn-icon btn-secondary" onclick="editProfile('${profile.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-icon btn-danger" onclick="deleteProfile('${profile.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="profile-details">
                    ${profile.wakeup ? `<div class="profile-detail-row"><strong>Wake-up:</strong> <span>${profile.wakeup}</span></div>` : ''}
                    ${profile.sleep ? `<div class="profile-detail-row"><strong>Sleep:</strong> <span>${profile.sleep}</span></div>` : ''}
                    ${profile.info ? `<div class="profile-detail-row"><strong>Notes:</strong> <span>${profile.info}</span></div>` : ''}
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function openProfileModal(profileId = null) {
    const modal = document.getElementById('profile-modal');
    const form = document.getElementById('profile-form');
    const title = document.getElementById('profile-modal-title');

    form.reset();

    if (profileId) {
        const profile = profiles.find(p => p.id === profileId);
        if (profile) {
            title.textContent = 'Edit Profile';
            document.getElementById('profile-id').value = profile.id;
            document.getElementById('profile-firstname').value = profile.firstname;
            document.getElementById('profile-lastname').value = profile.lastname;
            document.getElementById('profile-type').value = profile.type;
            document.getElementById('profile-wakeup').value = profile.wakeup || '';
            document.getElementById('profile-sleep').value = profile.sleep || '';
            document.getElementById('profile-info').value = profile.info || '';
        }
    } else {
        title.textContent = 'Add Profile';
    }

    modal.classList.add('active');
}

function closeProfileModal() {
    document.getElementById('profile-modal').classList.remove('active');
}

function editProfile(id) {
    openProfileModal(id);
}

function deleteProfile(id) {
    if (confirm('Are you sure you want to delete this profile?')) {
        profiles = profiles.filter(p => p.id !== id);
        Storage.set('profiles', profiles);
        renderProfileList();
    }
}

document.getElementById('profile-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const id = document.getElementById('profile-id').value;
    const profileData = {
        firstname: document.getElementById('profile-firstname').value,
        lastname: document.getElementById('profile-lastname').value,
        type: document.getElementById('profile-type').value,
        wakeup: document.getElementById('profile-wakeup').value,
        sleep: document.getElementById('profile-sleep').value,
        info: document.getElementById('profile-info').value
    };

    if (id) {
        const index = profiles.findIndex(p => p.id === id);
        profiles[index] = { ...profiles[index], ...profileData };
    } else {
        profiles.push({
            id: generateId(),
            ...profileData
        });
    }

    Storage.set('profiles', profiles);
    closeProfileModal();
    renderProfileList();
});

// ============================================
// DASHBOARD
// ============================================

function renderDashboard() {
    // Update total expenses
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyTotal = expenses
        .filter(exp => {
            const expDate = new Date(exp.date);
            return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
        })
        .reduce((sum, exp) => sum + parseFloat(exp.amount), 0);

    document.getElementById('total-expenses').textContent = `HKD $${monthlyTotal.toFixed(2)}`;

    // Shopping list summary
    const today = getTodayDate();
    const tomorrow = getTomorrowDate();
    const todayShopping = shoppingItems.filter(item => !item.completed && item.date === today);
    const tomorrowShopping = shoppingItems.filter(item => !item.completed && item.date === tomorrow);

    let shoppingHtml = '';
    if (todayShopping.length > 0) {
        shoppingHtml += `<div class="item-meta mb-1"><strong>Today:</strong> ${todayShopping.length} items</div>`;
    }
    if (tomorrowShopping.length > 0) {
        shoppingHtml += `<div class="item-meta"><strong>Tomorrow:</strong> ${tomorrowShopping.length} items</div>`;
    }
    if (!shoppingHtml) {
        shoppingHtml = '<div class="text-muted">No upcoming shopping items</div>';
    }
    document.getElementById('dashboard-shopping').innerHTML = shoppingHtml;

    // Todo list summary
    const todayTodos = todoItems.filter(item => !item.completed && item.date === today);
    const tomorrowTodos = todoItems.filter(item => !item.completed && item.date === tomorrow);

    let todoHtml = '';
    if (todayTodos.length > 0) {
        todoHtml += `<div class="item-meta mb-1"><strong>Today:</strong> ${todayTodos.length} tasks</div>`;
    }
    if (tomorrowTodos.length > 0) {
        todoHtml += `<div class="item-meta"><strong>Tomorrow:</strong> ${tomorrowTodos.length} tasks</div>`;
    }
    if (!todoHtml) {
        todoHtml = '<div class="text-muted">No upcoming tasks</div>';
    }
    document.getElementById('dashboard-todos').innerHTML = todoHtml;

    // Meal plan summary
    let mealHtml = '';
    if (mealPlan) {
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        const todayName = days[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
        const tomorrowName = days[new Date().getDay() === 6 ? 0 : new Date().getDay()];

        if (mealPlan[todayName]) {
            mealHtml += `<div class="item-meta mb-1"><strong>Today:</strong> ${mealPlan[todayName].main}</div>`;
        }
        if (mealPlan[tomorrowName]) {
            mealHtml += `<div class="item-meta"><strong>Tomorrow:</strong> ${mealPlan[tomorrowName].main}</div>`;
        }
    }
    if (!mealHtml) {
        mealHtml = '<div class="text-muted">No meal plan generated yet</div>';
    }
    document.getElementById('dashboard-meals').innerHTML = mealHtml;
}

// ============================================
// INITIALIZE
// ============================================

// Set default date inputs to today
document.addEventListener('DOMContentLoaded', function() {
    renderDashboard();

    // Handle checkbox selection styling
    document.querySelectorAll('.checkbox-item').forEach(item => {
        const checkbox = item.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', function() {
            if (this.checked) {
                item.classList.add('selected');
            } else {
                item.classList.remove('selected');
            }
        });
    });
});

// Prevent modal close when clicking inside modal content
document.querySelectorAll('.modal-content').forEach(content => {
    content.addEventListener('click', function(e) {
        e.stopPropagation();
    });
});

// Close modal when clicking outside
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', function(e) {
        if (e.target === this) {
            this.classList.remove('active');
        }
    });
});

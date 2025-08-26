function toLocalDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

class TodoApp {
    constructor() {
        this.todos = [];
        this.currentDate = new Date();
        this.editingTodoId = null;
        
        this.init();
    }

    init() {
        this.loadTodos();
        this.setupEventListeners();
        this.renderTodoList();
        this.renderCalendar();
        this.setDefaultDate();
    }

    setupEventListeners() {
        // 할일 추가
        document.getElementById('addBtn').addEventListener('click', () => this.addTodo());
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // 뷰 전환
        document.getElementById('listViewBtn').addEventListener('click', () => this.switchView('list'));
        document.getElementById('calendarViewBtn').addEventListener('click', () => this.switchView('calendar'));

        // 달력 네비게이션
        document.getElementById('prevMonth').addEventListener('click', () => this.changeMonth(-1));
        document.getElementById('nextMonth').addEventListener('click', () => this.changeMonth(1));

        // 모달 이벤트
        document.getElementById('saveEditBtn').addEventListener('click', () => this.saveEdit());
        document.getElementById('cancelEditBtn').addEventListener('click', () => this.closeEditModal());
        
        // 모달 외부 클릭시 닫기
        document.getElementById('editModal').addEventListener('click', (e) => {
            if (e.target.id === 'editModal') this.closeEditModal();
        });
    }

    setDefaultDate() {
        const todayLocal = toLocalDateString(new Date());
        document.getElementById('todoDate').value = todayLocal;
    }

    addTodo() {
        const input = document.getElementById('todoInput');
        const dateInput = document.getElementById('todoDate');
        
        const text = input.value.trim();
        const date = dateInput.value;
        
        if (!text || !date) {
            alert('할 일과 날짜를 모두 입력해주세요.');
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            date: date,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveTodos();
        this.renderTodoList();
        this.renderCalendar();
        
        input.value = '';
        input.focus();
    }

    deleteTodo(id) {
        if (confirm('정말로 이 할 일을 삭제하시겠습니까?')) {
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveTodos();
            this.renderTodoList();
            this.renderCalendar();
        }
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.renderTodoList();
            this.renderCalendar();
        }
    }

    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            this.editingTodoId = id;
            document.getElementById('editInput').value = todo.text;
            document.getElementById('editDate').value = todo.date;
            document.getElementById('editModal').style.display = 'block';
        }
    }

    saveEdit() {
        const text = document.getElementById('editInput').value.trim();
        const date = document.getElementById('editDate').value;
        
        if (!text || !date) {
            alert('할 일과 날짜를 모두 입력해주세요.');
            return;
        }

        const todo = this.todos.find(t => t.id === this.editingTodoId);
        if (todo) {
            todo.text = text;
            todo.date = date;
            this.saveTodos();
            this.renderTodoList();
            this.renderCalendar();
        }

        this.closeEditModal();
    }

    closeEditModal() {
        document.getElementById('editModal').style.display = 'none';
        this.editingTodoId = null;
    }

    switchView(view) {
        const listView = document.getElementById('listView');
        const calendarView = document.getElementById('calendarView');
        const listBtn = document.getElementById('listViewBtn');
        const calendarBtn = document.getElementById('calendarViewBtn');

        if (view === 'list') {
            listView.classList.add('active');
            calendarView.classList.remove('active');
            listBtn.classList.add('active');
            calendarBtn.classList.remove('active');
        } else {
            calendarView.classList.add('active');
            listView.classList.remove('active');
            calendarBtn.classList.add('active');
            listBtn.classList.remove('active');
        }
    }

    changeMonth(delta) {
        this.currentDate.setMonth(this.currentDate.getMonth() + delta);
        this.renderCalendar();
    }

    renderTodoList() {
        const todoList = document.getElementById('todoList');
        const sortedTodos = [...this.todos].sort((a, b) => a.date.localeCompare(b.date));
        
        todoList.innerHTML = '';
        
        if (sortedTodos.length === 0) {
            todoList.innerHTML = '<p style="text-align: center; color: #666; font-style: italic;">등록된 할 일이 없습니다.</p>';
            return;
        }

        sortedTodos.forEach(todo => {
            const todoItem = document.createElement('div');
            todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            const [yearStr, monthStr, dayStr] = todo.date.split('-');
            const formattedDate = `${Number(monthStr)}월 ${Number(dayStr)}일`;
            
            todoItem.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                <span class="todo-text">${todo.text}</span>
                <span class="todo-date">${formattedDate}</span>
                <div class="todo-actions">
                    <button class="edit-btn" onclick="todoApp.editTodo(${todo.id})">수정</button>
                    <button class="delete-btn" onclick="todoApp.deleteTodo(${todo.id})">삭제</button>
                </div>
            `;
            
            const checkbox = todoItem.querySelector('.todo-checkbox');
            checkbox.addEventListener('change', () => this.toggleTodo(todo.id));
            
            todoList.appendChild(todoItem);
        });
    }

    renderCalendar() {
        const calendarDays = document.getElementById('calendarDays');
        const currentMonth = document.getElementById('currentMonth');
        
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        currentMonth.textContent = `${year}년 ${month + 1}월`;
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());
        
        calendarDays.innerHTML = '';
        
        for (let i = 0; i < 42; i++) {
            const currentDate = new Date(startDate);
            currentDate.setDate(startDate.getDate() + i);
            
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            
            if (currentDate.getMonth() !== month) {
                dayElement.classList.add('other-month');
            }
            
            const today = new Date();
            if (currentDate.toDateString() === today.toDateString()) {
                dayElement.classList.add('today');
            }
            
            const dayNumber = document.createElement('div');
            dayNumber.className = 'calendar-day-number';
            dayNumber.textContent = currentDate.getDate();
            
            const todosContainer = document.createElement('div');
            todosContainer.className = 'calendar-todos';
            
            // 해당 날짜의 할일들 표시 (로컬 기준 날짜)
            const dateString = toLocalDateString(currentDate);
            const dayTodos = this.todos.filter(todo => todo.date === dateString);
            
            dayTodos.forEach(todo => {
                const todoElement = document.createElement('div');
                todoElement.className = 'calendar-todo-item';
                todoElement.textContent = todo.text;
                todoElement.title = todo.text;
                todosContainer.appendChild(todoElement);
            });
            
            dayElement.appendChild(dayNumber);
            dayElement.appendChild(todosContainer);
            calendarDays.appendChild(dayElement);
        }
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    loadTodos() {
        const saved = localStorage.getItem('todos');
        if (saved) {
            this.todos = JSON.parse(saved);
        }
    }
}

// 앱 초기화
let todoApp;
document.addEventListener('DOMContentLoaded', () => {
    todoApp = new TodoApp();
});



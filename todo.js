
        const taskInput = document.getElementById('taskInput');
        const prioritySelect = document.getElementById('prioritySelect');
        const addTaskBtn = document.getElementById('addTaskBtn');
        const todoList = document.getElementById('todoList');
        const filterTasks = document.getElementById('filterTasks');
        const emptyMessage = document.getElementById('emptyMessage');
        const totalCount = document.getElementById('totalCount');
        const pendingCount = document.getElementById('pendingCount');

        document.addEventListener('DOMContentLoaded', loadTasks);
        addTaskBtn.addEventListener('click', addTask);
        taskInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                addTask();
            }
        });
        todoList.addEventListener('click', handleTaskActions);
        filterTasks.addEventListener('change', filterAndRenderTasks);


        function addTask() {
            const taskText = taskInput.value.trim();
            const priority = prioritySelect.value;

            if (taskText !== "") {
                const newTask = {
                    text: taskText,
                    priority: priority,
                    completed: false
                };
                
    
                const tasks = getTasksFromStorage();
                tasks.push(newTask);
                saveTasksToStorage(tasks);
                
                
                taskInput.value = ""; 
                filterAndRenderTasks();
            }
        }

    
        function handleTaskActions(e) {
            const target = e.target;
            const listItem = target.closest('.task-item');
            
            if (!listItem) return;

            const index = Array.from(todoList.children).indexOf(listItem);
            let tasks = getTasksFromStorage();
            
            if (target.classList.contains('delete-btn')) {
                // Handle Delete
                tasks.splice(index, 1);
                saveTasksToStorage(tasks);
                filterAndRenderTasks(); 
            } else if (target.closest('.task-content')) {
                const taskText = listItem.querySelector('.task-text').textContent;
                const taskToToggle = tasks.find(t => t.text === taskText && t.priority === listItem.dataset.priority && t.completed === listItem.classList.contains('completed'));
                
                if(taskToToggle) {
                    taskToToggle.completed = !taskToToggle.completed;
                    saveTasksToStorage(tasks);
                    filterAndRenderTasks(); 
                }
            }
        }

        function filterAndRenderTasks() {
            const filterValue = filterTasks.value;
            const allTasks = getTasksFromStorage();
            
            let filteredTasks = allTasks.filter(task => {
                if (filterValue === 'all') return true;
                if (filterValue === 'pending') return !task.completed;
                if (filterValue === 'completed') return task.completed;
                if (['high', 'medium', 'low'].includes(filterValue)) return task.priority === filterValue;
                return true;
            });
            
    
            todoList.innerHTML = '';
            filteredTasks.forEach(task => createTaskElement(task));
            
            updateTaskCounters(allTasks);
            checkEmptyState(filteredTasks.length);
        }
        
        function updateTaskCounters(allTasks) {
            totalCount.textContent = allTasks.length;
            const pendingCountValue = allTasks.filter(task => !task.completed).length;
            pendingCount.textContent = pendingCountValue;
        }

        function createTaskElement(task) {
            const listItem = document.createElement('li');
            listItem.classList.add('task-item');
            if (task.completed) {
                listItem.classList.add('completed');
            }
            listItem.setAttribute('data-priority', task.priority);

            const taskContent = document.createElement('div');
            taskContent.classList.add('task-content');

            const taskTextSpan = document.createElement('span');
            taskTextSpan.classList.add('task-text');
            taskTextSpan.textContent = task.text;
            taskTextSpan.setAttribute('title', 'Click to toggle completion');

            const priorityLabel = document.createElement('span');
            priorityLabel.classList.add('priority-label', task.priority);
            priorityLabel.textContent = task.priority;

            taskContent.appendChild(taskTextSpan);
            taskContent.appendChild(priorityLabel);
            
            const actionsDiv = document.createElement('div');
            actionsDiv.classList.add('actions');

            const deleteButton = document.createElement('button');
            deleteButton.classList.add('delete-btn');
            deleteButton.innerHTML = '&#10005;'; // X mark
            deleteButton.setAttribute('title', 'Delete task');
            
            actionsDiv.appendChild(deleteButton);

            listItem.appendChild(taskContent);
            listItem.appendChild(actionsDiv);
            todoList.appendChild(listItem);
        }

        function checkEmptyState(filteredCount) {
            if (filteredCount === 0) {
                emptyMessage.style.display = 'block';
            } else {
                emptyMessage.style.display = 'none';
            }
        }
        
        function getTasksFromStorage() {
            const storedTasks = localStorage.getItem('proTodoTasks');
            return storedTasks ? JSON.parse(storedTasks) : [];
        }

        function saveTasksToStorage(tasks) {
            localStorage.setItem('proTodoTasks', JSON.stringify(tasks));
        }

        function loadTasks() {
            filterAndRenderTasks();
        }
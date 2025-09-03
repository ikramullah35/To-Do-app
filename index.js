 (function(){
      const STORAGE_KEY = 'nice_todo_v1';
      const listEl = document.getElementById('todo-list');
      const input = document.getElementById('task-input');
      const addBtn = document.getElementById('add-btn');
      const itemsLeftEl = document.getElementById('items-left');
      const filterButtons = document.querySelectorAll('.filter-btn');
      const clearCompletedBtn = document.getElementById('clear-completed');

      let todos = []; // {id, text, done, createdAt}
      let filter = 'all';

      // helpers
      const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
      const load = () => {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if(raw) todos = JSON.parse(raw);
          else todos = [];
        } catch(e){
          todos = [];
        }
      };
      const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);

      function render(){
        listEl.innerHTML = '';
        const filtered = todos.filter(t => {
          if(filter === 'active') return !t.done;
          if(filter === 'completed') return t.done;
          return true;
        });

        if(filtered.length === 0){
          const li = document.createElement('li');
          li.className = 'todo-item';
          li.style.justifyContent = 'center';
          li.style.color = 'var(--muted)';
          li.style.textAlign = 'center';
          li.style.fontSize = '14px';
          li.style.padding = '18px';
          li.textContent = 'No tasks — add one above 🎯';
          listEl.appendChild(li);
        } else {
          for(const t of filtered){
            const li = document.createElement('li');
            li.className = 'todo-item';
            li.dataset.id = t.id;

            const left = document.createElement('div');
            left.className = 'left';

            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.checked = !!t.done;
            cb.setAttribute('aria-label', t.text ? 'Mark ' + t.text + ' completed' : 'toggle completed');

            const textWrap = document.createElement('div');
            textWrap.className = 'todo-text' + (t.done ? ' completed' : '');
            textWrap.tabIndex = 0;
            textWrap.textContent = t.text;

            left.appendChild(cb);
            left.appendChild(textWrap);

            const actions = document.createElement('div');
            actions.className = 'actions';

            const editBtn = document.createElement('button');
            editBtn.className = 'btn-icon';
            editBtn.title = 'Edit';
            editBtn.innerHTML = '✎';

            const delBtn = document.createElement('button');
            delBtn.className = 'btn-icon';
            delBtn.title = 'Delete';
            delBtn.innerHTML = '🗑';

            actions.appendChild(editBtn);
            actions.appendChild(delBtn);

            li.appendChild(left);
            li.appendChild(actions);

            listEl.appendChild(li);
          }
        }

        const leftCount = todos.filter(t => !t.done).length;
        itemsLeftEl.textContent = leftCount + (leftCount === 1 ? ' item' : ' items');
      }

      // events
      addBtn.addEventListener('click', () => {
        const val = input.value.trim();
        if(!val) return;
        todos.unshift({ id: uid(), text: val, done: false, createdAt: Date.now()});
        input.value = '';
        save();
        render();
        input.focus();
      });

      input.addEventListener('keydown', (e) => {
        if(e.key === 'Enter') addBtn.click();
      });

      listEl.addEventListener('click', (e) => {
        const li = e.target.closest('.todo-item');
        if(!li) return;
        const id = li.dataset.id;
        const todo = todos.find(t => t.id === id);
        if(!todo) return;

        // checkbox toggle
        if(e.target.type === 'checkbox'){
          todo.done = e.target.checked;
          save();
          render();
          return;
        }

        // delete
        if(e.target.closest('button') && e.target.closest('button').title === 'Delete'){
          todos = todos.filter(t => t.id !== id);
          save();
          render();
          return;
        }

        // edit via edit button
        if(e.target.closest('button') && e.target.closest('button').title === 'Edit'){
          triggerEdit(li, todo);
          return;
        }
      });

      // double click to edit
      listEl.addEventListener('dblclick', (e) => {
        const li = e.target.closest('.todo-item');
        if(!li) return;
        const id = li.dataset.id;
        const todo = todos.find(t => t.id === id);
        if(!todo) return;
        triggerEdit(li, todo);
      });

      function triggerEdit(li, todo){
        const textDiv = li.querySelector('.todo-text');
        const old = todo.text;
        const inputEdit = document.createElement('input');
        inputEdit.type = 'text';
        inputEdit.value = old;
        inputEdit.style.width = '100%';
        inputEdit.style.padding = '8px 10px';
        inputEdit.style.borderRadius = '8px';
        inputEdit.style.border = '1px solid rgba(255,255,255,0.04)';
        inputEdit.style.background = 'transparent';
        inputEdit.style.color = 'inherit';
        textDiv.replaceWith(inputEdit);
        inputEdit.focus();
        inputEdit.select();

        function saveEdit(){
          const v = inputEdit.value.trim();
          if(v){
            todo.text = v;
          } else {
            // if empty, remove the todo
            todos = todos.filter(t => t.id !== todo.id);
          }
          save();
          render();
        }

        function cancelEdit(){
          render();
        }

        inputEdit.addEventListener('keydown', (ev) => {
          if(ev.key === 'Enter'){ saveEdit(); }
          else if(ev.key === 'Escape'){ cancelEdit(); }
        });

        // lose focus -> save
        inputEdit.addEventListener('blur', () => {
          saveEdit();
        });
      }

      // filter buttons
      filterButtons.forEach(btn => btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filter = btn.dataset.filter;
        render();
      }));

      clearCompletedBtn.addEventListener('click', () => {
        todos = todos.filter(t => !t.done);
        save();
        render();
      });

      // initial load
      load();
      render();

      // accessibility: focus input on load
      setTimeout(() => input.focus(), 300);

      // optional: sync across tabs using storage event
      window.addEventListener('storage', (e) => {
        if(e.key === STORAGE_KEY){
          load();
          render();
        }
      });

    })();
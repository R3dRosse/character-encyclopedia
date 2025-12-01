class CharacterEncyclopedia {
    constructor() {
        this.apiBaseUrl = 'http://localhost:8000';
        this.currentTab = null;
        this.tabs = [];
        this.characters = [];
        this.imageRotations = new Map();
        this.currentTabBeingEdited = null;
        this.currentEditingCharacter = null;
        this.currentCharacterInModal = null;
        this.currentImageIndex = 0;

        this.initializeApp();
    }

    async initializeApp() {
    setTimeout(async () => {
        const title = document.getElementById('main-title');
        title.classList.remove('loading');
        
        await this.loadTabs();
        this.setupEventListeners();
        
        if (this.tabs.length === 0) {
            await this.createDefaultTab();
        } else {
            this.switchTab(this.tabs[0].id);
        }
        
        // Asegurar que el color se aplique después de cargar
        // CAMBIA esta línea para pasar el ID en lugar del objeto
        if (this.currentTab) {
            this.updateBackgroundColor(this.currentTab);
        } else {
            // Si no hay tab seleccionada, usar color rosa
            this.updateBackgroundColor(null);
        }
    }, 5000);
}

    setupEventListeners() {
        // Event delegation for all buttons
        document.addEventListener('click', (e) => {
            if (e.target.id === 'add-tab-btn') this.showTabModal(false);
            if (e.target.id === 'edit-tab-btn') this.editCurrentTab();
            if (e.target.id === 'save-tab') {
                e.preventDefault();
                this.currentTabBeingEdited ? this.updateTab() : this.createTab();
            }
            if (e.target.id === 'delete-tab') this.deleteCurrentTab();
            if (e.target.id === 'cancel-tab') this.hideTabModal();
            if (e.target.id === 'add-character-btn') this.showAddCharacterModal();
            if (e.target.id === 'cancel-character') this.hideAddCharacterModal();
        });

        // Form submissions
        document.getElementById('character-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.createCharacter();
        });

        // Modal close events
        this.setupModalCloseEvents();
    }

    setupModalCloseEvents() {
        const modals = [
            { id: 'character-modal', method: 'hideCharacterModal' },
            { id: 'tab-modal', method: 'hideTabModal' },
            { id: 'add-character-modal', method: 'hideAddCharacterModal' },
            { id: 'edit-character-modal', method: 'hideEditCharacterModal' }
        ];

        modals.forEach(modal => {
            document.getElementById(modal.id).addEventListener('click', (e) => {
                if (e.target.id === modal.id) {
                    this[modal.method]();
                }
            });
        });
    }

    async createDefaultTab() {
    try {
        const response = await fetch(`${this.apiBaseUrl}/api/tabs/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                name: "My Characters", 
                color: "#4CAF50" 
            }),
        });

        if (response.ok) {
            const newTab = await response.json();
            this.tabs.push(newTab);
            this.renderTabs();
            this.switchTab(newTab.id);
            // ACTUALIZAR EL FONDO - esto ya se hace en switchTab
        }
    } catch (error) {
        console.error('Error creating default tab:', error);
    }
}

    async loadTabs() {
    try {
        const response = await fetch(`${this.apiBaseUrl}/api/tabs/`);
        this.tabs = await response.json();
        this.sortTabsByPosition();
        this.renderTabs();
        
        // ACTUALIZAR EL FONDO SI HAY UNA TAB SELECCIONADA
        if (this.currentTab) {
            this.updateBackgroundColor(this.currentTab);
        } else {
            // Si no hay tab seleccionada, usar color rosa
            this.updateBackgroundColor(null);
        }
    } catch (error) {
        console.error('Error loading tabs:', error);
    }
}

    renderTabs() {
        const tabsList = document.getElementById('tabs-list');
        const currentTabTitle = document.getElementById('current-tab-title');
        const editTabBtn = document.getElementById('edit-tab-btn');
        
        tabsList.innerHTML = '';

        this.tabs.forEach(tab => {
            const tabElement = document.createElement('div');
            tabElement.className = `tab ${this.currentTab === tab.id ? 'active' : ''}`;
            tabElement.style.setProperty('--tab-color', tab.color);
            tabElement.textContent = tab.name;
            tabElement.addEventListener('click', () => this.switchTab(tab.id));
            tabsList.appendChild(tabElement);
        });

        editTabBtn.disabled = !this.currentTab;

        if (this.currentTab) {
            const currentTab = this.tabs.find(t => t.id === this.currentTab);
            if (currentTab) {
                currentTabTitle.textContent = `Characters in ${currentTab.name}`;
            }
        }
    }

    editCurrentTab() {
        if (!this.currentTab) {
            alert('Please select a tab first!');
            return;
        }

        const currentTab = this.tabs.find(t => t.id === this.currentTab);
        if (currentTab) {
            this.showTabModal(true, currentTab);
        }
    }

    async switchTab(tabId) {
    this.currentTab = tabId;
    this.renderTabs();
    await this.loadCharacters(tabId);
    
    // ACTUALIZAR EL FONDO CON EL COLOR DE LA TAB SELECCIONADA
    this.updateBackgroundColor(tabId);
}

updateBackgroundColor(tabId) {
    const currentTab = this.tabs.find(t => t.id === tabId);
    
    // AÑADE ESTO PARA DEBUGGEAR
    console.log('🔍 Debug updateBackgroundColor:', { 
        tabId, 
        currentTab, 
        hasColor: currentTab && currentTab.color,
        color: currentTab?.color 
    });
    
    if (currentTab && currentTab.color) {
        // Convertir el color hexadecimal a RGB para manipularlo
        const hex = currentTab.color.replace('#', '');
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        
        // Crear 3 tonos más oscuros para el fondo
        const darker1 = `rgb(${Math.max(0, r - 40)}, ${Math.max(0, g - 40)}, ${Math.max(0, b - 40)})`;
        const darker2 = `rgb(${Math.max(0, r - 80)}, ${Math.max(0, g - 80)}, ${Math.max(0, b - 80)})`;
        const darker3 = `rgb(${Math.max(0, r - 120)}, ${Math.max(0, g - 120)}, ${Math.max(0, b - 120)})`;
        
        // QUITA el color rosa fijo y usa el gradiente de la tab
        document.body.style.background = `linear-gradient(135deg, ${darker1} 0%, ${darker2} 50%, ${darker3} 100%)`;

        // Actualizar el color del título - SIEMPRE BLANCO
        const title = document.getElementById('main-title');
        if (title) {
            title.style.background = 'none'; // Sin fondo
            title.style.color = 'white'; // Siempre blanco
            title.style.textShadow = '2px 2px 8px rgba(0,0,0,0.3)'; // Sombra para contraste
        }
        
        document.documentElement.style.setProperty('--tab-accent-color', currentTab.color);
        
    } else {
        // Color por defecto (ROSA) si no hay tab seleccionada
        console.log('🔍 Usando color por defecto (rosa)');
        document.body.style.background = '#D936A0';
        
        // Restablecer colores por defecto del título
        const title = document.getElementById('main-title');
        if (title) {
            title.style.background = 'none';
            title.style.color = 'white';
            title.style.textShadow = '2px 2px 8px rgba(0,0,0,0.3)';
        }
        
        document.documentElement.style.setProperty('--tab-accent-color', '#D936A0');
    }
}

    async loadCharacters(tabId) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/api/characters/`);
            const allCharacters = await response.json();
            this.characters = allCharacters.filter(char => char.tab_id === tabId);
            this.characters.sort((a, b) => a.position - b.position);
            this.renderCharacters();
        } catch (error) {
            console.error('Error loading characters:', error);
        }
    }

    renderCharacters() {
    const grid = document.getElementById('characters-grid');
    grid.innerHTML = '';

    this.stopAllImageRotations();

    this.characters.forEach(character => {
        console.log(`🔍 Character "${character.name}" fields:`, character.fields); // ← AÑADE ESTA LÍNEA
        const card = this.createCharacterCard(character);
        grid.appendChild(card);

        if (character.images.length > 1) {
            this.setupImageRotation(card, character.images);
        }
    });

    this.setupDragAndDrop();
}

    createCharacterCard(character) {
    const card = document.createElement('div');
    card.className = 'character-card';
    card.draggable = true;
    card.dataset.characterId = character.id;
    
    // OBTENER EL COLOR DE LA TAB Y APLICARLO COMO VARIABLE CSS
    const tabColor = this.tabs.find(t => t.id === character.tab_id)?.color || '#000000';
    card.style.setProperty('--character-border-color', tabColor);
    card.style.borderColor = tabColor;
    
    const mainImage = character.images.find(img => img.is_main) || character.images[0];
    const imageUrl = mainImage ? mainImage.image_url : 'https://via.placeholder.com/300x200?text=No+Image';
    
    // Crear HTML para custom fields
    let customFieldsHTML = '';
    if (character.fields && character.fields.length > 0) {
        const visibleFields = character.fields.filter(field => field.is_visible !== false);
        customFieldsHTML = visibleFields.map(field => 
            `<div class="character-custom-field">
                <strong>${this.escapeHtml(field.field_name)}:</strong> ${this.escapeHtml(field.field_value || '')}
            </div>`
        ).join('');
    }
    
    card.innerHTML = `
    <div class="character-image-container">
        <img src="${imageUrl}" alt="${character.name}" class="character-image">
    </div>
    <div class="character-content">
        <div class="stars" style="color: var(--tab-accent-color) !important;">${'★'.repeat(character.stars)}${'☆'.repeat(5 - character.stars)}</div>
        <div class="character-name">${character.name}</div>
        ${character.gender ? `<div class="character-gender">${character.gender}</div>` : ''}
        ${character.age ? `<div class="character-age">${character.age}</div>` : ''}
        ${customFieldsHTML}
    </div>
`;

    card.addEventListener('click', () => this.showCharacterDetails(character));
    
    return card;
}

    setupImageRotation(card, images) {
        if (images.length <= 1) return;

        const imageContainer = card.querySelector('.character-image-container');
        const characterId = card.dataset.characterId;
        
        imageContainer.innerHTML = '';
        
        const slidingContainer = document.createElement('div');
        slidingContainer.className = 'sliding-images-container';
        imageContainer.appendChild(slidingContainer);

        let currentIndex = 0;

        // Crear todas las imágenes inicialmente
        images.forEach((image, index) => {
            const img = document.createElement('img');
            img.className = 'sliding-image';
            img.src = image.image_url;
            img.alt = 'Character image';
            img.style.cssText = `
                width: 100%; 
                height: 100%; 
                object-fit: cover;
                position: absolute;
                top: 0;
                left: ${index === 0 ? '0' : '100%'};
                transition: left 1.5s ease-in-out, opacity 1.5s ease-in-out;
                opacity: ${index === 0 ? '1' : '0'};
            `;
            slidingContainer.appendChild(img);
        });

        const changeImage = () => {
            const allImages = slidingContainer.querySelectorAll('.sliding-image');
            const nextIndex = (currentIndex + 1) % images.length;

            // Ocultar imagen actual (se mueve a la izquierda)
            allImages[currentIndex].style.left = '-100%';
            allImages[currentIndex].style.opacity = '0';

            // Mostrar siguiente imagen (entra desde la derecha)
            allImages[nextIndex].style.left = '0';
            allImages[nextIndex].style.opacity = '1';

            currentIndex = nextIndex;
        };

        // Cambio inicial y intervalo (10 segundos)
        const interval = setInterval(changeImage, 10000);
        this.imageRotations.set(characterId, interval);
    }

    stopAllImageRotations() {
        this.imageRotations.forEach((interval, characterId) => {
            clearInterval(interval);
        });
        this.imageRotations.clear();
    }

    setupDragAndDrop() {
        const grid = document.getElementById('characters-grid');
        let draggedCharacter = null;

        grid.querySelectorAll('.character-card').forEach(card => {
            card.addEventListener('dragstart', (e) => {
                draggedCharacter = card;
                setTimeout(() => card.style.opacity = '0.4', 0);
            });

            card.addEventListener('dragend', () => {
                card.style.opacity = '1';
                draggedCharacter = null;
            });

            card.addEventListener('dragover', (e) => {
                e.preventDefault();
            });

            card.addEventListener('drop', (e) => {
                e.preventDefault();
                if (draggedCharacter && draggedCharacter !== card) {
                    this.reorderCharacters(
                        parseInt(draggedCharacter.dataset.characterId),
                        parseInt(card.dataset.characterId)
                    );
                }
            });
        });
    }

    async reorderCharacters(draggedId, targetId) {
        try {
            const draggedIndex = this.characters.findIndex(c => c.id === draggedId);
            const targetIndex = this.characters.findIndex(c => c.id === targetId);
            
            if (draggedIndex === -1 || targetIndex === -1) return;

            const [draggedCharacter] = this.characters.splice(draggedIndex, 1);
            this.characters.splice(targetIndex, 0, draggedCharacter);

            await this.updateCharacterPositions();
            this.renderCharacters();
        } catch (error) {
            console.error('Error reordering characters:', error);
        }
    }

    async updateCharacterPositions() {
        try {
            for (let i = 0; i < this.characters.length; i++) {
                const character = this.characters[i];
                const updateData = {
                    name: character.name,
                    stars: character.stars,
                    gender: character.gender,
                    age: character.age,
                    likes: character.likes,
                    dislikes: character.dislikes,
                    more: character.more,
                    position: i,
                    tab_id: character.tab_id,
                    images: character.images,
                    fields: character.fields
                };

                await fetch(`${this.apiBaseUrl}/api/characters/${character.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(updateData),
                });
            }
        } catch (error) {
            console.error('Error updating positions:', error);
        }
    }

    // Modal Management
    showTabModal(editMode = false, tabToEdit = null) {
        this.showModal('tab-modal');
        const title = document.getElementById('tab-modal-title');
        const saveBtn = document.getElementById('save-tab');
        const deleteBtn = document.getElementById('delete-tab');
        const positionGroup = document.getElementById('tab-position-group');
        const positionInput = document.getElementById('tab-position');

        if (editMode && tabToEdit) {
            title.textContent = 'Edit Tab';
            saveBtn.textContent = 'Update Tab';
            deleteBtn.style.display = 'block';
            positionGroup.style.display = 'block';
            
            document.getElementById('tab-name').value = tabToEdit.name;
            document.getElementById('tab-color').value = tabToEdit.color;
            positionInput.value = tabToEdit.position + 1;
            positionInput.max = this.tabs.length;
            
            this.currentTabBeingEdited = tabToEdit;
        } else {
            title.textContent = 'Create New Tab';
            saveBtn.textContent = 'Create Tab';
            deleteBtn.style.display = 'none';
            positionGroup.style.display = 'block';
            
            document.getElementById('tab-name').value = '';
            document.getElementById('tab-color').value = '#4CAF50';
            positionInput.value = this.tabs.length + 1;
            positionInput.max = this.tabs.length + 1;
            
            this.currentTabBeingEdited = null;
        }
    }

    hideTabModal() {
        this.hideModal('tab-modal');
        this.currentTabBeingEdited = null;
    }

    async createTab() {
        const name = document.getElementById('tab-name').value.trim();
        const color = document.getElementById('tab-color').value;
        const position = parseInt(document.getElementById('tab-position').value) - 1;

        if (!name) {
            alert('Please enter a tab name');
            return;
        }

        try {
            const response = await fetch(`${this.apiBaseUrl}/api/tabs/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, color, position }),
            });

            if (response.ok) {
                const newTab = await response.json();
                this.tabs.push(newTab);
                this.sortTabsByPosition();
                this.renderTabs();
                this.hideTabModal();
                this.switchTab(newTab.id);
            } else {
                alert('Failed to create tab.');
            }
        } catch (error) {
            console.error('Error creating tab:', error);
            alert('Error creating tab: ' + error.message);
        }
    }

    async updateTab() {
        if (!this.currentTabBeingEdited) return;

        const name = document.getElementById('tab-name').value.trim();
        const color = document.getElementById('tab-color').value;
        const newPosition = parseInt(document.getElementById('tab-position').value) - 1;

        if (!name) {
            alert('Please enter a tab name');
            return;
        }

        try {
            if (newPosition !== this.currentTabBeingEdited.position) {
                await this.reorderTabs(this.currentTabBeingEdited.id, newPosition);
            }

            const response = await fetch(`${this.apiBaseUrl}/api/tabs/${this.currentTabBeingEdited.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, color, position: newPosition }),
            });

            if (response.ok) {
                const updatedTab = await response.json();
                const tabIndex = this.tabs.findIndex(t => t.id === this.currentTabBeingEdited.id);
                if (tabIndex !== -1) {
                    this.tabs[tabIndex] = updatedTab;
                }
                this.sortTabsByPosition();
                this.renderTabs();
                this.hideTabModal();
                alert('Tab updated successfully!');
            } else {
                alert('Failed to update tab.');
            }
        } catch (error) {
            console.error('Error updating tab:', error);
            alert('Error updating tab: ' + error.message);
        }
    }

    async deleteCurrentTab() {
        if (!this.currentTabBeingEdited) return;

        if (!confirm(`Are you sure you want to delete the tab "${this.currentTabBeingEdited.name}"? This will also delete all characters in this tab.`)) {
            return;
        }

        try {
            const response = await fetch(`${this.apiBaseUrl}/api/tabs/${this.currentTabBeingEdited.id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                this.tabs = this.tabs.filter(t => t.id !== this.currentTabBeingEdited.id);
                await this.renumberTabPositions();
                this.sortTabsByPosition();
                this.renderTabs();
                this.hideTabModal();
                
                if (this.tabs.length > 0) {
                    this.switchTab(this.tabs[0].id);
                } else {
                    this.currentTab = null;
                    this.characters = [];
                    this.renderCharacters();
                }
                
                alert('Tab deleted successfully!');
            } else {
                alert('Failed to delete tab.');
            }
        } catch (error) {
            console.error('Error deleting tab:', error);
            alert('Error deleting tab: ' + error.message);
        }
    }

    async reorderTabs(movedTabId, newPosition) {
        const movedTab = this.tabs.find(t => t.id === movedTabId);
        if (!movedTab) return;

        const oldPosition = movedTab.position;
        if (newPosition === oldPosition) return;

        this.tabs.forEach(tab => {
            if (tab.id === movedTabId) {
                tab.position = newPosition;
            } else if (newPosition < oldPosition) {
                if (tab.position >= newPosition && tab.position < oldPosition) {
                    tab.position += 1;
                }
            } else {
                if (tab.position <= newPosition && tab.position > oldPosition) {
                    tab.position -= 1;
                }
            }
        });

        await this.updateTabPositionsInDatabase();
    }

    async renumberTabPositions() {
        this.tabs.sort((a, b) => a.position - b.position);
        this.tabs.forEach((tab, index) => {
            tab.position = index;
        });
        await this.updateTabPositionsInDatabase();
    }

    async updateTabPositionsInDatabase() {
        try {
            for (const tab of this.tabs) {
                await fetch(`${this.apiBaseUrl}/api/tabs/${tab.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        name: tab.name,
                        color: tab.color,
                        position: tab.position
                    }),
                });
            }
        } catch (error) {
            console.error('Error updating tab positions:', error);
        }
    }

    sortTabsByPosition() {
        this.tabs.sort((a, b) => a.position - b.position);
    }

    showModal(modalId) {
        document.getElementById(modalId).style.display = 'block';
    }

    hideModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }

    showAddCharacterModal() {
        if (!this.currentTab) {
            alert('Please select a tab first!');
            return;
        }
        
        this.resetCharacterForm();
        this.showModal('add-character-modal');
    }

    hideAddCharacterModal() {
        this.hideModal('add-character-modal');
        document.getElementById('character-form').reset();
    }

    resetCharacterForm() {
        document.getElementById('character-form').reset();
        document.getElementById('character-stars').value = '5';
        document.getElementById('custom-fields-container').innerHTML = '';
        
        const imagesContainer = document.getElementById('images-container');
        imagesContainer.innerHTML = `
            <div class="image-input-group">
                <label>Main Image URL *</label>
                <input type="text" class="image-url" placeholder="https://example.com/image.jpg" required>
                <input type="number" class="image-order" value="0" min="0" style="display: none;">
                <input type="checkbox" class="is-main" checked style="display: none;">
            </div>
        `;
        
        this.setupCharacterFormEvents();
    }

    setupCharacterFormEvents() {
        const addCustomFieldBtn = document.getElementById('add-custom-field');
        if (addCustomFieldBtn) {
            addCustomFieldBtn.onclick = () => this.addCustomField();
        }

        const addImageUrlBtn = document.getElementById('add-image-url');
        if (addImageUrlBtn) {
            addImageUrlBtn.onclick = () => this.addImageField();
        }
    }

    addCustomField(containerId = 'custom-fields-container') {
        const container = document.getElementById(containerId);
        const fieldId = Date.now();
        
        const fieldHTML = `
            <div class="custom-field" data-field-id="${fieldId}">
                <input type="text" class="field-name" placeholder="Field name" required>
                <input type="text" class="field-value" placeholder="Field value">
                <button type="button" class="remove-field">×</button>
            </div>
        `;
        
        container.insertAdjacentHTML('beforeend', fieldHTML);
    }

    addImageField(containerId = 'images-container') {
        const container = document.getElementById(containerId);
        const imageCount = container.querySelectorAll('.image-input-group').length;
        
        const imageHTML = `
            <div class="image-input-group">
                <label>Image URL ${imageCount + 1}</label>
                <input type="text" class="image-url" placeholder="https://example.com/image.jpg">
                <div class="image-actions">
                    <input type="number" class="image-order-input" value="${imageCount}" min="0" placeholder="Order">
                    <button type="button" class="set-main">Set as Main</button>
                    <button type="button" class="remove-image">Remove</button>
                </div>
                <input type="number" class="image-order" value="${imageCount}" min="0" style="display: none;">
                <input type="checkbox" class="is-main" style="display: none;">
            </div>
        `;
        
        container.insertAdjacentHTML('beforeend', imageHTML);
    }

    setAsMainImage(button) {
        const allImageGroups = document.querySelectorAll('.image-input-group');
        
        allImageGroups.forEach(group => {
            const isMainCheckbox = group.querySelector('.is-main');
            const setMainButton = group.querySelector('.set-main');
            if (isMainCheckbox) isMainCheckbox.checked = false;
            if (setMainButton) {
                setMainButton.textContent = 'Set as Main';
                setMainButton.style.background = '#28a745';
            }
        });
        
        const currentGroup = button.closest('.image-input-group');
        const isMainCheckbox = currentGroup.querySelector('.is-main');
        if (isMainCheckbox) {
            isMainCheckbox.checked = true;
            button.textContent = '✓ Main';
            button.style.background = '#007bff';
        }
    }

    async createCharacter() {
        const formData = this.getCharacterFormData();
        
        if (!formData.name) {
            alert('Please enter a character name');
            return;
        }

        if (!formData.images || formData.images.length === 0) {
            alert('Please add at least one image');
            return;
        }

        try {
            const response = await fetch(`${this.apiBaseUrl}/api/characters/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                const newCharacter = await response.json();
                this.characters.push(newCharacter);
                this.renderCharacters();
                this.hideAddCharacterModal();
                alert('Character created successfully!');
            } else {
                const error = await response.text();
                console.error('Failed to create character:', error);
                alert('Failed to create character.');
            }
        } catch (error) {
            console.error('Error creating character:', error);
            alert('Error creating character: ' + error.message);
        }
    }

    getCharacterFormData() {
        const formData = {
            name: document.getElementById('character-name').value.trim(),
            stars: parseInt(document.getElementById('character-stars').value),
            gender: document.getElementById('character-gender').value.trim() || null,
            age: document.getElementById('character-age').value.trim() || null,
            likes: document.getElementById('character-likes').value.trim() || null,
            dislikes: document.getElementById('character-dislikes').value.trim() || null,
            more: document.getElementById('character-more').value.trim() || null,
            position: this.characters.length,
            tab_id: this.currentTab,
            images: [],
            fields: []
        };

        const imageGroups = document.querySelectorAll('.image-input-group');
        imageGroups.forEach((group, index) => {
            const urlInput = group.querySelector('.image-url');
            const orderInput = group.querySelector('.image-order');
            const isMainCheckbox = group.querySelector('.is-main');
            
            if (urlInput && urlInput.value.trim()) {
                const url = urlInput.value.trim();
                const order = parseInt(orderInput?.value) || index;
                const isMain = isMainCheckbox?.checked || false;
                
                formData.images.push({
                    image_url: url,
                    image_order: order,
                    is_main: isMain
                });
            }
        });

        const customFields = document.querySelectorAll('.custom-field');
        customFields.forEach((field, index) => {
            const nameInput = field.querySelector('.field-name');
            const valueInput = field.querySelector('.field-value');
            
            if (nameInput && nameInput.value.trim()) {
                const name = nameInput.value.trim();
                const value = valueInput?.value.trim() || '';
                
                formData.fields.push({
                    field_name: name,
                    field_value: value,
                    field_order: index,
                    is_visible: true
                });
            }
        });

        return formData;
    }

    showCharacterDetails(character) {
    this.currentCharacterInModal = character;
    this.currentImageIndex = 0;
    
    const modalContent = document.querySelector('#character-modal .modal-content');
    const tabColor = this.tabs.find(t => t.id === character.tab_id)?.color || '#000000';

    // Crear HTML para custom fields en el modal
    let customFieldsHTML = '';
    if (character.fields && character.fields.length > 0) {
        const visibleFields = character.fields.filter(field => field.is_visible !== false);
        customFieldsHTML = visibleFields.map(field => 
            `<p><strong>${this.escapeHtml(field.field_name)}:</strong> ${this.escapeHtml(field.field_value || '')}</p>`
        ).join('');
    }

    modalContent.innerHTML = `
    <div style="border-left: 5px solid ${tabColor}; padding-left: 1rem; margin-bottom: 1.5rem;">
        <h2 style="color: #333; margin-bottom: 0.5rem;">${character.name}</h2>
        <div class="stars" style="font-size: 1.6rem; color: ${tabColor} !important;">${'★'.repeat(character.stars)}${'☆'.repeat(5 - character.stars)}</div>
    </div>
    
    ${character.images.length > 0 ? `
    <div class="image-gallery">
        <div class="main-image">
            <img src="${character.images[0].image_url}" alt="${character.name}" id="main-character-image">
        </div>
        ${character.images.length > 1 ? `
        <div class="thumbnail-images">
            ${character.images.map((img, index) => `
                <img src="${img.image_url}" alt="Thumbnail ${index + 1}" 
                     class="thumbnail ${index === 0 ? 'active' : ''}"
                     style="${index === 0 ? `border-color: ${tabColor} !important; box-shadow: 0 4px 8px ${tabColor}33 !important;` : ''}"
                     onclick="app.changeMainImage(${index})">
            `).join('')}
        </div>
        <div style="text-align: center; margin-top: 1rem;">
            <button onclick="app.previousImage()" class="secondary">← Previous</button>
            <button onclick="app.nextImage()" class="secondary" style="margin-left: 1rem;">Next →</button>
        </div>
        ` : ''}
    </div>
    ` : '<p>No images available</p>'}
    
    <div class="character-info">
        ${character.gender ? `<p><strong>Gender:</strong> ${character.gender}</p>` : ''}
        ${character.age ? `<p><strong>Age:</strong> ${character.age}</p>` : ''}
        ${character.likes ? `<p><strong>Likes:</strong> ${character.likes}</p>` : ''}
        ${character.dislikes ? `<p><strong>Dislikes:</strong> ${character.dislikes}</p>` : ''}
        ${character.more ? `<p><strong>Additional Info:</strong> ${character.more}</p>` : ''}
        ${customFieldsHTML}
    </div>
    
    <div class="modal-actions">
        <button class="primary" onclick="app.editCharacter(${character.id})">Edit Character</button>
        <button class="danger" onclick="app.deleteCharacter(${character.id})">Delete Character</button>
        <button class="secondary" onclick="app.hideCharacterModal()">Close</button>
    </div>
`;

    this.showModal('character-modal');
}

    hideCharacterModal() {
        this.hideModal('character-modal');
        this.currentCharacterInModal = null;
    }

    changeMainImage(index) {
    if (!this.currentCharacterInModal || !this.currentCharacterInModal.images[index]) return;
    
    this.currentImageIndex = index;
    const mainImage = document.getElementById('main-character-image');
    const thumbnails = document.querySelectorAll('.thumbnail');
    
    mainImage.src = this.currentCharacterInModal.images[index].image_url;
    
    const tabColor = this.tabs.find(t => t.id === this.currentCharacterInModal.tab_id)?.color || '#000000';
    
    thumbnails.forEach((thumb, i) => {
        thumb.classList.toggle('active', i === index);
        if (i === index) {
            thumb.style.borderColor = `${tabColor} !important`;
            thumb.style.boxShadow = `0 4px 8px ${tabColor}33 !important`;
        } else {
            thumb.style.borderColor = 'transparent';
            thumb.style.boxShadow = 'none';
        }
    });
}

    nextImage() {
        if (!this.currentCharacterInModal) return;
        const nextIndex = (this.currentImageIndex + 1) % this.currentCharacterInModal.images.length;
        this.changeMainImage(nextIndex);
    }

    previousImage() {
        if (!this.currentCharacterInModal) return;
        const prevIndex = (this.currentImageIndex - 1 + this.currentCharacterInModal.images.length) % this.currentCharacterInModal.images.length;
        this.changeMainImage(prevIndex);
    }

    async deleteCharacter(characterId) {
        if (confirm('Are you sure you want to delete this character?')) {
            try {
                const response = await fetch(`${this.apiBaseUrl}/api/characters/${characterId}`, {
                    method: 'DELETE',
                });

                if (response.ok) {
                    this.characters = this.characters.filter(c => c.id !== characterId);
                    this.renderCharacters();
                    this.hideCharacterModal();
                    this.hideEditCharacterModal();
                }
            } catch (error) {
                console.error('Error deleting character:', error);
            }
        }
    }

    editCharacter(characterId) {
        const character = this.characters.find(c => c.id === characterId);
        if (character) {
            this.showEditCharacterModal(character);
        }
    }

    showEditCharacterModal(character) {
        console.log('Opening edit modal for character:', character);
        this.currentEditingCharacter = character;
        const form = document.getElementById('edit-character-form');
        
        form.innerHTML = this.getEditCharacterFormHTML(character);
        this.showModal('edit-character-modal');
        
        // Configurar eventos después de que el HTML esté en el DOM
        setTimeout(() => {
            this.setupEditFormEvents();
        }, 100);
    }

    setupEditFormEvents() {
        const form = document.getElementById('edit-character-form');
        if (!form) {
            console.error('Edit form not found');
            return;
        }

        // Configurar el evento submit
        form.onsubmit = (e) => {
            e.preventDefault();
            console.log('Edit form submitted');
            this.updateCharacter();
        };

        // Configurar otros botones
        const addCustomFieldBtn = document.getElementById('edit-add-custom-field');
        if (addCustomFieldBtn) {
            addCustomFieldBtn.onclick = () => {
                this.addCustomField('edit-custom-fields-container');
            };
        }

        const addImageUrlBtn = document.getElementById('edit-add-image-url');
        if (addImageUrlBtn) {
            addImageUrlBtn.onclick = () => {
                this.addImageField('edit-images-container');
            };
        }

        const deleteBtn = document.getElementById('edit-delete-character');
        if (deleteBtn) {
            deleteBtn.onclick = () => {
                if (this.currentEditingCharacter) {
                    this.deleteCharacter(this.currentEditingCharacter.id);
                    this.hideEditCharacterModal();
                }
            };
        }

        const cancelBtn = document.getElementById('edit-cancel-character');
        if (cancelBtn) {
            cancelBtn.onclick = () => {
                this.hideEditCharacterModal();
            };
        }

        // Event delegation para botones dinámicos
        form.addEventListener('click', (e) => {
            if (e.target.classList.contains('set-main')) {
                e.preventDefault();
                this.setAsMainImage(e.target);
            }
            else if (e.target.classList.contains('remove-image')) {
                e.preventDefault();
                e.target.closest('.image-input-group').remove();
            }
            else if (e.target.classList.contains('remove-field')) {
                e.preventDefault();
                e.target.closest('.custom-field').remove();
            }
        });
    }

    async updateCharacter() {
        console.log('updateCharacter called, currentEditingCharacter:', this.currentEditingCharacter);
        
        if (!this.currentEditingCharacter || !this.currentEditingCharacter.id) {
            console.error('Cannot update: No character being edited');
            alert('Error: No character is currently being edited. Please try again.');
            return;
        }

        const characterId = this.currentEditingCharacter.id;
        console.log('Updating character ID:', characterId);

        const formData = this.getEditCharacterFormData();
        
        if (!formData) {
            alert('Error: Could not get form data');
            return;
        }
        
        if (!formData.name) {
            alert('Please enter a character name');
            return;
        }

        if (!formData.images || formData.images.length === 0) {
            alert('Please add at least one image');
            return;
        }

        try {
            console.log('Sending update for character:', characterId);
            
            const response = await fetch(`${this.apiBaseUrl}/api/characters/${characterId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                const updatedCharacter = await response.json();
                console.log('Update successful:', updatedCharacter);
                
                const charIndex = this.characters.findIndex(c => c.id === characterId);
                
                if (charIndex !== -1) {
                    this.characters[charIndex] = updatedCharacter;
                    this.renderCharacters();
                    this.hideEditCharacterModal();
                    alert('Character updated successfully!');
                } else {
                    await this.loadCharacters(this.currentTab);
                    this.hideEditCharacterModal();
                    alert('Character updated successfully!');
                }
            } else {
                const errorText = await response.text();
                console.error('Server error:', response.status, errorText);
                alert(`Failed to update character: ${response.status}`);
            }
        } catch (error) {
            console.error('Network error updating character:', error);
            alert('Network error updating character: ' + error.message);
        }
    }

    getEditCharacterFormData() {
        if (!this.currentEditingCharacter) {
            console.error('No current editing character');
            return null;
        }

        try {
            const formData = {
                name: document.getElementById('edit-character-name')?.value.trim() || '',
                stars: parseInt(document.getElementById('edit-character-stars')?.value) || 1,
                gender: document.getElementById('edit-character-gender')?.value.trim() || null,
                age: document.getElementById('edit-character-age')?.value.trim() || null,
                likes: document.getElementById('edit-character-likes')?.value.trim() || null,
                dislikes: document.getElementById('edit-character-dislikes')?.value.trim() || null,
                more: document.getElementById('edit-character-more')?.value.trim() || null,
                position: this.currentEditingCharacter.position || 0,
                tab_id: this.currentEditingCharacter.tab_id,
                images: [],
                fields: []
            };

            // Procesar imágenes
            const imagesContainer = document.getElementById('edit-images-container');
            if (imagesContainer) {
                const imageGroups = imagesContainer.querySelectorAll('.image-input-group');
                imageGroups.forEach((group, index) => {
                    const urlInput = group.querySelector('.image-url');
                    const orderInput = group.querySelector('.image-order');
                    const isMainCheckbox = group.querySelector('.is-main');
                    
                    if (urlInput && urlInput.value.trim()) {
                        const url = urlInput.value.trim();
                        const order = parseInt(orderInput?.value) || index;
                        const isMain = isMainCheckbox?.checked || false;
                        
                        formData.images.push({
                            image_url: url,
                            image_order: order,
                            is_main: isMain
                        });
                    }
                });
            }

            // Procesar campos personalizados
            const fieldsContainer = document.getElementById('edit-custom-fields-container');
            if (fieldsContainer) {
                const customFields = fieldsContainer.querySelectorAll('.custom-field');
                customFields.forEach((field, index) => {
                    const nameInput = field.querySelector('.field-name');
                    const valueInput = field.querySelector('.field-value');
                    
                    if (nameInput && nameInput.value.trim()) {
                        const name = nameInput.value.trim();
                        const value = valueInput?.value.trim() || '';
                        
                        formData.fields.push({
                            field_name: name,
                            field_value: value,
                            field_order: index,
                            is_visible: true
                        });
                    }
                });
            }

            console.log('Form data prepared:', formData);
            return formData;
        } catch (error) {
            console.error('Error getting form data:', error);
            return null;
        }
    }

    getEditCharacterFormHTML(character) {
        return `
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-character-name">Name *</label>
                    <input type="text" id="edit-character-name" value="${this.escapeHtml(character.name)}" required>
                </div>
                <div class="form-group">
                    <label for="edit-character-stars">Rating</label>
                    <select id="edit-character-stars">
                        <option value="1" ${character.stars === 1 ? 'selected' : ''}>★☆☆☆☆</option>
                        <option value="2" ${character.stars === 2 ? 'selected' : ''}>★★☆☆☆</option>
                        <option value="3" ${character.stars === 3 ? 'selected' : ''}>★★★☆☆</option>
                        <option value="4" ${character.stars === 4 ? 'selected' : ''}>★★★★☆</option>
                        <option value="5" ${character.stars === 5 ? 'selected' : ''}>★★★★★</option>
                    </select>
                </div>
            </div>

            <div class="form-row">
                <div class="form-group">
                    <label for="edit-character-gender">Gender</label>
                    <input type="text" id="edit-character-gender" value="${this.escapeHtml(character.gender || '')}" placeholder="Optional">
                </div>
                <div class="form-group">
                    <label for="edit-character-age">Age</label>
                    <input type="text" id="edit-character-age" value="${this.escapeHtml(character.age || '')}" placeholder="Optional">
                </div>
            </div>

            <div class="form-group">
                <label for="edit-character-likes">Likes</label>
                <textarea id="edit-character-likes" placeholder="Optional" rows="2">${this.escapeHtml(character.likes || '')}</textarea>
            </div>

            <div class="form-group">
                <label for="edit-character-dislikes">Dislikes</label>
                <textarea id="edit-character-dislikes" placeholder="Optional" rows="2">${this.escapeHtml(character.dislikes || '')}</textarea>
            </div>

            <div class="form-group">
                <label for="edit-character-more">Additional Info</label>
                <textarea id="edit-character-more" placeholder="Optional" rows="2">${this.escapeHtml(character.more || '')}</textarea>
            </div>

            <div class="custom-fields-section">
                <div class="section-header">
                    <h4>Custom Fields</h4>
                    <button type="button" id="edit-add-custom-field" class="secondary small">+ Add Field</button>
                </div>
                <div id="edit-custom-fields-container">
                    ${this.getCustomFieldsHTML(character.fields)}
                </div>
            </div>

            <div class="images-section">
                <div class="section-header">
                    <h4>Images</h4>
                    <button type="button" id="edit-add-image-url" class="secondary small">+ Add Image URL</button>
                </div>
                <div id="edit-images-container">
                    ${this.getImagesHTML(character.images)}
                </div>
            </div>

            <div class="modal-actions">
                <button type="submit" class="primary">Update Character</button>
                <button type="button" id="edit-delete-character" class="danger">Delete Character</button>
                <button type="button" id="edit-cancel-character" class="secondary">Cancel</button>
            </div>
        `;
    }

    escapeHtml(unsafe) {
        if (!unsafe) return '';
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    getCustomFieldsHTML(fields) {
        if (!fields || fields.length === 0) return '';
        
        return fields.map(field => `
            <div class="custom-field" data-field-id="${field.id}">
                <input type="text" class="field-name" value="${this.escapeHtml(field.field_name)}" placeholder="Field name" required>
                <input type="text" class="field-value" value="${this.escapeHtml(field.field_value || '')}" placeholder="Field value">
                <button type="button" class="remove-field">×</button>
            </div>
        `).join('');
    }

    getImagesHTML(images) {
        if (!images || images.length === 0) {
            return `
                <div class="image-input-group">
                    <label>Main Image URL *</label>
                    <input type="text" class="image-url" placeholder="https://example.com/image.jpg" required>
                    <input type="number" class="image-order" value="0" min="0" style="display: none;">
                    <input type="checkbox" class="is-main" checked style="display: none;">
                </div>
            `;
        }
        
        return images.map((image, index) => `
            <div class="image-input-group">
                <label>${image.is_main ? 'Main Image URL *' : `Image URL ${index + 1}`}</label>
                <input type="text" class="image-url" value="${this.escapeHtml(image.image_url)}" placeholder="https://example.com/image.jpg" ${image.is_main ? 'required' : ''}>
                <div class="image-actions">
                    <input type="number" class="image-order-input" value="${image.image_order}" min="0" placeholder="Order">
                    <button type="button" class="set-main" ${image.is_main ? 'style="background: #007bff;"' : ''}>${image.is_main ? '✓ Main' : 'Set as Main'}</button>
                    <button type="button" class="remove-image">Remove</button>
                </div>
                <input type="number" class="image-order" value="${image.image_order}" min="0" style="display: none;">
                <input type="checkbox" class="is-main" ${image.is_main ? 'checked' : ''} style="display: none;">
            </div>
        `).join('');
    }

    hideEditCharacterModal() {
        this.hideModal('edit-character-modal');
        this.currentEditingCharacter = null;
    }
}

// Initialize the app when the page loads
const app = new CharacterEncyclopedia();



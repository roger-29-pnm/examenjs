 
        // Données statiques : 400 utilisateurs
        const users = [];
        const firstNames = [
            "Alice", "Bob", "Claire", "David", "Emma", "François", "Gabrielle", "Hugo", "Isabelle", "Julien",
            "Karine", "Louis", "Marie", "Nicolas", "Olivia", "Paul", "Quiterie", "Raphaël", "Sophie", "Thomas",
            "Adèle", "Benjamin", "Chloé", "Damien", "Élodie", "Fabien", "Hélène", "Ivan", "Julie", "Kevin",
            "Laura", "Mathieu", "Nathalie", "Olivier", "Patricia", "Quentin", "Romain", "Sarah", "Théo", "Valérie"
        ];
        const lastNames = [
            "Dupont", "Martin", "Lefèvre", "Moreau", "Bernard", "Lemoine", "Roux", "Dubois", "Fournier", "Gauthier",
            "Lambert", "Petit", "Simon", "Marchand", "Renaud", "Thomas", "Mercier", "Garnier", "Chevalier", "Faure",
            "Benoit", "Caron", "Dufour", "Girard", "Jacquet", "Lacroix", "Moulin", "Perrin", "Robin", "Vidal"
        ];
        for (let i = 1; i <= 400; i++) {
            const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
            const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
            users.push({
                id: i,
                name: `${firstName} ${lastName}`,
                username: `${firstName.toLowerCase()}_${lastName.toLowerCase()}_${i}`
            });
        }

        // Données statiques : 450 messages
        const sampleMessages = [
            "Bonjour, comment se passe le projet ?",
            "Réunion prévue demain à 10h, soyez à l'heure !",
            "Le rapport est finalisé, je l'envoie ce soir.",
            "Quelqu'un peut vérifier les données du client ?",
            "Super travail sur la présentation, bravo !",
            "N'oubliez pas de mettre à jour le tableau de bord.",
            "Besoin d'un retour sur la dernière version du code.",
            "Le design est validé, on passe à l'implémentation.",
            "Problème avec l'API, réunion d'urgence à 14h.",
            "Joyeux anniversaire à l'équipe projet !",
            "Les tests unitaires sont tous passés, bon travail !",
            "Quelqu'un a des nouvelles du budget ?",
            "On se retrouve au café pour discuter ?",
            "Le prototype est prêt pour la démo client.",
            "Merci pour votre aide sur ce dossier !",
            "Le serveur est down, quelqu'un peut regarder ?",
            "Envoi du compte-rendu dans l'heure.",
            "La réunion a été reportée à vendredi.",
            "Besoin d'une validation rapide pour le devis.",
            "Le client a approuvé les modifications."
        ];

        let messages = [];
        for (let i = 1; i <= 450; i++) {
            const userId = Math.floor(Math.random() * 400) + 1;
            const user = users.find(u => u.id === userId);
            const daysAgo = Math.floor(Math.random() * 10); // Messages sur 10 jours
            const createdAt = new Date(2025, 7, 14 - daysAgo, Math.floor(Math.random() * 24), Math.floor(Math.random() * 60)).toISOString();
            messages.push({
                id: i,
                content: sampleMessages[Math.floor(Math.random() * sampleMessages.length)],
                userId: userId,
                createdAt: createdAt,
                updatedAt: createdAt,
                user: user
            });
        }

        // Variables d'état
        let currentUserId = localStorage.getItem('currentUserId') || null;
        let filteredUserId = null;
        let currentPage = 1;
        let searchQuery = '';
        const messagesPerPage = 20;

        // Afficher une notification toast
        function showToast(message, isError = false) {
            const toast = document.getElementById('toast');
            toast.textContent = message;
            toast.className = `toast ${isError ? 'error' : ''} show`;
            setTimeout(() => {
                toast.className = 'toast';
            }, 3000);
        }

        // Remplir le sélecteur d'utilisateurs
        function populateUsers(search = '') {
            const select = document.getElementById('currentUserSelect');
            select.innerHTML = '<option value="">Choisir un utilisateur</option>';
            const filteredUsers = users
                .filter(user => 
                    user.name.toLowerCase().includes(search.toLowerCase()) || 
                    user.username.toLowerCase().includes(search.toLowerCase())
                )
                .sort((a, b) => a.name.localeCompare(b.name));
            filteredUsers.forEach(user => {
                const option = document.createElement('option');
                option.value = user.id;
                option.text = `${user.name} (@${user.username})`;
                if (user.id == currentUserId) option.selected = true;
                select.appendChild(option);
            });
            if (filteredUsers.length === 0) {
                select.innerHTML = '<option value="">Aucun utilisateur trouvé</option>';
            }
        }

        // Définir l'utilisateur connecté
        function setCurrentUser() {
            const select = document.getElementById('currentUserSelect');
            currentUserId = select.value;
            localStorage.setItem('currentUserId', currentUserId);
            currentPage = 1;
            renderMessages();
        }

        // Rendre les messages avec pagination et recherche
        function renderMessages() {
            const list = document.getElementById('messageList');
            list.innerHTML = '';
            const filteredMessages = filteredUserId 
                ? messages.filter(msg => msg.userId == filteredUserId) 
                : messages.filter(msg => 
                    msg.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    msg.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    msg.user.username.toLowerCase().includes(searchQuery.toLowerCase())
                ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            
            if (filteredMessages.length === 0) {
                list.innerHTML = '<p>Aucun message trouvé.</p>';
                document.getElementById('pagination').innerHTML = '';
                updateFilterInfo();
                return;
            }

            const start = (currentPage - 1) * messagesPerPage;
            const end = start + messagesPerPage;
            const paginatedMessages = filteredMessages.slice(start, end);

            paginatedMessages.forEach(msg => {
                const item = document.createElement('div');
                item.classList.add('message-item');
                const escapedContent = msg.content.replace(/</g, '&lt;').replace(/>/g, '&gt;');
                item.innerHTML = `
                    <div class="message-header">
                        <span class="author" onclick="filterByUser(${msg.userId})" style="cursor: pointer;" aria-label="Filtrer les messages de ${msg.user.name}">${msg.user.name}</span>
                        ${msg.userId == currentUserId ? `
                            <button onclick="showEditForm(${msg.id}, '${encodeURIComponent(escapedContent)}')" class="warning" aria-label="Modifier le message ${msg.id}">Modifier</button>
                            <button onclick="deleteMessage(${msg.id})" class="danger" aria-label="Supprimer le message ${msg.id}">Supprimer</button>
                        ` : ''}
                    </div>
                    <div class="message-content" onclick="showDetails(${msg.id})" role="button" aria-label="Voir les détails du message ${msg.id}">${escapedContent}</div>
                    <div class="message-meta">${new Date(msg.createdAt).toLocaleString('fr-FR')}</div>
                    <form id="editForm-${msg.id}" class="editForm" style="display: none;" onsubmit="event.preventDefault(); updateMessage(${msg.id});">
                        <textarea id="editContent-${msg.id}" aria-label="Modifier le contenu du message ${msg.id}" required maxlength="500">${escapedContent}</textarea>
                        <button type="submit" class="success">Mettre à jour</button>
                        <button type="button" onclick="hideEditForm(${msg.id})" aria-label="Annuler la modification">Annuler</button>
                    </form>
                `;
                list.appendChild(item);
            });

            renderPagination(filteredMessages.length);
            updateFilterInfo();
        }

        // Rendre les boutons de pagination
        function renderPagination(totalMessages) {
            const pagination = document.getElementById('pagination');
            pagination.innerHTML = '';
            const totalPages = Math.ceil(totalMessages / messagesPerPage);

            if (totalPages <= 1) return;

            for (let i = 1; i <= totalPages; i++) {
                const button = document.createElement('button');
                button.textContent = i;
                button.className = i === currentPage ? 'active' : '';
                button.setAttribute('aria-label', `Aller à la page ${i}`);
                button.onclick = () => {
                    currentPage = i;
                    renderMessages();
                };
                pagination.appendChild(button);
            }
        }

        // Mettre à jour l'info de filtrage
        function updateFilterInfo() {
            const info = document.getElementById('filterInfo');
            let message = '';
            if (filteredUserId) {
                const user = users.find(u => u.id == filteredUserId);
                message += `Affichage des messages de ${user?.name || 'l\'utilisateur'}. `;
            }
            if (searchQuery) {
                message += `Recherche : "${searchQuery}". `;
            }
            if (message) {
                info.innerHTML = `${message}<button onclick="clearFilters()" aria-label="Réinitialiser les filtres">Réinitialiser</button>`;
            } else {
                info.innerHTML = '';
            }
        }

        // Réinitialiser les filtres
        function clearFilters() {
            filteredUserId = null;
            searchQuery = '';
            document.getElementById('searchMessages').value = '';
            currentPage = 1;
            renderMessages();
        }

        // Filtrer par utilisateur
        function filterByUser(userId) {
            filteredUserId = userId;
            currentPage = 1;
            renderMessages();
        }

        // Créer un nouveau message
        function createMessage() {
            if (!currentUserId) {
                showToast('Veuillez sélectionner un utilisateur connecté.', true);
                return;
            }
            const content = document.getElementById('newContent').value.trim();
            if (!content) {
                showToast('Le message ne peut pas être vide.', true);
                return;
            }
            const newId = messages.length ? Math.max(...messages.map(m => m.id)) + 1 : 1;
            const user = users.find(u => u.id == parseInt(currentUserId));
            const now = new Date().toISOString();
            messages.push({
                id: newId,
                content,
                userId: parseInt(currentUserId),
                createdAt: now,
                updatedAt: now,
                user
            });
            document.getElementById('newContent').value = '';
            currentPage = 1;
            renderMessages();
            showToast('Message créé avec succès !');
        }

        // Afficher le formulaire d'édition
        function showEditForm(id, encodedContent) {
            const form = document.getElementById(`editForm-${id}`);
            const content = decodeURIComponent(encodedContent);
            document.getElementById(`editContent-${id}`).value = content;
            form.style.display = 'block';
            form.querySelector('textarea').focus();
        }

        // Cacher le formulaire d'édition
        function hideEditForm(id) {
            document.getElementById(`editForm-${id}`).style.display = 'none';
        }

        // Mettre à jour un message
        function updateMessage(id) {
            const content = document.getElementById(`editContent-${id}`).value.trim();
            if (!content) {
                showToast('Le message ne peut pas être vide.', true);
                return;
            }
            const message = messages.find(m => m.id == id);
            if (message) {
                message.content = content;
                message.updatedAt = new Date().toISOString();
                hideEditForm(id);
                renderMessages();
                showToast('Message mis à jour avec succès !');
            }
        }

        // Supprimer un message
        function deleteMessage(id) {
            const confirmed = confirm('Confirmez-vous la suppression de ce message ?');
            if (!confirmed) return;
            messages = messages.filter(m => m.id != id);
            renderMessages();
            showToast('Message supprimé avec succès !');
        }

        // Afficher les détails d'un message
        function showDetails(id) {
            const msg = messages.find(m => m.id == id);
            if (!msg) return;
            const details = document.getElementById('detailsContent');
            const escapedContent = msg.content.replace(/</g, '&lt;').replace(/>/g, '&gt;');
            details.innerHTML = `
                <p><strong>Contenu :</strong> ${escapedContent}</p>
                <p><strong>Auteur :</strong> ${msg.user.name} (@${msg.user.username})</p>
                <p><strong>Créé le :</strong> ${new Date(msg.createdAt).toLocaleString('fr-FR')}</p>
                <p><strong>Mis à jour le :</strong> ${new Date(msg.updatedAt).toLocaleString('fr-FR')}</p>
            `;
            const modal = document.getElementById('messageDetails');
            modal.classList.add('active');
            modal.querySelector('#closeDetails').focus();
        }

        // Fermer la fenêtre de détails
        function closeDetails() {
            document.getElementById('messageDetails').classList.remove('active');
        }

        // Afficher une section
        function showSection(sectionId) {
            document.querySelectorAll('.tabSection').forEach(sec => sec.classList.remove('active'));
            document.getElementById(sectionId).classList.add('active');
        }

        // Écouteurs pour la recherche
        document.getElementById('searchMessages').addEventListener('input', (e) => {
            searchQuery = e.target.value.trim();
            currentPage = 1;
            renderMessages();
        });

        document.getElementById('searchUsers').addEventListener('input', (e) => {
            populateUsers(e.target.value.trim());
        });

        // Initialisation
        document.addEventListener('DOMContentLoaded', () => {
            populateUsers();
            renderMessages();
        });
    
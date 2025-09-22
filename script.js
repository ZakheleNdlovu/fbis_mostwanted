document.addEventListener('DOMContentLoaded', function() {
            const grid = document.getElementById('wanted-grid');
            const loading = document.getElementById('loading');
            const searchInput = document.getElementById('search-input');
            const paginationButtons = document.querySelectorAll('.pagination button');
            const categoryButtons = document.querySelectorAll('.controls button');
            const detailView = document.getElementById('detail-view');
            const closeDetailBtn = document.getElementById('close-detail');
            const backBtn = document.getElementById('back-btn');
            
            let currentPage = 1;
            let allItems = [];
            let filteredItems = [];
            let currentCategory = 'all';
            
            // Fetch data from FBI API
            async function fetchData(page = 1) {
                try {
                    loading.textContent = 'Downloading data from FBI servers...';
                    const response = await fetch(`https://api.fbi.gov/wanted/v1/list?page=${page}`);
                    const data = await response.json();
                    
                    allItems = data.items;
                    filteredItems = allItems;
                    
                    displayItems(filteredItems);
                    loading.style.display = 'none';
                } catch (error) {
                    console.error('Error fetching data:', error);
                    loading.textContent = 'Error accessing FBI database. Retrying...';
                    setTimeout(() => fetchData(page), 2000);
                }
            }
            
            // Display items in the grid
            function displayItems(items) {
                grid.innerHTML = '';
                
                if (items.length === 0) {
                    grid.innerHTML = '<p class="loading">No matches found in database</p>';
                    return;
                }
                
                items.forEach(item => {
                    const card = document.createElement('div');
                    card.className = 'card';
                    card.dataset.id = item.uid;
                    
                    // Use default image if no image available
                    const imageUrl = item.images && item.images[0] ? item.images[0].original : 'https://via.placeholder.com/300x400/111111/00cc66?text=No+Image';
                    
                    const details = `
                        <img src="${imageUrl}" alt="${item.title}" class="card-img">
                        <div class="card-content">
                            <h3 class="card-title">${item.title}</h3>
                            <div class="card-details">
                                <div class="card-field"><span class="field-name">Sex:</span> ${item.sex || 'Unknown'}</div>
                                <div class="card-field"><span class="field-name">Race:</span> ${item.race || 'Unknown'}</div>
                                <div class="card-field"><span class="field-name">Nationality:</span> ${item.nationality || 'Unknown'}</div>
                                ${item.subjects ? `<div class="card-field"><span class="field-name">Subjects:</span> ${item.subjects.join(', ')}</div>` : ''}
                                ${item.description ? `<div class="card-field"><span class="field-name">Details:</span> ${item.description.substring(0, 100)}...</div>` : ''}
                                ${item.warning_message ? `<div class="card-field warning"><span class="field-name">Warning:</span> ${item.warning_message}</div>` : ''}
                            </div>
                            <a href="#" class="see-more view-details">View Full Details</a>
                        </div>
                    `;
                    
                    card.innerHTML = details;
                    grid.appendChild(card);
                });
                
                // Add event listeners to view details buttons
                document.querySelectorAll('.view-details').forEach(button => {
                    button.addEventListener('click', function(e) {
                        e.preventDefault();
                        const card = this.closest('.card');
                        const itemId = card.dataset.id;
                        const item = allItems.find(i => i.uid === itemId);
                        if (item) {
                            showDetails(item);
                        }
                    });
                });
            }
            
            // Show details for a specific item
            function showDetails(item) {
                // Set main image
                const detailImg = document.getElementById('detail-img');
                if (item.images && item.images[0]) {
                    detailImg.src = item.images[0].original;
                } else {
                    detailImg.src = 'https://via.placeholder.com/400x500/111111/00cc66?text=No+Image';
                }
                
                // Set title and subtitle
                document.getElementById('detail-title').textContent = item.title;
                document.getElementById('detail-subtitle').textContent = item.description ? item.description.substring(0, 100) + '...' : '';
                
                // Set personal details
                document.getElementById('detail-name').textContent = item.title;
                document.getElementById('detail-sex').textContent = item.sex || 'Unknown';
                document.getElementById('detail-race').textContent = item.race || 'Unknown';
                document.getElementById('detail-nationality').textContent = item.nationality || 'Unknown';
                document.getElementById('detail-dob').textContent = item.dates_of_birth_used ? item.dates_of_birth_used[0] : 'Unknown';
                document.getElementById('detail-pob').textContent = item.place_of_birth || 'Unknown';
                document.getElementById('detail-height').textContent = item.height_min || 'Unknown';
                document.getElementById('detail-weight').textContent = item.weight || 'Unknown';
                document.getElementById('detail-eyes').textContent = item.eyes || 'Unknown';
                document.getElementById('detail-hair').textContent = item.hair || 'Unknown';
                
                // Set case details
                document.getElementById('detail-subjects').textContent = item.subjects ? item.subjects.join(', ') : 'Unknown';
                document.getElementById('detail-status').textContent = item.status || 'Unknown';
                document.getElementById('detail-ncic').textContent = item.ncic || 'Unknown';
                document.getElementById('detail-fbi-id').textContent = item.uid || 'Unknown';
                
                // Set description
                document.getElementById('detail-description').textContent = item.description || 'No description available.';
                
                // Set warning
                const warningEl = document.getElementById('detail-warning');
                if (item.warning_message) {
                    warningEl.textContent = item.warning_message;
                    warningEl.style.display = 'block';
                } else {
                    warningEl.style.display = 'none';
                }
                
                // Set additional images
                const imagesContainer = document.getElementById('detail-images');
                imagesContainer.innerHTML = '';
                
                if (item.images && item.images.length > 1) {
                    for (let i = 1; i < item.images.length; i++) {
                        const img = document.createElement('img');
                        img.src = item.images[i].original;
                        img.alt = `Additional image ${i}`;
                        imagesContainer.appendChild(img);
                    }
                } else {
                    imagesContainer.innerHTML = '<p>No additional images available</p>';
                }
                
                // Set FBI URL
                document.getElementById('detail-url').href = item.url || '#';
                
                // Show detail view
                detailView.style.display = 'block';
            }
            
            // Filter items based on search input
            function filterItems() {
                const searchTerm = searchInput.value.toLowerCase();
                
                if (searchTerm === '' && currentCategory === 'all') {
                    filteredItems = allItems;
                } else {
                    filteredItems = allItems.filter(item => {
                        const matchesSearch = searchTerm === '' || 
                            (item.title && item.title.toLowerCase().includes(searchTerm)) ||
                            (item.description && item.description.toLowerCase().includes(searchTerm)) ||
                            (item.subjects && item.subjects.some(subject => subject.toLowerCase().includes(searchTerm)));
                        
                        let matchesCategory = true;
                        if (currentCategory !== 'all') {
                            matchesCategory = item.subjects && item.subjects.some(subject => 
                                subject.toLowerCase().includes(currentCategory)
                            );
                        }
                        
                        return matchesSearch && matchesCategory;
                    });
                }
                
                displayItems(filteredItems);
            }
            
            // Set category filter
            function setCategory(category) {
                currentCategory = category;
                
                // Update active button
                categoryButtons.forEach(btn => {
                    if (btn.id === `${category}-btn`) {
                        btn.classList.add('active');
                    } else {
                        btn.classList.remove('active');
                    }
                });
                
                filterItems();
            }
            
            // Event listeners
            searchInput.addEventListener('input', filterItems);
            
            categoryButtons.forEach(button => {
                button.addEventListener('click', function() {
                    const category = this.id.split('-')[0];
                    setCategory(category);
                });
            });
            
            paginationButtons.forEach(button => {
                button.addEventListener('click', function() {
                    if (this.id === 'prev-btn' && currentPage > 1) {
                        currentPage--;
                        fetchData(currentPage);
                    } else if (this.id === 'next-btn') {
                        currentPage++;
                        fetchData(currentPage);
                    } else if (this.id.startsWith('page-')) {
                        currentPage = parseInt(this.id.split('-')[1]);
                        fetchData(currentPage);
                    }
                    
                    // Update active page button
                    paginationButtons.forEach(btn => {
                        if (btn.id === `page-${currentPage}`) {
                            btn.classList.add('active');
                        } else {
                            btn.classList.remove('active');
                        }
                    });
                });
            });
            
            // Close detail view
            closeDetailBtn.addEventListener('click', function() {
                detailView.style.display = 'none';
            });
            
            backBtn.addEventListener('click', function() {
                detailView.style.display = 'none';
            });
            
            // Initial data fetch
            fetchData();
        });
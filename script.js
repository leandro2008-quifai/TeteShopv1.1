// Sistema Zyntra - Plataforma Teteshop
class ZyntraSystem {
    constructor() {
        this.currentUser = null;
        this.currentStore = null;
        this.stores = JSON.parse(localStorage.getItem('zyntra_stores')) || [];
        this.products = JSON.parse(localStorage.getItem('zyntra_products')) || [];
        this.users = JSON.parse(localStorage.getItem('zyntra_users')) || [];
        this.orders = JSON.parse(localStorage.getItem('zyntra_orders')) || [];
        this.customers = JSON.parse(localStorage.getItem('zyntra_customers')) || [];
        this.settings = JSON.parse(localStorage.getItem('zyntra_settings')) || this.getDefaultSettings();
        this.whatsappNumber = "258869254538";
        this.supportWhatsApp = "258869254538";
        this.init();
    }

    getDefaultSettings() {
        return {
            platformName: "TeteShop",
            currency: "MT",
            whatsappNumber: "258869254538",
            email: "info@teteshop.co.mz",
            taxRate: 0,
            commissionRate: 5,
            storeLimits: {
                free: { products: 10, storage: 100, features: ['Loja Básica', '5 Produtos'] },
                basic: { products: 50, storage: 500, features: ['Loja Profissional', '50 Produtos', 'Analytics Básico'] },
                premium: { products: 1000, storage: 5000, features: ['Loja Premium', 'Produtos Ilimitados', 'Analytics Avançado', 'Suporte Prioritário'] }
            }
        };
    }

    init() {
        console.log('Inicializando Zyntra System...');
        
        // Configurar event listeners primeiro
        this.setupEventListeners();
        
        // Inicializar WhatsApp floating button
        this.initWhatsAppFloating();
        
        // Simular loading e depois mostrar a tela principal
        setTimeout(() => {
            this.hideLoadingScreen();
            this.checkAuthStatus();
            this.loadMarketplaceData();
            this.loadAdminData();
        }, 2000);
    }

    setupEventListeners() {
        console.log('Configurando event listeners...');
        
        // Formulário de criação de conta
        const createAccountForm = document.getElementById('createAccountForm');
        if (createAccountForm) {
            createAccountForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.validateStep1();
            });
        }

        // Formulário de adicionar produto
        const addProductForm = document.getElementById('addProductForm');
        if (addProductForm) {
            addProductForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addProduct();
            });
        }

        // Busca no marketplace
        const searchProducts = document.getElementById('searchProducts');
        if (searchProducts) {
            searchProducts.addEventListener('input', (e) => {
                this.searchProducts(e.target.value);
            });
        }

        console.log('Event listeners configurados');
    }

    initWhatsAppFloating() {
        const floatingBtn = document.querySelector('.whatsapp-floating a');
        if (floatingBtn) {
            floatingBtn.href = `https://wa.me/${this.supportWhatsApp}?text=Olá! Preciso de ajuda com a plataforma TeteShop.`;
        }
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                this.showSection('welcome');
            }, 500);
        }
    }

    showSection(sectionId) {
        console.log('Mostrando seção:', sectionId);
        
        // Esconder todas as seções
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });

        // Mostrar a seção solicitada
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
            console.log('Seção ativada:', sectionId);
        } else {
            console.error('Seção não encontrada:', sectionId);
        }

        // Carregar dados específicos se necessário
        if (sectionId === 'marketplace') {
            this.loadMarketplaceData();
        } else if (sectionId === 'clientArea' && this.currentUser) {
            this.loadClientData();
        } else if (sectionId === 'adminPanel') {
            this.loadAdminOverview();
        }
    }

    checkAuthStatus() {
        const savedUser = localStorage.getItem('zyntra_current_user');
        const savedStore = localStorage.getItem('zyntra_current_store');
        
        if (savedUser && savedStore) {
            this.currentUser = JSON.parse(savedUser);
            this.currentStore = JSON.parse(savedStore);
            this.showSection('clientArea');
            this.loadClientData();
        }
    }

    validateStep1() {
        const name = document.getElementById('userName').value.trim();
        const email = document.getElementById('userEmail').value.trim();
        const phone = document.getElementById('userPhone').value.trim();

        let isValid = true;

        // Validar nome
        if (name.length < 2) {
            this.showError('nameError', 'Nome deve ter pelo menos 2 caracteres');
            isValid = false;
        } else {
            this.hideError('nameError');
        }

        // Validar email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            this.showError('emailError', 'Email inválido');
            isValid = false;
        } else {
            this.hideError('emailError');
        }

        // Validar telefone
        const phoneRegex = /^[0-9+\-\s()]{9,}$/;
        if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
            this.showError('phoneError', 'Número de telefone inválido');
            isValid = false;
        } else {
            this.hideError('phoneError');
        }

        if (isValid) {
            this.showStep(2);
        }
    }

    showStep(stepNumber) {
        // Esconder todos os steps
        document.querySelectorAll('.form-step').forEach(step => {
            step.classList.remove('active');
        });

        // Mostrar o step solicitado
        const targetStep = document.getElementById(`step${stepNumber}`);
        if (targetStep) {
            targetStep.classList.add('active');
        }
    }

    showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
    }

    hideError(elementId) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.style.display = 'none';
        }
    }

    createStore() {
        const storeName = document.getElementById('storeName').value.trim();
        const storeCategory = document.getElementById('storeCategory').value;
        const storeDescription = document.getElementById('storeDescription').value.trim();

        if (!storeName || !storeCategory) {
            this.showNotification('Preencha todos os campos obrigatórios', 'error');
            return;
        }

        this.showLoading();

        // Simular processamento
        setTimeout(() => {
            const userData = {
                id: this.generateId(),
                name: document.getElementById('userName').value.trim(),
                email: document.getElementById('userEmail').value.trim(),
                phone: document.getElementById('userPhone').value.trim(),
                createdAt: new Date().toISOString()
            };

            const storeData = {
                id: this.generateId(),
                ownerId: userData.id,
                name: storeName,
                category: storeCategory,
                description: storeDescription,
                createdAt: new Date().toISOString(),
                plan: 'free',
                status: 'active',
                metrics: {
                    revenue: 0,
                    views: 0,
                    orders: 0,
                    products: 0
                }
            };

            // Salvar dados
            this.users.push(userData);
            this.stores.push(storeData);
            this.currentUser = userData;
            this.currentStore = storeData;

            this.saveData();

            this.hideLoading();
            this.showNotification('Loja criada com sucesso!', 'success');
            this.showSection('clientArea');
            this.loadClientData();

        }, 1500);
    }

    loadClientData() {
        if (!this.currentUser || !this.currentStore) return;

        // Atualizar informações do perfil
        document.getElementById('clientStoreName').textContent = this.currentStore.name;
        document.getElementById('clientEmail').textContent = this.currentUser.email;

        // Mostrar banner de planos se não for premium
        if (this.currentStore.plan !== 'premium') {
            setTimeout(() => {
                this.showPricingBanner();
            }, 1000);
        }

        // Carregar produtos da loja
        this.loadClientProducts();
        
        // Carregar métricas
        this.loadClientMetrics();
    }

    showPricingBanner() {
        // Só mostrar banner na área do cliente se não tiver plano premium
        if (this.currentStore && this.currentStore.plan === 'premium') return;
        
        const dashboardSection = document.getElementById('clientDashboard');
        if (!dashboardSection) return;

        const existingBanner = document.querySelector('.plans-banner');
        if (existingBanner) return;

        const banner = document.createElement('div');
        banner.className = 'plans-banner';
        banner.innerHTML = `
            <div class="banner-content">
                <h3><i class="fas fa-crown"></i> Upgrade Your Store</h3>
                <p>Desbloqueie recursos premium e leve seu negócio para o próximo nível</p>
                <div class="banner-actions">
                    <button class="btn-primary" onclick="zyntraSystem.showPricingPlans()">
                        <i class="fas fa-eye"></i> Ver Planos e Preços
                    </button>
                    <button class="btn-secondary" onclick="zyntraSystem.hidePricingBanner()">
                        <i class="fas fa-times"></i> Fechar
                    </button>
                </div>
            </div>
        `;
        
        const metricsGrid = dashboardSection.querySelector('.metrics-grid');
        if (metricsGrid) {
            dashboardSection.insertBefore(banner, metricsGrid);
        }
    }

    hidePricingBanner() {
        const banner = document.querySelector('.plans-banner');
        if (banner) {
            banner.remove();
        }
    }

    showPricingPlans() {
        this.hidePricingBanner();
        
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 1000px;">
                <div class="modal-header">
                    <h3><i class="fas fa-crown"></i> Planos TeteShop</h3>
                    <button class="modal-close" onclick="this.parentElement.parentElement.remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="pricing-plans">
                        <!-- Plano Grátis -->
                        <div class="pricing-card">
                            <div class="plan-header">
                                <h4>Grátis</h4>
                                <div class="plan-price">0 MT<span>/mês</span></div>
                                <div class="plan-period">Para começar</div>
                            </div>
                            <div class="plan-features">
                                <ul>
                                    <li><i class="fas fa-check"></i> Até 10 produtos</li>
                                    <li><i class="fas fa-check"></i> 100MB de armazenamento</li>
                                    <li><i class="fas fa-check"></i> Loja básica</li>
                                    <li><i class="fas fa-check"></i> Suporte por email</li>
                                    <li><i class="fas fa-times"></i> Analytics básico</li>
                                    <li><i class="fas fa-times"></i> Domínio personalizado</li>
                                    <li><i class="fas fa-times"></i> WhatsApp integrado</li>
                                </ul>
                            </div>
                            <button class="btn-secondary" onclick="zyntraSystem.selectPlan('free')">
                                Começar Grátis
                            </button>
                        </div>

                        <!-- Plano Básico -->
                        <div class="pricing-card popular">
                            <div class="plan-badge">Mais Popular</div>
                            <div class="plan-header">
                                <h4>Básico</h4>
                                <div class="plan-price">250 MT<span>/mês</span></div>
                                <div class="plan-period">Ideal para pequenos negócios</div>
                            </div>
                            <div class="plan-features">
                                <ul>
                                    <li><i class="fas fa-check"></i> Até 50 produtos</li>
                                    <li><i class="fas fa-check"></i> 500MB de armazenamento</li>
                                    <li><i class="fas fa-check"></i> Loja profissional</li>
                                    <li><i class="fas fa-check"></i> Suporte prioritário</li>
                                    <li><i class="fas fa-check"></i> Analytics básico</li>
                                    <li><i class="fas fa-check"></i> WhatsApp integrado</li>
                                    <li><i class="fas fa-times"></i> Domínio personalizado</li>
                                </ul>
                            </div>
                            <button class="btn-primary" onclick="zyntraSystem.selectPlan('basic')">
                                Escolher Plano
                            </button>
                        </div>

                        <!-- Plano Premium -->
                        <div class="pricing-card">
                            <div class="plan-header">
                                <h4>Premium</h4>
                                <div class="plan-price">500 MT<span>/mês</span></div>
                                <div class="plan-period">Para negócios em crescimento</div>
                            </div>
                            <div class="plan-features">
                                <ul>
                                    <li><i class="fas fa-star"></i> Produtos ilimitados</li>
                                    <li><i class="fas fa-star"></i> 5GB de armazenamento</li>
                                    <li><i class="fas fa-star"></i> Loja premium</li>
                                    <li><i class="fas fa-star"></i> Suporte 24/7</li>
                                    <li><i class="fas fa-star"></i> Analytics avançado</li>
                                    <li><i class="fas fa-star"></i> Domínio personalizado</li>
                                    <li><i class="fas fa-star"></i> WhatsApp integrado</li>
                                </ul>
                            </div>
                            <button class="btn-admin" onclick="zyntraSystem.selectPlan('premium')">
                                Escolher Premium
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    selectPlan(plan) {
        const modal = document.querySelector('.modal.active');
        if (modal) modal.remove();

        if (plan === 'free') {
            this.showNotification('Plano Grátis selecionado! Sua loja já está ativa.', 'success');
            if (this.currentStore) {
                this.currentStore.plan = 'free';
                this.saveData();
            }
        } else {
            this.showPlanForm(plan);
        }
    }

    showPlanForm(plan) {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3><i class="fas fa-credit-card"></i> Assinar Plano ${plan.charAt(0).toUpperCase() + plan.slice(1)}</h3>
                    <button class="modal-close" onclick="this.parentElement.parentElement.remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="planForm">
                        <div class="input-group">
                            <label><i class="fas fa-user"></i> Nome Completo</label>
                            <input type="text" id="planName" value="${this.currentUser ? this.currentUser.name : ''}" required>
                        </div>
                        <div class="input-group">
                            <label><i class="fab fa-whatsapp"></i> WhatsApp</label>
                            <input type="tel" id="planPhone" value="${this.currentUser ? this.currentUser.phone : ''}" required>
                        </div>
                        <div class="input-group">
                            <label><i class="fas fa-envelope"></i> Email</label>
                            <input type="email" id="planEmail" value="${this.currentUser ? this.currentUser.email : ''}" required>
                        </div>
                        <div class="input-group">
                            <label><i class="fas fa-store"></i> Nome da Loja</label>
                            <input type="text" value="${this.currentStore ? this.currentStore.name : ''}" readonly>
                        </div>
                        <div class="input-group">
                            <label><i class="fas fa-crown"></i> Plano Escolhido</label>
                            <input type="text" value="${plan.charAt(0).toUpperCase() + plan.slice(1)} - ${plan === 'basic' ? '250 MT/mês' : '500 MT/mês'}" readonly>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn-secondary" onclick="this.parentElement.parentElement.parentElement.parentElement.remove()">
                                Cancelar
                            </button>
                            <button type="submit" class="btn-primary">
                                <i class="fab fa-whatsapp"></i> Enviar para WhatsApp
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('planForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.sendPlanToWhatsApp(plan);
        });
    }

    sendPlanToWhatsApp(plan) {
        const name = document.getElementById('planName').value;
        const phone = document.getElementById('planPhone').value;
        const email = document.getElementById('planEmail').value;
        const storeName = this.currentStore ? this.currentStore.name : 'Nova Loja';
        const price = plan === 'basic' ? '250 MT/mês' : '500 MT/mês';

        const message = `🛍️ *NOVA SOLICITAÇÃO DE PLANO - TETESHOP*

👤 *Cliente:* ${name}
📞 *WhatsApp:* ${phone}
📧 *Email:* ${email}

🏪 *Loja:* ${storeName}
⭐ *Plano Escolhido:* ${plan.charAt(0).toUpperCase() + plan.slice(1)}
💰 *Valor:* ${price}

📅 *Data:* ${new Date().toLocaleString('pt-MZ')}

_Por favor, contacte o cliente para finalizar a assinatura e activação do plano._`;

        const whatsappUrl = `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
        
        const modal = document.querySelector('.modal.active');
        if (modal) modal.remove();
        
        this.showNotification('Solicitação enviada para o WhatsApp! Entraremos em contacto em breve.', 'success');
    }

    loadClientProducts() {
        const productsList = document.getElementById('clientProductsList');
        if (!productsList) return;

        const storeProducts = this.products.filter(p => p.storeId === this.currentStore.id);

        if (storeProducts.length === 0) {
            productsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box"></i>
                    <h3>Nenhum produto cadastrado</h3>
                    <p>Adicione seu primeiro produto para começar a vender</p>
                </div>
            `;
            return;
        }

        productsList.innerHTML = storeProducts.map(product => `
            <div class="product-item">
                <div class="product-info">
                    <div class="product-image-preview">
                        ${product.mainImage ? 
                            `<img src="${product.mainImage}" alt="${product.name}" onclick="zyntraSystem.viewProductImage('${product.id}')">` :
                            `<div class="no-image"><i class="fas fa-box"></i></div>`
                        }
                    </div>
                    <div class="product-details">
                        <h4>${product.name}</h4>
                        <p class="product-price">MT ${product.price.toFixed(2)}</p>
                        <p class="product-description">${product.description || 'Sem descrição'}</p>
                        <small>Adicionado em: ${new Date(product.createdAt).toLocaleDateString('pt-MZ')}</small>
                    </div>
                </div>
                <div class="product-actions">
                    <button class="btn-secondary" onclick="zyntraSystem.editProduct('${product.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-secondary" onclick="zyntraSystem.deleteProduct('${product.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    loadClientMetrics() {
        const storeProducts = this.products.filter(p => p.storeId === this.currentStore.id);
        const storeOrders = this.orders.filter(o => o.storeId === this.currentStore.id);
        
        // Atualizar métricas na dashboard
        const metrics = document.querySelectorAll('.metric-info h3');
        if (metrics.length >= 4) {
            metrics[0].textContent = storeOrders.length; // Vendas
            metrics[1].textContent = this.currentStore.metrics.views; // Visualizações
            metrics[2].textContent = storeProducts.length; // Produtos
            metrics[3].textContent = `MT ${this.currentStore.metrics.revenue.toFixed(2)}`; // Faturamento
        }
    }

    showAddProductModal() {
        const modal = document.getElementById('addProductModal');
        if (modal) {
            modal.classList.add('active');
            // Configurar upload de imagem quando o modal abrir
            setTimeout(() => {
                this.setupImageUpload();
            }, 100);
        }
    }

    setupImageUpload() {
        const imageInput = document.getElementById('productImage');
        const uploadContainer = document.createElement('div');
        uploadContainer.className = 'image-upload-container';
        uploadContainer.innerHTML = `
            <div class="upload-icon">
                <i class="fas fa-cloud-upload-alt"></i>
            </div>
            <div class="upload-text">
                <h4>Adicionar Imagem do Produto</h4>
                <p>Arraste e solte ou clique para selecionar</p>
                <p><small>Formatos: JPG, PNG, GIF (Máx. 5MB)</small></p>
            </div>
            <button type="button" class="upload-btn" onclick="document.getElementById('productImage').click()">
                <i class="fas fa-folder-open"></i> Selecionar Arquivo
            </button>
        `;

        // Inserir antes do input file
        const imageUploadGroup = imageInput.closest('.input-group');
        imageUploadGroup.insertBefore(uploadContainer, imageInput);
        imageInput.style.display = 'none';

        // Configurar drag and drop
        uploadContainer.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadContainer.classList.add('dragover');
        });

        uploadContainer.addEventListener('dragleave', () => {
            uploadContainer.classList.remove('dragover');
        });

        uploadContainer.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadContainer.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleImageUpload({ target: { files: files } });
            }
        });

        // Clique para selecionar arquivo
        uploadContainer.addEventListener('click', () => {
            imageInput.click();
        });

        // Mudança no input file
        imageInput.addEventListener('change', (e) => {
            this.handleImageUpload(e);
        });
    }

    handleImageUpload(event) {
        const files = event.target.files;
        const preview = document.getElementById('imagePreview');
        
        if (!files || files.length === 0) return;

        // Limitar a 5 imagens
        const fileList = Array.from(files).slice(0, 5);
        
        preview.innerHTML = '<div class="image-preview-grid" id="imagePreviewGrid"></div>';
        const previewGrid = document.getElementById('imagePreviewGrid');

        fileList.forEach((file, index) => {
            if (!file.type.startsWith('image/')) {
                this.showNotification('Por favor, selecione apenas arquivos de imagem', 'error');
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                this.showNotification(`A imagem ${file.name} deve ter no máximo 5MB`, 'error');
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                const previewItem = document.createElement('div');
                previewItem.className = 'image-preview-item';
                previewItem.innerHTML = `
                    <img src="${e.target.result}" alt="Preview ${index + 1}">
                    <button type="button" class="remove-image-btn" onclick="zyntraSystem.removeImagePreview(this)">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                previewGrid.appendChild(previewItem);
            };
            reader.readAsDataURL(file);
        });
    }

    removeImagePreview(button) {
        const previewItem = button.parentElement;
        previewItem.remove();
        
        // Atualizar o input file
        this.updateImageInput();
    }

    updateImageInput() {
        // Esta função pode ser expandida para lidar com múltiplas imagens
        const previewGrid = document.getElementById('imagePreviewGrid');
        if (!previewGrid || previewGrid.children.length === 0) {
            document.getElementById('productImage').value = '';
        }
    }

    addProduct() {
        const name = document.getElementById('productName').value.trim();
        const price = parseFloat(document.getElementById('productPrice').value);
        const description = document.getElementById('productDescription').value.trim();
        const imageInput = document.getElementById('productImage');

        if (!name || !price) {
            this.showNotification('Preencha nome e preço do produto', 'error');
            return;
        }

        // Processar imagens
        const imageFiles = imageInput.files;
        const imageUrls = [];

        if (imageFiles.length > 0) {
            const processNextImage = (index) => {
                if (index >= imageFiles.length) {
                    this.saveProduct(name, price, description, imageUrls);
                    return;
                }

                const file = imageFiles[index];
                const reader = new FileReader();
                reader.onload = (e) => {
                    imageUrls.push(e.target.result);
                    processNextImage(index + 1);
                };
                reader.readAsDataURL(file);
            };
            processNextImage(0);
        } else {
            this.saveProduct(name, price, description, imageUrls);
        }
    }

    saveProduct(name, price, description, imageUrls) {
        const product = {
            id: this.generateId(),
            storeId: this.currentStore.id,
            name: name,
            price: price,
            description: description,
            images: imageUrls, // Agora suporta múltiplas imagens
            mainImage: imageUrls[0] || '', // Primeira imagem como principal
            createdAt: new Date().toISOString(),
            status: 'active'
        };

        this.products.push(product);
        this.saveData();
        
        this.closeModal('addProductModal');
        this.showNotification('Produto adicionado com sucesso!', 'success');
        this.loadClientProducts();
        this.loadClientMetrics();

        // Limpar formulário
        document.getElementById('addProductForm').reset();
        document.getElementById('imagePreview').innerHTML = '';
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
    }

    loadMarketplaceData() {
        this.loadStores();
        this.loadProducts();
    }

    loadStores() {
        const storesGrid = document.getElementById('storesGrid');
        if (!storesGrid) return;

        if (this.stores.length === 0) {
            storesGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-store-slash"></i>
                    <h3>Nenhuma loja cadastrada</h3>
                    <p>Seja o primeiro a criar uma loja no TeteShop!</p>
                </div>
            `;
            return;
        }

        storesGrid.innerHTML = this.stores.map(store => {
            const storeProducts = this.products.filter(p => p.storeId === store.id);
            const storeOrders = this.orders.filter(o => o.storeId === store.id);
            
            return `
                <div class="store-card">
                    <div class="store-header">
                        <div class="store-avatar">
                            <i class="fas fa-store"></i>
                        </div>
                        <div>
                            <h3>${store.name}</h3>
                            <span class="store-category">${this.getCategoryName(store.category)}</span>
                        </div>
                    </div>
                    <p class="store-description">${store.description || 'Sem descrição'}</p>
                    <div class="store-metrics">
                        <div class="metric">
                            <i class="fas fa-box"></i>
                            <span>${storeProducts.length} produtos</span>
                        </div>
                        <div class="metric">
                            <i class="fas fa-shopping-cart"></i>
                            <span>${storeOrders.length} vendas</span>
                        </div>
                    </div>
                    <button class="btn-secondary" onclick="zyntraSystem.viewStore('${store.id}')">
                        <i class="fas fa-eye"></i> Ver Loja
                    </button>
                </div>
            `;
        }).join('');
    }

    loadProducts() {
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;

        if (this.products.length === 0) {
            productsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <h3>Nenhum produto disponível</h3>
                    <p>Os produtos aparecerão aqui quando as lojas os adicionarem</p>
                </div>
            `;
            return;
        }

        productsGrid.innerHTML = this.products.map(product => {
            const store = this.stores.find(s => s.id === product.storeId);
            const owner = this.users.find(u => u.id === store.ownerId);
            
            return `
                <div class="product-card">
                    <div class="product-image" onclick="zyntraSystem.viewProduct('${product.id}')">
                        ${product.mainImage ? 
                            `<img src="${product.mainImage}" alt="${product.name}">` :
                            `<i class="fas fa-box"></i>`
                        }
                    </div>
                    <div class="product-info">
                        <h4>${product.name}</h4>
                        <p class="product-store">${store ? store.name : 'Loja não encontrada'}</p>
                        <p class="product-price">MT ${product.price.toFixed(2)}</p>
                        <p class="product-description">${product.description || 'Sem descrição'}</p>
                        
                        ${owner && owner.phone ? `
                            <div class="store-whatsapp-info">
                                <i class="fab fa-whatsapp"></i>
                                <div class="whatsapp-contact-info">
                                    <h5>Falar com Vendedor</h5>
                                    <p>${owner.name} - ${store.name}</p>
                                </div>
                            </div>
                        ` : ''}
                        
                        <div class="product-actions-whatsapp">
                            <button class="whatsapp-btn-primary" onclick="zyntraSystem.buyProduct('${product.id}')">
                                <i class="fas fa-shopping-cart"></i> Comprar via WhatsApp
                            </button>
                            ${owner && owner.phone ? `
                                <button class="whatsapp-btn-secondary" onclick="zyntraSystem.contactSeller('${product.storeId}')">
                                    <i class="fab fa-whatsapp"></i>
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    getCategoryName(category) {
        const categories = {
            'moda': 'Moda e Vestuário',
            'eletronicos': 'Eletrónicos',
            'cosmeticos': 'Cosméticos',
            'casa': 'Casa e Decoração',
            'comida': 'Comida e Bebidas',
            'artesanato': 'Artesanato',
            'servicos': 'Serviços'
        };
        return categories[category] || category;
    }

    searchProducts(query) {
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;

        const filteredProducts = this.products.filter(product => 
            product.name.toLowerCase().includes(query.toLowerCase()) ||
            product.description.toLowerCase().includes(query.toLowerCase())
        );

        if (filteredProducts.length === 0) {
            productsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>Nenhum produto encontrado</h3>
                    <p>Tente usar outros termos de busca</p>
                </div>
            `;
            return;
        }

        // Reutilizar a mesma lógica do loadProducts para mostrar os resultados filtrados
        productsGrid.innerHTML = filteredProducts.map(product => {
            const store = this.stores.find(s => s.id === product.storeId);
            const owner = this.users.find(u => u.id === store.ownerId);
            
            return `
                <div class="product-card">
                    <div class="product-image" onclick="zyntraSystem.viewProduct('${product.id}')">
                        ${product.mainImage ? 
                            `<img src="${product.mainImage}" alt="${product.name}">` :
                            `<i class="fas fa-box"></i>`
                        }
                    </div>
                    <div class="product-info">
                        <h4>${product.name}</h4>
                        <p class="product-store">${store ? store.name : 'Loja não encontrada'}</p>
                        <p class="product-price">MT ${product.price.toFixed(2)}</p>
                        <p class="product-description">${product.description || 'Sem descrição'}</p>
                        
                        ${owner && owner.phone ? `
                            <div class="store-whatsapp-info">
                                <i class="fab fa-whatsapp"></i>
                                <div class="whatsapp-contact-info">
                                    <h5>Falar com Vendedor</h5>
                                    <p>${owner.name} - ${store.name}</p>
                                </div>
                            </div>
                        ` : ''}
                        
                        <div class="product-actions-whatsapp">
                            <button class="whatsapp-btn-primary" onclick="zyntraSystem.buyProduct('${product.id}')">
                                <i class="fas fa-shopping-cart"></i> Comprar via WhatsApp
                            </button>
                            ${owner && owner.phone ? `
                                <button class="whatsapp-btn-secondary" onclick="zyntraSystem.contactSeller('${product.storeId}')">
                                    <i class="fab fa-whatsapp"></i>
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Função para comprar produto - redireciona para WhatsApp do vendedor
    buyProduct(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) {
            this.showNotification('Produto não encontrado', 'error');
            return;
        }

        const store = this.stores.find(s => s.id === product.storeId);
        const owner = this.users.find(u => u.id === store.ownerId);

        if (!owner || !owner.phone) {
            this.showNotification('Vendedor não disponível no momento', 'error');
            return;
        }

        const message = `Olá! Gostaria de comprar o produto: *${product.name}*

💰 *Preço:* MT ${product.price.toFixed(2)}
🏪 *Loja:* ${store.name}

${product.description ? `📝 *Descrição:* ${product.description}` : ''}

Por favor, pode me dar mais informações sobre o produto?`;
        
        const whatsappUrl = `https://wa.me/${owner.phone}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    }

    // Função para falar com vendedor
    contactSeller(storeId) {
        const store = this.stores.find(s => s.id === storeId);
        const owner = this.users.find(u => u.id === store.ownerId);

        if (!owner || !owner.phone) {
            this.showNotification('Vendedor não disponível no momento', 'error');
            return;
        }

        const message = `Olá ${owner.name}! Vi sua loja *${store.name}* no TeteShop e gostaria de saber mais sobre os produtos.`;
        const whatsappUrl = `https://wa.me/${owner.phone}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    }

    showClientSection(sectionName) {
        // Esconder todas as seções do cliente
        document.querySelectorAll('.client-section').forEach(section => {
            section.classList.remove('active');
        });

        // Mostrar a seção solicitada
        const targetSection = document.getElementById(`client${sectionName.charAt(0).toUpperCase() + sectionName.slice(1)}`);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        // Atualizar navegação
        document.querySelectorAll('.client-nav .nav-item').forEach(item => {
            item.classList.remove('active');
        });
        event.target.classList.add('active');

        // Carregar dados específicos se necessário
        if (sectionName === 'products') {
            this.loadClientProducts();
        } else if (sectionName === 'orders') {
            this.loadClientOrders();
        } else if (sectionName === 'customers') {
            this.loadClientCustomers();
        }
    }

    // Funções administrativas
    adminLogin() {
        const email = document.getElementById('adminEmail').value;
        const password = document.getElementById('adminPassword').value;

        if (email === 'admin@zyntra.co.mz' && password === 'admin123') {
            this.showNotification('Login administrativo realizado com sucesso!', 'success');
            this.showSection('adminPanel');
            this.loadAdminOverview();
        } else {
            this.showNotification('Credenciais administrativas inválidas', 'error');
        }
    }

    loadAdminOverview() {
        const overviewSection = document.getElementById('adminOverview');
        if (!overviewSection) return;

        const totalRevenue = this.stores.reduce((sum, store) => sum + store.metrics.revenue, 0);
        const activeStores = this.stores.length;
        const totalUsers = this.users.length;
        const totalProducts = this.products.length;
        const totalOrders = this.orders.length;
        const platformCommission = totalRevenue * (this.settings.commissionRate / 100);

        overviewSection.innerHTML = `
            <div class="section-header">
                <h2><i class="fas fa-tachometer-alt"></i> Painel de Controle</h2>
                <p>Visão geral da plataforma - ${new Date().toLocaleDateString('pt-MZ')}</p>
            </div>

            <div class="admin-metrics">
                <div class="admin-metric-card">
                    <div class="metric-icon" style="background: linear-gradient(135deg, #00a2ff, #8B5CF6);">
                        <i class="fas fa-store"></i>
                    </div>
                    <div class="metric-info">
                        <h3>${activeStores}</h3>
                        <p>Lojas Ativas</p>
                        <small>${this.stores.filter(s => s.plan === 'premium').length} premium</small>
                    </div>
                </div>
                <div class="admin-metric-card">
                    <div class="metric-icon" style="background: linear-gradient(135deg, #06D6A0, #00a2ff);">
                        <i class="fas fa-users"></i>
                    </div>
                    <div class="metric-info">
                        <h3>${totalUsers}</h3>
                        <p>Usuários</p>
                        <small>${this.stores.length} com loja</small>
                    </div>
                </div>
                <div class="admin-metric-card">
                    <div class="metric-icon" style="background: linear-gradient(135deg, #FFAA00, #FF4444);">
                        <i class="fas fa-box"></i>
                    </div>
                    <div class="metric-info">
                        <h3>${totalProducts}</h3>
                        <p>Produtos</p>
                        <small>${this.products.filter(p => p.mainImage).length} com imagem</small>
                    </div>
                </div>
                <div class="admin-metric-card">
                    <div class="metric-icon" style="background: linear-gradient(135deg, #8B5CF6, #06D6A0);">
                        <i class="fas fa-money-bill-wave"></i>
                    </div>
                    <div class="metric-info">
                        <h3>MT ${totalRevenue.toFixed(2)}</h3>
                        <p>Faturamento</p>
                        <small>MT ${platformCommission.toFixed(2)} comissão</small>
                    </div>
                </div>
            </div>

            <div class="admin-charts">
                <div class="chart-container">
                    <h3><i class="fas fa-chart-bar"></i> Estatísticas da Plataforma</h3>
                    <div class="chart-placeholder">
                        <i class="fas fa-chart-pie"></i>
                        <p>Distribuição de Planos das Lojas</p>
                        <div class="chart-stats">
                            <div class="stat">
                                <span class="stat-value">${this.stores.filter(s => s.plan === 'free' || !s.plan).length}</span>
                                <span class="stat-label">Grátis</span>
                            </div>
                            <div class="stat">
                                <span class="stat-value">${this.stores.filter(s => s.plan === 'basic').length}</span>
                                <span class="stat-label">Básico</span>
                            </div>
                            <div class="stat">
                                <span class="stat-value">${this.stores.filter(s => s.plan === 'premium').length}</span>
                                <span class="stat-label">Premium</span>
                            </div>
                            <div class="stat">
                                <span class="stat-value">${this.orders.length}</span>
                                <span class="stat-label">Pedidos</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="recent-activity">
                    <h3><i class="fas fa-clock"></i> Actividade Recente</h3>
                    <div class="activity-list">
                        ${this.getRecentActivity().map(activity => `
                            <div class="activity-item">
                                <div class="activity-icon">
                                    <i class="fas ${activity.icon}"></i>
                                </div>
                                <div class="activity-content">
                                    <p>${activity.message}</p>
                                    <span class="activity-time">${activity.time}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>

            <div class="finance-details">
                <div class="revenue-breakdown">
                    <h3><i class="fas fa-money-bill-wave"></i> Distribuição de Receita</h3>
                    <div class="breakdown-list">
                        <div class="breakdown-item">
                            <span class="breakdown-label">Faturamento Total das Lojas</span>
                            <span class="breakdown-value">MT ${totalRevenue.toFixed(2)}</span>
                            <div class="breakdown-bar">
                                <div class="breakdown-fill" style="width: 100%"></div>
                            </div>
                        </div>
                        <div class="breakdown-item">
                            <span class="breakdown-label">Comissão da Plataforma (${this.settings.commissionRate}%)</span>
                            <span class="breakdown-value">MT ${platformCommission.toFixed(2)}</span>
                            <div class="breakdown-bar">
                                <div class="breakdown-fill platform" style="width: ${(platformCommission/totalRevenue)*100 || 0}%"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="top-stores">
                    <h3><i class="fas fa-trophy"></i> Top 5 Lojas</h3>
                    <div class="stores-ranking">
                        ${this.getTopStores().map((store, index) => `
                            <div class="store-rank-item">
                                <span class="rank-number">${index + 1}</span>
                                <span class="store-name">${store.name}</span>
                                <span class="store-revenue">MT ${store.revenue.toFixed(2)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>

            <div class="admin-actions">
                <h3><i class="fas fa-bolt"></i> Ações Rápidas</h3>
                <div class="actions-grid">
                    <button class="action-btn" onclick="zyntraSystem.showAdminSection('stores')">
                        <i class="fas fa-store"></i>
                        Gerir Lojas
                    </button>
                    <button class="action-btn" onclick="zyntraSystem.showAdminSection('users')">
                        <i class="fas fa-user-cog"></i>
                        Gerir Usuários
                    </button>
                    <button class="action-btn" onclick="zyntraSystem.generatePlatformReport()">
                        <i class="fas fa-chart-bar"></i>
                        Relatório Completo
                    </button>
                    <button class="action-btn" onclick="zyntraSystem.showAdminSection('settings')">
                        <i class="fas fa-cog"></i>
                        Configurações
                    </button>
                </div>
            </div>
        `;
    }

    getRecentActivity() {
        const activities = [];
        
        // Últimas lojas criadas
        this.stores.slice(-5).forEach(store => {
            activities.push({
                icon: 'store',
                message: `Nova loja criada: ${store.name}`,
                time: this.formatTimeAgo(store.createdAt)
            });
        });

        // Últimos usuários
        this.users.slice(-3).forEach(user => {
            activities.push({
                icon: 'user-plus',
                message: `Novo usuário: ${user.name}`,
                time: this.formatTimeAgo(user.createdAt)
            });
        });

        // Últimos produtos
        this.products.slice(-2).forEach(product => {
            activities.push({
                icon: 'box',
                message: `Novo produto: ${product.name}`,
                time: this.formatTimeAgo(product.createdAt)
            });
        });

        return activities.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 5);
    }

    formatTimeAgo(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 60) return `${minutes} min atrás`;
        if (hours < 24) return `${hours} h atrás`;
        return `${days} dias atrás`;
    }

    getTopStores() {
        return this.stores
            .map(store => ({
                name: store.name,
                revenue: store.metrics.revenue
            }))
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);
    }

    showAdminSection(sectionName) {
        document.querySelectorAll('.admin-section').forEach(section => {
            section.classList.remove('active');
        });

        const targetSection = document.getElementById(`admin${sectionName.charAt(0).toUpperCase() + sectionName.slice(1)}`);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        document.querySelectorAll('.admin-nav .nav-item').forEach(item => {
            item.classList.remove('active');
        });
        event.target.classList.add('active');

        // Carregar dados específicos da seção
        switch(sectionName) {
            case 'overview':
                this.loadAdminOverview();
                break;
            case 'stores':
                this.loadAdminStores();
                break;
            case 'users':
                this.loadAdminUsers();
                break;
            case 'products':
                this.loadAdminProducts();
                break;
            case 'finance':
                this.loadAdminFinance();
                break;
            case 'settings':
                this.loadAdminSettings();
                break;
        }
    }

    loadAdminStores() {
        const storesSection = document.getElementById('adminStores');
        if (!storesSection) return;

        storesSection.innerHTML = `
            <div class="section-header">
                <h2><i class="fas fa-store"></i> Gestão de Lojas</h2>
                <div class="header-actions">
                    <button class="btn-primary" onclick="zyntraSystem.exportStoresData()">
                        <i class="fas fa-download"></i> Exportar Dados
                    </button>
                </div>
            </div>
            <div class="stores-management" id="adminStoresList">
                ${this.renderAdminStoresList()}
            </div>
        `;
    }

    renderAdminStoresList() {
        if (this.stores.length === 0) {
            return `
                <div class="empty-state">
                    <i class="fas fa-store-slash"></i>
                    <h3>Nenhuma loja cadastrada</h3>
                    <p>As lojas aparecerão aqui quando os usuários se registrarem</p>
                </div>
            `;
        }

        return this.stores.map(store => {
            const owner = this.users.find(u => u.id === store.ownerId);
            const storeProducts = this.products.filter(p => p.storeId === store.id);
            const storeOrders = this.orders.filter(o => o.storeId === store.id);
            
            return `
                <div class="admin-store-card">
                    <div class="store-main-info">
                        <div class="store-avatar">
                            <i class="fas fa-store"></i>
                        </div>
                        <div class="store-details">
                            <h4>${store.name}</h4>
                            <p>${owner ? owner.name : 'N/A'} • ${owner ? owner.email : 'N/A'}</p>
                            <div class="store-tags">
                                <span class="store-category">${this.getCategoryName(store.category)}</span>
                                <span class="store-status ${store.plan || 'free'}">${(store.plan || 'free').toUpperCase()}</span>
                                <span class="store-status ${store.status || 'active'}">${(store.status || 'active').toUpperCase()}</span>
                            </div>
                            <p class="store-stats">
                                <small>Criada em: ${new Date(store.createdAt).toLocaleDateString('pt-MZ')}</small>
                            </p>
                        </div>
                    </div>
                    <div class="store-metrics">
                        <div class="metric">
                            <i class="fas fa-box"></i>
                            <span>${storeProducts.length} produtos</span>
                        </div>
                        <div class="metric">
                            <i class="fas fa-shopping-cart"></i>
                            <span>${storeOrders.length} vendas</span>
                        </div>
                        <div class="metric">
                            <i class="fas fa-wallet"></i>
                            <span>MT ${store.metrics.revenue.toFixed(2)}</span>
                        </div>
                    </div>
                    <div class="store-actions">
                        <button class="btn-secondary" onclick="zyntraSystem.viewStoreDetails('${store.id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-secondary" onclick="zyntraSystem.contactStoreOwner('${store.id}')">
                            <i class="fab fa-whatsapp"></i>
                        </button>
                        <button class="btn-secondary" onclick="zyntraSystem.suspendStore('${store.id}')">
                            <i class="fas ${store.status === 'suspended' ? 'fa-play' : 'fa-pause'}"></i>
                        </button>
                        <button class="btn-secondary" onclick="zyntraSystem.deleteStore('${store.id}')" style="background: var(--error-color);">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    contactStoreOwner(storeId) {
        const store = this.stores.find(s => s.id === storeId);
        const owner = this.users.find(u => u.id === store.ownerId);
        
        if (owner && owner.phone) {
            const message = `Olá ${owner.name}! Vi sua loja ${store.name} no TeteShop e gostaria de entrar em contacto.`;
            const whatsappUrl = `https://wa.me/${owner.phone}?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');
        } else {
            this.showNotification('Número de WhatsApp não disponível', 'error');
        }
    }

    suspendStore(storeId) {
        const store = this.stores.find(s => s.id === storeId);
        if (store) {
            store.status = store.status === 'suspended' ? 'active' : 'suspended';
            this.saveData();
            this.loadAdminStores();
            this.showNotification(`Loja ${store.status === 'suspended' ? 'suspensa' : 'activada'} com sucesso`, 'success');
        }
    }

    deleteStore(storeId) {
        if (confirm('Tem certeza que deseja excluir esta loja? Todos os produtos e dados serão perdidos.')) {
            this.stores = this.stores.filter(s => s.id !== storeId);
            this.products = this.products.filter(p => p.storeId !== storeId);
            this.saveData();
            this.loadAdminStores();
            this.showNotification('Loja excluída com sucesso', 'success');
        }
    }

    viewStoreDetails(storeId) {
        const store = this.stores.find(s => s.id === storeId);
        const owner = this.users.find(u => u.id === store.ownerId);
        const storeProducts = this.products.filter(p => p.storeId === storeId);
        const storeOrders = this.orders.filter(o => o.storeId === storeId);

        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3><i class="fas fa-store"></i> Detalhes da Loja</h3>
                    <button class="modal-close" onclick="this.parentElement.parentElement.remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="store-detail-view">
                        <div class="store-info">
                            <h4>${store.name}</h4>
                            <p><strong>Categoria:</strong> ${this.getCategoryName(store.category)}</p>
                            <p><strong>Plano:</strong> <span class="store-status ${store.plan || 'free'}">${(store.plan || 'free').toUpperCase()}</span></p>
                            <p><strong>Status:</strong> <span class="store-status ${store.status || 'active'}">${(store.status || 'active').toUpperCase()}</span></p>
                            <p><strong>Descrição:</strong> ${store.description || 'Sem descrição'}</p>
                            <p><strong>Criada em:</strong> ${new Date(store.createdAt).toLocaleDateString('pt-MZ')}</p>
                        </div>
                        
                        <div class="store-metrics-detailed">
                            <h5>Estatísticas</h5>
                            <div class="metrics-grid">
                                <div class="metric-card">
                                    <div class="metric-info">
                                        <h3>${storeProducts.length}</h3>
                                        <p>Produtos</p>
                                    </div>
                                </div>
                                <div class="metric-card">
                                    <div class="metric-info">
                                        <h3>${storeOrders.length}</h3>
                                        <p>Vendas</p>
                                    </div>
                                </div>
                                <div class="metric-card">
                                    <div class="metric-info">
                                        <h3>MT ${store.metrics.revenue.toFixed(2)}</h3>
                                        <p>Faturamento</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="owner-info">
                            <h5>Proprietário</h5>
                            <p><strong>Nome:</strong> ${owner?.name || 'N/A'}</p>
                            <p><strong>Email:</strong> ${owner?.email || 'N/A'}</p>
                            <p><strong>WhatsApp:</strong> ${owner?.phone || 'N/A'}</p>
                            ${owner?.phone ? `
                                <button class="btn-primary" onclick="zyntraSystem.contactUser('${owner.phone}', '${owner.name}')" style="margin-top: 0.5rem;">
                                    <i class="fab fa-whatsapp"></i> Contactar no WhatsApp
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    contactUser(phone, name) {
        if (!phone) {
            this.showNotification('Número de WhatsApp não disponível', 'error');
            return;
        }

        const message = `Olá ${name}! Contacto através do painel administrativo do TeteShop.`;
        const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    }

    loadAdminUsers() {
        const usersSection = document.getElementById('adminUsers');
        if (!usersSection) return;

        usersSection.innerHTML = `
            <div class="section-header">
                <h2><i class="fas fa-users"></i> Gestão de Usuários</h2>
                <span class="users-count">${this.users.length} usuários</span>
            </div>
            <div class="users-list">
                ${this.users.map(user => {
                    const store = this.stores.find(s => s.id === user.storeId);
                    return `
                        <div class="user-card">
                            <div class="user-avatar">
                                <i class="fas fa-user"></i>
                            </div>
                            <div class="user-info">
                                <h4>${user.name}</h4>
                                <p><i class="fas fa-envelope"></i> ${user.email}</p>
                                <p><i class="fab fa-whatsapp"></i> ${user.phone}</p>
                                <p><i class="fas fa-store"></i> ${store ? store.name : 'Sem loja'}</p>
                                <small>Registrado em: ${new Date(user.createdAt).toLocaleDateString('pt-MZ')}</small>
                            </div>
                            <div class="user-actions">
                                <button class="btn-secondary" onclick="zyntraSystem.contactUser('${user.phone}', '${user.name}')">
                                    <i class="fab fa-whatsapp"></i>
                                </button>
                                <button class="btn-secondary" onclick="zyntraSystem.deleteUser('${user.id}')">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    deleteUser(userId) {
        if (confirm('Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.')) {
            const user = this.users.find(u => u.id === userId);
            if (user && user.storeId) {
                // Também excluir a loja do usuário
                this.stores = this.stores.filter(s => s.id !== user.storeId);
                this.products = this.products.filter(p => p.storeId !== user.storeId);
            }
            this.users = this.users.filter(u => u.id !== userId);
            this.saveData();
            this.loadAdminUsers();
            this.showNotification('Usuário excluído com sucesso', 'success');
        }
    }

    loadAdminProducts() {
        const productsSection = document.getElementById('adminProducts');
        if (!productsSection) return;

        productsSection.innerHTML = `
            <div class="section-header">
                <h2><i class="fas fa-box"></i> Gestão de Produtos</h2>
                <span class="products-count">${this.products.length} produtos</span>
            </div>
            <div class="admin-products-list">
                ${this.products.map(product => {
                    const store = this.stores.find(s => s.id === product.storeId);
                    const owner = this.users.find(u => u.id === store.ownerId);
                    return `
                        <div class="admin-product-card">
                            <div class="product-main-info">
                                <div class="product-image">
                                    ${product.mainImage ? 
                                        `<img src="${product.mainImage}" alt="${product.name}">` :
                                        `<i class="fas fa-box"></i>`
                                    }
                                </div>
                                <div class="product-details">
                                    <h4>${product.name}</h4>
                                    <p class="product-price">MT ${product.price.toFixed(2)}</p>
                                    <p class="product-store">${store ? store.name : 'Loja não encontrada'}</p>
                                    <p class="product-description">${product.description || 'Sem descrição'}</p>
                                    <small>Adicionado em: ${new Date(product.createdAt).toLocaleDateString('pt-MZ')}</small>
                                </div>
                            </div>
                            <div class="product-actions">
                                <button class="btn-secondary" onclick="zyntraSystem.viewProductDetails('${product.id}')">
                                    <i class="fas fa-eye"></i>
                                </button>
                                ${owner && owner.phone ? `
                                    <button class="btn-secondary" onclick="zyntraSystem.contactProductOwner('${product.storeId}')">
                                        <i class="fab fa-whatsapp"></i>
                                    </button>
                                ` : ''}
                                <button class="btn-secondary" onclick="zyntraSystem.deleteAdminProduct('${product.id}')">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    contactProductOwner(storeId) {
        const store = this.stores.find(s => s.id === storeId);
        const owner = this.users.find(u => u.id === store.ownerId);
        
        if (owner && owner.phone) {
            const message = `Olá ${owner.name}! Vi seus produtos na loja ${store.name} no TeteShop e gostaria de saber mais.`;
            const whatsappUrl = `https://wa.me/${owner.phone}?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');
        } else {
            this.showNotification('Número de WhatsApp não disponível', 'error');
        }
    }

    deleteAdminProduct(productId) {
        if (confirm('Tem certeza que deseja excluir este produto?')) {
            this.products = this.products.filter(p => p.id !== productId);
            this.saveData();
            this.loadAdminProducts();
            this.showNotification('Produto excluído com sucesso', 'success');
        }
    }

    loadAdminFinance() {
        const financeSection = document.getElementById('adminFinance');
        if (!financeSection) return;

        const totalRevenue = this.stores.reduce((sum, store) => sum + store.metrics.revenue, 0);
        const platformCommission = totalRevenue * (this.settings.commissionRate / 100);

        financeSection.innerHTML = `
            <div class="section-header">
                <h2><i class="fas fa-money-bill-wave"></i> Relatórios Financeiros</h2>
                <button class="btn-primary" onclick="zyntraSystem.generateFinancialReport()">
                    <i class="fas fa-download"></i> Exportar Relatório
                </button>
            </div>

            <div class="finance-metrics">
                <div class="admin-metric-card">
                    <div class="metric-icon">
                        <i class="fas fa-wallet"></i>
                    </div>
                    <div class="metric-info">
                        <h3>MT ${totalRevenue.toFixed(2)}</h3>
                        <p>Faturamento Bruto</p>
                    </div>
                </div>
                <div class="admin-metric-card">
                    <div class="metric-icon">
                        <i class="fas fa-percentage"></i>
                    </div>
                    <div class="metric-info">
                        <h3>${this.settings.commissionRate}%</h3>
                        <p>Comissão da Plataforma</p>
                    </div>
                </div>
                <div class="admin-metric-card">
                    <div class="metric-icon">
                        <i class="fas fa-money-bill"></i>
                    </div>
                    <div class="metric-info">
                        <h3>MT ${platformCommission.toFixed(2)}</h3>
                        <p>Receita da Plataforma</p>
                    </div>
                </div>
                <div class="admin-metric-card">
                    <div class="metric-icon">
                        <i class="fas fa-chart-line"></i>
                    </div>
                    <div class="metric-info">
                        <h3>${this.orders.length}</h3>
                        <p>Total de Pedidos</p>
                    </div>
                </div>
            </div>
        `;
    }

    loadAdminSettings() {
        const settingsSection = document.getElementById('adminSettings');
        if (!settingsSection) return;

        settingsSection.innerHTML = `
            <div class="section-header">
                <h2><i class="fas fa-cogs"></i> Configurações da Plataforma</h2>
            </div>

            <div class="settings-tabs">
                <div class="tab-buttons">
                    <button class="tab-btn active" onclick="zyntraSystem.openSettingsTab('general')">Geral</button>
                    <button class="tab-btn" onclick="zyntraSystem.openSettingsTab('payment')">Pagamentos</button>
                    <button class="tab-btn" onclick="zyntraSystem.openSettingsTab('backup')">Backup</button>
                </div>

                <div class="tab-content">
                    <div id="general-tab" class="tab-pane active">
                        <form id="generalSettingsForm">
                            <div class="input-group">
                                <label>Nome da Plataforma</label>
                                <input type="text" id="platformName" value="${this.settings.platformName}">
                            </div>
                            <div class="input-group">
                                <label>Moeda</label>
                                <select id="platformCurrency">
                                    <option value="MT" ${this.settings.currency === 'MT' ? 'selected' : ''}>Metical (MT)</option>
                                    <option value="USD" ${this.settings.currency === 'USD' ? 'selected' : ''}>Dólar (USD)</option>
                                </select>
                            </div>
                            <div class="input-group">
                                <label>WhatsApp de Suporte</label>
                                <input type="text" id="supportWhatsApp" value="${this.settings.whatsappNumber}">
                            </div>
                            <div class="input-group">
                                <label>Email de Contacto</label>
                                <input type="email" id="contactEmail" value="${this.settings.email}">
                            </div>
                            <div class="form-actions">
                                <button type="submit" class="btn-primary">Salvar Configurações</button>
                            </div>
                        </form>
                    </div>

                    <div id="payment-tab" class="tab-pane">
                        <form id="paymentSettingsForm">
                            <div class="input-group">
                                <label>Taxa de Comissão (%)</label>
                                <input type="number" id="commissionRate" value="${this.settings.commissionRate}" min="0" max="50" step="0.1">
                            </div>
                            <div class="input-group">
                                <label>Taxa de Imposto (%)</label>
                                <input type="number" id="taxRate" value="${this.settings.taxRate}" min="0" max="25" step="0.1">
                            </div>
                            <div class="form-actions">
                                <button type="submit" class="btn-primary">Salvar Configurações</button>
                            </div>
                        </form>
                    </div>

                    <div id="backup-tab" class="tab-pane">
                        <div class="backup-actions">
                            <h4>Gestão de Backup</h4>
                            <p>Faça backup dos dados da plataforma ou restaure de um backup anterior.</p>
                            
                            <div class="backup-buttons">
                                <button class="btn-primary" onclick="zyntraSystem.createBackup()">
                                    <i class="fas fa-download"></i> Criar Backup
                                </button>
                                <button class="btn-secondary" onclick="zyntraSystem.restoreBackup()">
                                    <i class="fas fa-upload"></i> Restaurar Backup
                                </button>
                            </div>

                            <div class="backup-info">
                                <h5>Último Backup</h5>
                                <p>${localStorage.getItem('zyntra_last_backup') || 'Nenhum backup realizado'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Event listeners para forms de settings
        document.getElementById('generalSettingsForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveGeneralSettings();
        });

        document.getElementById('paymentSettingsForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.savePaymentSettings();
        });
    }

    openSettingsTab(tabName) {
        // Esconder todas as tabs
        document.querySelectorAll('.tab-pane').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // Mostrar tab selecionada
        document.getElementById(`${tabName}-tab`).classList.add('active');
        event.target.classList.add('active');
    }

    saveGeneralSettings() {
        this.settings.platformName = document.getElementById('platformName').value;
        this.settings.currency = document.getElementById('platformCurrency').value;
        this.settings.whatsappNumber = document.getElementById('supportWhatsApp').value;
        this.settings.email = document.getElementById('contactEmail').value;

        this.saveData();
        this.showNotification('Configurações gerais salvas com sucesso!', 'success');
    }

    savePaymentSettings() {
        this.settings.commissionRate = parseFloat(document.getElementById('commissionRate').value);
        this.settings.taxRate = parseFloat(document.getElementById('taxRate').value);

        this.saveData();
        this.showNotification('Configurações de pagamento salvas com sucesso!', 'success');
    }

    createBackup() {
        const backupData = {
            stores: this.stores,
            products: this.products,
            users: this.users,
            orders: this.orders,
            settings: this.settings,
            backupDate: new Date().toISOString()
        };

        const backupBlob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
        const backupUrl = URL.createObjectURL(backupBlob);
        const a = document.createElement('a');
        a.href = backupUrl;
        a.download = `teteshop-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();

        localStorage.setItem('zyntra_last_backup', new Date().toLocaleString('pt-MZ'));
        this.showNotification('Backup criado com sucesso!', 'success');
    }

    restoreBackup() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const backupData = JSON.parse(event.target.result);
                    
                    if (confirm('Tem certeza que deseja restaurar este backup? Todos os dados atuais serão substituídos.')) {
                        this.stores = backupData.stores || [];
                        this.products = backupData.products || [];
                        this.users = backupData.users || [];
                        this.orders = backupData.orders || [];
                        this.settings = backupData.settings || this.getDefaultSettings();
                        
                        this.saveData();
                        this.showNotification('Backup restaurado com sucesso!', 'success');
                        this.loadAdminData();
                    }
                } catch (error) {
                    this.showNotification('Erro ao restaurar backup. Arquivo inválido.', 'error');
                }
            };
            reader.readAsText(file);
        };
        input.click();
    }

    // Função para configurar WhatsApp da loja
    setupWhatsApp() {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3><i class="fab fa-whatsapp"></i> Configurar WhatsApp</h3>
                    <button class="modal-close" onclick="this.parentElement.parentElement.remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="whatsapp-settings">
                        <h4><i class="fab fa-whatsapp"></i> Integração WhatsApp</h4>
                        <p>Configure seu WhatsApp para receber pedidos diretamente dos clientes.</p>
                        
                        <div class="input-group">
                            <label><i class="fas fa-phone"></i> Número do WhatsApp</label>
                            <input type="tel" id="whatsappConfigNumber" 
                                   value="${this.currentUser ? this.currentUser.phone : ''}" 
                                   placeholder="84 123 4567" required>
                        </div>
                        
                        <div class="input-group">
                            <label><i class="fas fa-comment"></i> Mensagem Automática</label>
                            <textarea id="whatsappAutoMessage" rows="3" placeholder="Mensagem que os clientes receberão ao contactar...">Olá! Obrigado por entrar em contacto com ${this.currentStore ? this.currentStore.name : 'nossa loja'}. Como posso ajudar?</textarea>
                        </div>
                        
                        <div class="whatsapp-test-buttons">
                            <button class="btn-secondary" onclick="zyntraSystem.testWhatsAppConfig()">
                                <i class="fas fa-test"></i> Testar
                            </button>
                            <button class="btn-primary" onclick="zyntraSystem.saveWhatsAppConfig()">
                                <i class="fas fa-save"></i> Salvar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    // Função para salvar configuração do WhatsApp
    saveWhatsAppConfig() {
        if (!this.currentUser) return;

        const phone = document.getElementById('whatsappConfigNumber').value.trim();
        const autoMessage = document.getElementById('whatsappAutoMessage').value.trim();

        if (!phone) {
            this.showNotification('Por favor, insira um número de WhatsApp válido', 'error');
            return;
        }

        // Atualizar número do usuário
        this.currentUser.phone = phone;
        this.currentUser.whatsappAutoMessage = autoMessage;

        // Atualizar na lista de usuários
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
            this.users[userIndex] = this.currentUser;
        }

        this.saveData();
        
        const modal = document.querySelector('.modal.active');
        if (modal) modal.remove();
        
        this.showNotification('Configurações do WhatsApp salvas com sucesso!', 'success');
    }

    // Função para testar configuração do WhatsApp
    testWhatsAppConfig() {
        const phone = document.getElementById('whatsappConfigNumber').value.trim();
        const autoMessage = document.getElementById('whatsappAutoMessage').value.trim();

        if (!phone) {
            this.showNotification('Por favor, insira um número de WhatsApp válido', 'error');
            return;
        }

        const testMessage = autoMessage || `Teste de configuração WhatsApp - ${this.currentStore ? this.currentStore.name : 'Minha Loja'}`;
        const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(testMessage)}`;
        window.open(whatsappUrl, '_blank');
    }

    // Funções utilitárias
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    showNotification(message, type = 'info') {
        const container = document.getElementById('notificationContainer');
        if (!container) return;

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${this.getNotificationIcon(type)}"></i>
            <span>${message}</span>
        `;

        container.appendChild(notification);

        // Remover automaticamente após 5 segundos
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    getNotificationIcon(type) {
        const icons = {
            'success': 'check-circle',
            'error': 'exclamation-circle',
            'warning': 'exclamation-triangle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    showLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.add('active');
        }
    }

    hideLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.remove('active');
        }
    }

    saveData() {
        localStorage.setItem('zyntra_stores', JSON.stringify(this.stores));
        localStorage.setItem('zyntra_products', JSON.stringify(this.products));
        localStorage.setItem('zyntra_users', JSON.stringify(this.users));
        localStorage.setItem('zyntra_orders', JSON.stringify(this.orders));
        localStorage.setItem('zyntra_customers', JSON.stringify(this.customers));
        localStorage.setItem('zyntra_settings', JSON.stringify(this.settings));
        
        if (this.currentUser) {
            localStorage.setItem('zyntra_current_user', JSON.stringify(this.currentUser));
        }
        if (this.currentStore) {
            localStorage.setItem('zyntra_current_store', JSON.stringify(this.currentStore));
        }
    }

    logout() {
        this.currentUser = null;
        this.currentStore = null;
        localStorage.removeItem('zyntra_current_user');
        localStorage.removeItem('zyntra_current_store');
        this.showSection('welcome');
        this.showNotification('Logout realizado com sucesso', 'info');
    }

    // Funções placeholder para funcionalidades futuras
    viewStore(storeId) {
        this.showNotification('Funcionalidade em desenvolvimento', 'info');
    }

    viewProduct(productId) {
        this.showNotification('Funcionalidade em desenvolvimento', 'info');
    }

    viewProductImage(productId) {
        this.showNotification('Funcionalidade em desenvolvimento', 'info');
    }

    editStoreInfo() {
        this.showNotification('Funcionalidade em desenvolvimento', 'info');
    }

    customizeStore() {
        this.showNotification('Funcionalidade em desenvolvimento', 'info');
    }

    viewReports() {
        this.showNotification('Funcionalidade em desenvolvimento', 'info');
    }

    editProduct(productId) {
        this.showNotification('Funcionalidade em desenvolvimento', 'info');
    }

    deleteProduct(productId) {
        if (confirm('Tem certeza que deseja excluir este produto?')) {
            this.products = this.products.filter(p => p.id !== productId);
            this.saveData();
            this.loadClientProducts();
            this.showNotification('Produto excluído com sucesso', 'success');
        }
    }

    loadClientOrders() {
        const ordersList = document.getElementById('clientOrdersList');
        if (ordersList) {
            ordersList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-shopping-cart"></i>
                    <h3>Nenhum pedido recebido</h3>
                    <p>Seus pedidos aparecerão aqui</p>
                </div>
            `;
        }
    }

    loadClientCustomers() {
        const customersList = document.getElementById('clientCustomersList');
        if (customersList) {
            customersList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users"></i>
                    <h3>Nenhum cliente cadastrado</h3>
                    <p>Seus clientes aparecerão aqui</p>
                </div>
            `;
        }
    }

    viewProductDetails(productId) {
        this.showNotification('Funcionalidade em desenvolvimento', 'info');
    }

    generateFinancialReport() {
        this.showNotification('Funcionalidade em desenvolvimento', 'info');
    }

    exportStoresData() {
        this.showNotification('Funcionalidade em desenvolvimento', 'info');
    }

    generatePlatformReport() {
        this.showNotification('Funcionalidade em desenvolvimento', 'info');
    }

    loadAdminData() {
        // Placeholder para carregar dados administrativos
    }
}

// Inicializar sistema quando a página carregar
document.addEventListener('DOMContentLoaded', function() {
    window.zyntraSystem = new ZyntraSystem();
});

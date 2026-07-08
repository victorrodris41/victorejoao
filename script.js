// Mock inicial de dados para demonstração e para não iniciar a tela vazia.
        const mockData = [
            {
                id: "1",
                date: "2026-07-01",
                collab: "João Silva",
                type: "Quantidade inferior da nota",
                sku: "PROD-A492",
                obs: "Recebimento de carga de frascos com 10 unidades a menos do que o faturado."
            },
            {
                id: "2",
                date: "2026-07-02",
                collab: "Ana Costa",
                type: "Endereço incorreto",
                sku: "PROD-B129",
                obs: "Material de alto giro colocado no bloco C, endereço incorreto. Encontrado na verificação cíclica."
            },
            {
                id: "3",
                date: "2026-07-04",
                collab: "Carlos Eduardo",
                type: "Antibiótico local incorreto",
                sku: "Ampicilina 500mg",
                obs: "Armazenado na prateleira geral de sólidos em vez do setor isolado de antibióticos."
            },
            {
                id: "4",
                date: "2026-07-05",
                collab: "Juliana Ferreira",
                type: "Padrão incorreto",
                sku: "Caixas M3",
                obs: "Paletização feita em desacordo com o padrão de altura máxima (foi feito com 6 camadas, o máximo é 5)."
            },
            {
                id: "5",
                date: "2026-07-07",
                collab: "João Silva",
                type: "Quantidade inferior a quantidade desalocada",
                sku: "PROD-E923",
                obs: "Na contagem de saída física do estoque havia 140 unidades mas na ordem de desalocação constava 150."
            },
            {
                id: "6",
                date: "2026-07-08",
                collab: "Patrícia Lima",
                type: "Psicotrópico local incorreto",
                sku: "Diazepam 10mg",
                obs: "Armazenado temporariamente fora do cofre fechado com chave de psicotrópicos."
            }
        ];

        // Variável de controle do estado interno
        let errors = [...mockData];
        let errorChartInstance = null;
        let deleteTargetId = null;

        // Elementos DOM
        const form = document.getElementById('errorForm');
        const errorDateInput = document.getElementById('errorDate');
        const collabNameInput = document.getElementById('collabName');
        const errorTypeSelect = document.getElementById('errorType');
        const productSkuInput = document.getElementById('productSku');
        const observationTextarea = document.getElementById('observation');

        const filterSearchInput = document.getElementById('filterSearch');
        const filterTypeSelect = document.getElementById('filterType');
        const filterMonthSelect = document.getElementById('filterMonth');
        const btnClearFilters = document.getElementById('btnClearFilters');

        const tableBody = document.getElementById('errorTableBody');
        const emptyState = document.getElementById('emptyState');
        const recordCountDisplay = document.getElementById('recordCountDisplay');

        // Inicialização
        document.addEventListener('DOMContentLoaded', () => {
            // Data atual para exibição no topo
            const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            document.getElementById('currentDateDisplay').textContent = new Date().toLocaleDateString('pt-BR', dateOptions);

            // Preencher data do formulário com "hoje"
            const today = new Date().toISOString().split('T')[0];
            errorDateInput.value = today;

            // Renderizar dados iniciais
            renderApp();

            // Configurar Event Listeners
            form.addEventListener('submit', handleFormSubmit);
            document.getElementById('btnResetForm').addEventListener('click', resetForm);
            
            filterSearchInput.addEventListener('input', handleFiltersChange);
            filterTypeSelect.addEventListener('change', handleFiltersChange);
            filterMonthSelect.addEventListener('change', handleFiltersChange);
            btnClearFilters.addEventListener('click', clearFilters);

            document.getElementById('btnExportCSV').addEventListener('click', exportToCSV);
            document.getElementById('btnConfirmDelete').addEventListener('click', deleteRecord);
        });

        // Função de envio do formulário
        function handleFormSubmit(e) {
            e.preventDefault();

            const newError = {
                id: Date.now().toString(),
                date: errorDateInput.value,
                collab: collabNameInput.value.trim(),
                type: errorTypeSelect.value,
                sku: productSkuInput.value.trim() || 'N/A',
                obs: observationTextarea.value.trim() || 'Nenhuma observação informada.'
            };

            errors.unshift(newError);
            renderApp();
            showToast('Sucesso!', 'Registro de erro adicionado com êxito.', 'success');
            resetForm();
        }

        // Função para resetar formulário
        function resetForm() {
            form.reset();
            const today = new Date().toISOString().split('T')[0];
            errorDateInput.value = today;
        }

        // Função para mostrar Avisos customizados (Toast)
        function showToast(title, message, type = 'success') {
            const toastContainer = document.getElementById('toastContainer');
            const toast = document.createElement('div');
            toast.className = `p-4 rounded-xl shadow-lg border text-sm max-w-sm flex items-start space-x-3 bg-white pointer-events-auto transform translate-y-2 opacity-0 transition duration-300 ${
                type === 'success' ? 'border-emerald-100 text-emerald-900' : 'border-red-100 text-red-900'
            }`;

            const icon = type === 'success' 
                ? `<div class="p-1 bg-emerald-50 text-emerald-600 rounded-lg">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                   </div>`
                : `<div class="p-1 bg-red-50 text-red-600 rounded-lg">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                   </div>`;

            toast.innerHTML = `
                ${icon}
                <div>
                    <h4 class="font-bold">${title}</h4>
                    <p class="text-xs text-slate-500 mt-0.5">${message}</p>
                </div>
            `;

            toastContainer.appendChild(toast);
            
            // Trigger animation
            setTimeout(() => {
                toast.classList.remove('translate-y-2', 'opacity-0');
            }, 10);

            // Auto-remove
            setTimeout(() => {
                toast.classList.add('translate-y-2', 'opacity-0');
                setTimeout(() => {
                    toast.remove();
                }, 300);
            }, 4000);
        }

        // Função de controle de renderização geral
        function renderApp() {
            const filtered = getFilteredData();
            renderTable(filtered);
            updateStats();
            updateChart();
            updateFilterIndicators();
        }

        // Filtra os dados conforme a pesquisa
        function getFilteredData() {
            const searchQuery = filterSearchInput.value.toLowerCase().trim();
            const selectedType = filterTypeSelect.value;
            const selectedMonth = filterMonthSelect.value;

            return errors.filter(item => {
                // Filtro Busca Texto (Nome ou SKU)
                const matchesSearch = !searchQuery || 
                    item.collab.toLowerCase().includes(searchQuery) || 
                    item.sku.toLowerCase().includes(searchQuery);

                // Filtro por tipo de erro
                const matchesType = !selectedType || item.type === selectedType;

                // Filtro por Mês (Exemplo: "Este Mês" baseado na data de hoje de 2026)
                let matchesMonth = true;
                if (selectedMonth) {
                    const todayDate = new Date();
                    const itemDate = new Date(item.date);
                    if (selectedMonth === 'current') {
                        matchesMonth = todayDate.getMonth() === itemDate.getMonth() && todayDate.getFullYear() === itemDate.getFullYear();
                    } else if (selectedMonth === 'last') {
                        // Calcula mês anterior simplificado
                        let prevMonth = todayDate.getMonth() - 1;
                        let prevYear = todayDate.getFullYear();
                        if (prevMonth < 0) {
                            prevMonth = 11;
                            prevYear--;
                        }
                        matchesMonth = itemDate.getMonth() === prevMonth && itemDate.getFullYear() === prevYear;
                    }
                }

                return matchesSearch && matchesType && matchesMonth;
            });
        }

        // Mostra/oculta botão de limpar filtros
        function updateFilterIndicators() {
            const hasActiveFilters = filterSearchInput.value || filterTypeSelect.value || filterMonthSelect.value;
            if (hasActiveFilters) {
                btnClearFilters.classList.remove('hidden');
            } else {
                btnClearFilters.classList.add('hidden');
            }
        }

        // Limpa todos os filtros aplicados
        function clearFilters() {
            filterSearchInput.value = '';
            filterTypeSelect.value = '';
            filterMonthSelect.value = '';
            renderApp();
        }

        function handleFiltersChange() {
            renderApp();
        }

        // Formata data de AAAA-MM-DD para DD/MM/AAAA
        function formatDateBR(dateStr) {
            if (!dateStr) return '';
            const [year, month, day] = dateStr.split('-');
            return `${day}/${month}/${year}`;
        }

        // Renderização da tabela
        function renderTable(dataList) {
            tableBody.innerHTML = '';
            
            if (dataList.length === 0) {
                emptyState.classList.remove('hidden');
                recordCountDisplay.textContent = 'Nenhum registro correspondente';
                return;
            }

            emptyState.classList.add('hidden');
            recordCountDisplay.textContent = `Mostrando ${dataList.length} de ${errors.length} registro(s)`;

            dataList.forEach(item => {
                const tr = document.createElement('tr');
                tr.className = 'hover:bg-slate-50 transition border-b border-slate-100 group';

                // Classe visual rápida baseada em tipo crítico de erro (ex: antibiótico/psicotrópico)
                let typeBadgeColor = 'bg-slate-50 text-slate-700 border-slate-100';
                if (item.type.includes('Antibiótico')) {
                    typeBadgeColor = 'bg-rose-50 text-rose-700 border-rose-100';
                } else if (item.type.includes('Psicotrópico')) {
                    typeBadgeColor = 'bg-violet-50 text-violet-700 border-violet-100';
                } else if (item.type.includes('Endereço')) {
                    typeBadgeColor = 'bg-amber-50 text-amber-700 border-amber-100';
                } else if (item.type.includes('inferior')) {
                    typeBadgeColor = 'bg-blue-50 text-blue-700 border-blue-100';
                }

                tr.innerHTML = `
                    <td class="py-3.5 px-4 font-medium text-slate-600 whitespace-nowrap">${formatDateBR(item.date)}</td>
                    <td class="py-3.5 px-4 font-semibold text-slate-800">${escapeHTML(item.collab)}</td>
                    <td class="py-3.5 px-4">
                        <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${typeBadgeColor}">
                            ${escapeHTML(item.type)}
                        </span>
                    </td>
                    <td class="py-3.5 px-4 text-slate-600 font-medium">${escapeHTML(item.sku)}</td>
                    <td class="py-3.5 px-4">
                        <div class="flex items-center justify-center space-x-2">
                            <!-- Ver Detalhes -->
                            <button onclick="openDetailsModal('${item.id}')" title="Ver Detalhes"
                                class="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition">
                                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                            </button>
                            <!-- Excluir -->
                            <button onclick="openDeleteModal('${item.id}')" title="Excluir"
                                class="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition">
                                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
        }

        // Evita injeção XSS nas strings
        function escapeHTML(str) {
            if (!str) return '';
            return str.replace(/[&<>'"]/g, 
                tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
            );
        }

        // Atualização dos Painéis de Estatísticas
        function updateStats() {
            // Total
            document.getElementById('statTotalErrors').textContent = errors.length;

            // Erros Hoje (comparando data de hoje do sistema em UTC com o input)
            const todayStr = new Date().toISOString().split('T')[0];
            const todayErrors = errors.filter(e => e.date === todayStr).length;
            document.getElementById('statTodayErrors').textContent = todayErrors;

            // Colaboradores Únicos
            const collabs = new Set(errors.map(e => e.collab));
            document.getElementById('statUniqueOperators').textContent = collabs.size;

            // Ocorrência mais comum
            if (errors.length === 0) {
                document.getElementById('statMostCommon').textContent = '-';
                document.getElementById('statMostCommon').title = 'Sem registros';
                return;
            }

            const errorCounts = {};
            errors.forEach(e => {
                errorCounts[e.type] = (errorCounts[e.type] || 0) + 1;
            });

            let maxCount = 0;
            let mostCommonType = '-';
            for (const [type, count] of Object.entries(errorCounts)) {
                if (count > maxCount) {
                    maxCount = count;
                    mostCommonType = type;
                }
            }

            document.getElementById('statMostCommon').textContent = mostCommonType;
            document.getElementById('statMostCommon').title = `${mostCommonType} (${maxCount} ocorrências)`;
        }

        // Gráfico de Distribuição dos Erros
        function updateChart() {
            const types = [
                "Quantidade inferior da nota",
                "Quantidade inferior a quantidade desalocada",
                "Padrão incorreto",
                "Endereço incorreto",
                "Antibiótico local incorreto",
                "Psicotrópico local incorreto"
            ];

            // Contabilizar cada tipo
            const dataCounts = types.map(t => errors.filter(e => e.type === t).length);

            // Destruir instância antiga do gráfico antes de recriar
            if (errorChartInstance) {
                errorChartInstance.destroy();
            }

            const ctx = document.getElementById('errorDistributionChart').getContext('2d');
            errorChartInstance = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: [
                        'Qtd. Inf. Nota',
                        'Qtd. Inf. Desalocada',
                        'Padrão Incorreto',
                        'Endereço Incorreto',
                        'Antibiótico Incorreto',
                        'Psicotrópico Incorreto'
                    ],
                    datasets: [{
                        data: dataCounts,
                        backgroundColor: [
                            '#3b82f6', // blue
                            '#60a5fa', // light-blue
                            '#14b8a6', // teal
                            '#f59e0b', // amber
                            '#f43f5e', // rose
                            '#8b5cf6'  // violet
                        ],
                        borderWidth: 2,
                        borderColor: '#ffffff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                boxWidth: 12,
                                font: { size: 10, family: 'sans-serif' },
                                padding: 15
                            }
                        }
                    },
                    cutout: '65%'
                }
            });
        }

        // Abrir Detalhes da Ocorrência
        function openDetailsModal(id) {
            const item = errors.find(e => e.id === id);
            if (!item) return;

            document.getElementById('modalDate').textContent = formatDateBR(item.date);
            document.getElementById('modalName').textContent = item.collab;
            document.getElementById('modalType').textContent = item.type;
            document.getElementById('modalSku').textContent = item.sku || 'N/A';
            document.getElementById('modalObservation').textContent = item.obs;

            document.getElementById('detailsModal').classList.remove('hidden');
        }

        function closeDetailsModal() {
            document.getElementById('detailsModal').classList.add('hidden');
        }

        // Abrir Confirmação de Deleção
        function openDeleteModal(id) {
            deleteTargetId = id;
            document.getElementById('deleteModal').classList.remove('hidden');
        }

        function closeDeleteModal() {
            deleteTargetId = null;
            document.getElementById('deleteModal').classList.add('hidden');
        }

        // Deletar Registro
        function deleteRecord() {
            if (!deleteTargetId) return;

            errors = errors.filter(e => e.id !== deleteTargetId);
            renderApp();
            closeDeleteModal();
            showToast('Registro Excluído', 'O item selecionado foi excluído com êxito.', 'error');
        }

        // Exportação de Dados para CSV compatível com Excel (inclui cabeçalho BOM para UTF-8)
        function exportToCSV() {
            if (errors.length === 0) {
                showToast('Falha na Exportação', 'Não há registros para exportar.', 'error');
                return;
            }

            const csvHeaders = ['ID', 'Data', 'Colaborador', 'Tipo de Erro', 'Produto_SKU', 'Observacoes'];
            const csvRows = [
                csvHeaders.join(';'), // Separador ponto e vírgula ideal para excel BR
                ...errors.map(e => [
                    e.id,
                    formatDateBR(e.date),
                    `"${e.collab.replace(/"/g, '""')}"`,
                    `"${e.type.replace(/"/g, '""')}"`,
                    `"${e.sku.replace(/"/g, '""')}"`,
                    `"${e.obs.replace(/"/g, '""')}"`
                ].join(';'))
            ];

            const csvContent = "\uFEFF" + csvRows.join('\n'); // Adiciona BOM para UTF-8 no Excel
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            
            const link = document.createElement("a");
            link.setAttribute("href", url);
            
            const currentYearStr = new Date().getFullYear();
            link.setAttribute("download", `erros_armazenagem_${currentYearStr}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showToast('Exportação concluída!', 'Seu arquivo CSV foi baixado.', 'success');
        }
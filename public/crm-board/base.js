const dddMap = {11:'SP',12:'SP',13:'SP',14:'SP',15:'SP',16:'SP',17:'SP',18:'SP',19:'SP',21:'RJ',22:'RJ',24:'RJ',27:'ES',28:'ES',31:'MG',32:'MG',33:'MG',34:'MG',35:'MG',37:'MG',38:'MG',41:'PR',42:'PR',43:'PR',44:'PR',45:'PR',46:'PR',47:'SC',48:'SC',49:'SC',51:'RS',53:'RS',54:'RS',55:'RS',61:'DF',62:'GO',64:'GO',63:'TO',65:'MT',66:'MT',67:'MS',68:'AC',69:'RO',71:'BA',73:'BA',74:'BA',75:'BA',77:'BA',79:'SE',81:'PE',87:'PE',82:'AL',83:'PB',84:'RN',85:'CE',88:'CE',86:'PI',89:'PI',91:'PA',93:'PA',94:'PA',92:'AM',97:'AM',95:'RR',96:'AP',98:'MA',99:'MA'};

let returnFilterActive = false;

const defaultData = {
            settings: { theme: 'light', companyName: 'CRM de Vendas', waTemplate: 'Olá {nome}, tudo bem? Aqui é da {empresa}. Recebemos o seu cadastro e ficamos felizes com o seu interesse!' },
            columns: [ { id: 'col-1', title: 'Contato Feito' }, { id: 'col-2', title: 'Fazendo Apresentação' }, { id: 'col-3', title: 'Negociando' }, { id: 'col-4', title: 'Negativa / Não Perfil' }, { id: 'col-5', title: 'Fechou Pedido' } ],
            cards: []
        };

let state = { ...defaultData };

function getReturnStatus(dateString) {
            if (!dateString) return 0;
            const today = new Date(); today.setHours(0, 0, 0, 0);
            const parts = dateString.split('-');
            const followUp = new Date(parts[0], parts[1] - 1, parts[2]); followUp.setHours(0, 0, 0, 0);
            if (followUp < today) return 2; if (followUp.getTime() === today.getTime()) return 1; return 0;
        }

function toggleReturnFilter() {
            returnFilterActive = !returnFilterActive;
            document.getElementById('btnReturnFilter').classList.toggle('active', returnFilterActive);
            applyFilters();
        }

function openResetModal() { document.getElementById('resetInput').value = ''; openModal('resetModal'); }

function setupScrollSync() { const t = document.getElementById('topScrollContainer'), b = document.getElementById('boardContainer'); t.onscroll = () => b.scrollLeft = t.scrollLeft; b.onscroll = () => t.scrollLeft = b.scrollLeft; }

function updateScrollVisibility() { const t = document.getElementById('topScrollContainer'), d = document.getElementById('topScrollDummy'), b = document.getElementById('boardContainer'), brd = document.getElementById('board'); d.style.width = brd.scrollWidth + 'px'; t.style.display = brd.scrollWidth > b.clientWidth ? 'block' : 'none'; }

function setupSearch() { document.getElementById('searchInput').addEventListener('input', applyFilters); }

function updateMetrics() { document.getElementById('metric-total').innerText = state.cards.length; }

function showToast(m) { const c = document.getElementById('toastContainer'); const e = document.createElement('div'); e.className = 'toast'; e.innerText = m; c.appendChild(e); setTimeout(() => e.remove(), 3000); }
# TicketFlow

**Mini Sistema Fullstack de Chamados Internos**

O TicketFlow é uma solução simplificada para centralizar a abertura e o acompanhamento de chamados internos em equipes de suporte. Desenvolvido como um projeto demonstrativo, ele foca na integração fluida entre um backend robusto em FastAPI e um frontend moderno em Next.js, priorizando a experiência do usuário e a aplicação de regras de negócio claras.

---

## 🚀 Stack Técnica

### Backend
- **Python 3.11+**
- **FastAPI**: Framework web de alta performance.
- **SQLite**: Banco de dados relacional leve para persistência local.
- **Pydantic**: Validação de dados e definição de schemas.
- **Uvicorn**: Servidor ASGI para execução da API.

### Frontend
- **Next.js 16 (App Router)**: Framework React com renderização otimizada.
- **TypeScript**: Tipagem estática para maior segurança e manutenibilidade.
- **Tailwind CSS v4**: Estilização utilitária moderna e performática.
- **Fetch API**: Comunicação nativa com o backend.
- **Vitest & React Testing Library**: Testes unitários e de componentes.
- **Playwright**: Testes de fumaça (smoke tests) e visuais.

---

## 📸 Screenshots

### Desktop
![TicketFlow Desktop](docs/screenshots/t9-manual-desktop.png)

### Mobile
<img src="docs/screenshots/t9-manual-mobile.png" alt="TicketFlow Mobile" width="360" />

---

## 🛠️ Como Rodar

### Pré-requisitos
- Python 3.11+
- Node.js 18+
- npm ou pnpm

### 1. Configuração do Backend
```bash
cd ticketflow-backend
# Criar e ativar ambiente virtual
python -m venv .venv
source .venv/bin/activate  # Linux/macOS
# .venv\Scripts\activate  # Windows

# Instalar dependências
pip install -r requirements.txt

# Iniciar o servidor
uvicorn app.main:app --reload
```
A API estará disponível em `http://localhost:8000`. O Swagger pode ser acessado em `http://localhost:8000/docs`.

### 2. Configuração do Frontend
```bash
cd ticketflow-frontend
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env.local  # Certifique-se que NEXT_PUBLIC_API_URL=http://localhost:8000

# Iniciar o servidor de desenvolvimento
npm run dev
```
O frontend estará disponível em `http://localhost:3000`.

---

## 🔌 API Endpoints

| Método | Endpoint | Descrição |
|---|---|---|
| `POST` | `/tickets` | Cria um novo chamado |
| `GET` | `/tickets` | Lista todos os chamados (ordenados por data) |
| `GET` | `/tickets/{id}` | Busca detalhes de um chamado específico |
| `PATCH` | `/tickets/{id}` | Atualiza status ou prioridade |
| `DELETE` | `/tickets/{id}` | Remove um chamado |

---

## 🧠 Decisões Técnicas

- **Arquitetura de Domínio**: As regras de negócio (como a progressão obrigatória de status `open -> in_progress -> closed`) foram centralizadas em um módulo de serviço no backend, garantindo que a integridade dos dados seja mantida independentemente da interface.
- **Normalização de Dados**: Implementada uma camada de migração automática no startup do backend para lidar com legados de esquemas SQLite, garantindo compatibilidade e robustez.
- **Tailwind CSS v4**: Utilização da versão mais recente do Tailwind para aproveitar o motor de estilização mais rápido e a configuração baseada em CSS.
- **Testes em Camadas**: Estratégia de testes cobrindo desde regras de domínio no backend até testes visuais e de fumaça no frontend, garantindo que as funcionalidades críticas permaneçam estáveis.

---

## 🔍 Rastreabilidade (PRD/UIUX → Implementação)

| Requisito | Status | Implementação |
|---|---|---|
| **Abertura de Chamado** | ✅ | `TicketForm` integrado ao `POST /tickets` com validação Pydantic. |
| **Listagem e Filtros** | ✅ | Listagem reativa em `app/page.tsx` com `FilterBar` e filtros client-side. |
| **Progressão de Status** | ✅ | Regra de negócio `open -> in_progress -> closed` aplicada no backend. |
| **Responsividade** | ✅ | Layout adaptativo (2 colunas desktop, 1 coluna mobile) via Tailwind. |
| **Documentação API** | ✅ | Swagger UI disponível e funcional em `/docs`. |
| **Qualidade** | ✅ | CI configurado com lint, testes unitários e build. |

---

## 🔮 Próximos Passos (Out of Scope)

- **Autenticação**: Implementação de login e controle de acesso por roles (Admin/User).
- **Paginação e Busca**: Suporte a grandes volumes de dados com busca textual e paginação no backend.
- **Anexos**: Possibilidade de upload de imagens ou documentos nos chamados.
- **Dashboard**: Visualização de métricas de performance da equipe de suporte.
- **Notificações**: Alertas em tempo real via e-mail ou push para mudanças de status.

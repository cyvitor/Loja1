# Fanáticos Licenciados — O que o sistema oferece

Sistema completo de loja virtual e gestão de pedidos para materiais esportivos. O cliente usa a loja para comprar; sua empresa administra produtos, pedidos e acompanha as vendas pelo painel.

---

## Loja (site para o comprador)

### Navegação

- **Página inicial** com banners em destaque e seção de **lançamentos recentes** (últimos produtos).
- **Menu lateral**: opção **Homepage**, depois **por time** (Bahia, Vitória etc.) e **por categoria** de produto — só aparecem times e categorias que têm produtos disponíveis.
- Opção **Todos os produtos** para ver o catálogo completo sem filtro de time ou categoria.
- **Busca** por nome, descrição ou palavras-chave (tags) do produto.
- **Lista de produtos** com foto, nome, descrição e preço; filtros por time, categoria e busca.
- **Contato** da empresa (e-mail, telefone, endereço) visível na lateral da página — esses dados são configurados por você no painel.

### Carrinho

- Adicionar produtos ao carrinho escolhendo a **quantidade** (janela de confirmação antes de adicionar).
- Ver todos os itens, quantidades, valor unitário e totais.
- **Alterar quantidade** de cada item ou **remover** itens do carrinho.
- Total do pedido calculado automaticamente.
- O carrinho é mantido mesmo se o visitante fechar o navegador e voltar depois.

### Finalizar pedido

- O comprador informa: nome ou razão social, CNPJ, e-mail, telefone e endereço.
- O sistema valida o CNPJ automaticamente.
- Se o comprador já estiver cadastrado e logado, os dados são preenchidos automaticamente.
- Após finalizar, o pedido é registrado e o comprador recebe o **número do pedido** na tela.

---

## Área do cliente (comprador cadastrado)

Quem compra pode se cadastrar usando **CNPJ** e **senha** e ter uma área exclusiva.

### Cadastro e login

- **Novo cadastro**: nome, CNPJ, e-mail, telefone, endereço e senha. O CNPJ é validado.
- **Login** com CNPJ e senha para acessar a área do cliente.

### O que o cliente vê após entrar

- **Seus dados** (nome, CNPJ, contato, endereço).
- **Trocar a própria senha** quando quiser.
- **Lista de todos os pedidos** com número do pedido, status e data.
- **Detalhe de cada pedido**: itens, quantidades, preços e total.
- Na hora de fechar um novo pedido na loja, os dados do cadastro já vêm preenchidos.

---

## Painel administrativo (sua equipe)

Acesso restrito com **login e senha**. Quem tem acesso gerencia todo o sistema.

### Produtos

- Ver todos os produtos, com **busca** por nome ou descrição e filtros por time, categoria, status e disponibilidade.
- **Cadastrar** produto novo: nome, descrição, **tags** (palavras-chave para busca), preço, time, categoria e **foto** (formatos: jpg, png, bmp).
- **Editar** produto (todos os campos, inclusive trocar a foto).
- **Ativar ou desativar** produto (visível ou oculto na loja) direto na listagem.
- **Liberar ou bloquear** a venda do produto (disponível ou não para o comprador) direto na listagem.
- O sistema permite **remover** produto da loja mantendo o registro no sistema (para histórico); a listagem admin continua exibindo os produtos.

### Pedidos

- Ver **lista** de todos os pedidos e filtrar por status (carrinho aberto, fechado, finalizado).
- Abrir cada pedido e ver: **dados do cliente** (nome, CNPJ, telefone, e-mail, endereço), itens comprados, quantidades, valores e total.
- **Finalizar** o pedido quando a venda for concluída (marca o pedido como finalizado).

### Clientes

- Ver a **lista** de clientes e **buscar** por nome, CNPJ ou e-mail.
- Abrir cada cliente e ver os **dados cadastrais** (nome, CNPJ, telefone, e-mail, endereço).
- **Redefinir a senha** do cliente para a senha padrão (por exemplo, quando ele esqueceu e pede ajuda).

### Times e categorias

- **Times**: listar, cadastrar e editar os times (ex.: Bahia, Vitória) que aparecem no menu da loja; cada produto é vinculado a um time.
- **Categorias**: listar, cadastrar e editar as categorias de produtos usadas no menu da loja e nos filtros; cada produto pode ser vinculado a uma categoria.

### Dados da empresa

- Configurar **e-mail**, **telefone** e **endereço** que aparecem na loja para contato.

### Sua senha de administrador

- Alterar sua própria senha de acesso ao painel (senha atual, nova senha e confirmação).

---

## Relatórios e acompanhamento de vendas

No painel há um conjunto de **relatórios** para acompanhar as vendas. Eles consideram apenas pedidos já fechados ou finalizados.

### Visão geral (últimos 6 meses)

- **Vendas por mês**: quantos pedidos e quanto faturou em cada mês.
- **Pedidos por situação**: quantos pedidos em carrinho, fechados ou finalizados.
- **Produtos mais vendidos**: os 10 produtos mais vendidos em quantidade e em valor.

### Vendas em um período

- Você escolhe **data inicial** e **data final**.
- O sistema mostra as vendas mês a mês nesse período e o total de pedidos e faturamento.

### Produtos em um período

- Você escolhe **data inicial** e **data final**.
- O sistema lista os produtos mais vendidos nesse intervalo (até 20 itens), com quantidade e valor.

### Comparar dois períodos

- Você define **dois períodos** (cada um com data inicial e final).
- O sistema mostra, para cada período: total de pedidos, faturamento e os produtos mais vendidos.
- Assim você compara, por exemplo, um mês com outro ou uma campanha com outra.

---

## Resumo para o cliente

| Onde | O que oferece |
|------|----------------|
| **Loja** | Página inicial com banners e lançamentos; menu por time e categoria; opção “Todos os produtos”; busca por nome, descrição ou tags; carrinho com alteração de quantidade e remoção de itens; checkout com validação de CNPJ; contato da empresa. |
| **Área do cliente** | Cadastro e login por CNPJ; visualização e atualização dos dados; troca de senha; lista de pedidos com status e data; detalhe de cada pedido (itens e totais); dados preenchidos automaticamente no checkout quando logado. |
| **Painel admin** | Produtos (cadastro com nome, descrição, tags, preço, time, categoria e foto; ativar/desativar e disponibilidade na listagem); pedidos (lista, detalhe, finalizar); clientes (lista, busca, dados, redefinir senha); times e categorias (listar, cadastrar, editar); dados de contato da empresa; alterar senha do admin. |
| **Relatórios** | Visão geral (últimos 6 meses): vendas por mês, pedidos por status, produtos mais vendidos. Vendas e produtos em período escolhido. Comparativo entre dois períodos. |

---

*Documento voltado ao cliente. Sem detalhes técnicos de implementação.*

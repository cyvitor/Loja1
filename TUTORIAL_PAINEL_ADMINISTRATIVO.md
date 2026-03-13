# Tutorial — Painel Administrativo Fanáticos

Este guia explica, passo a passo, como usar a área de administração do sistema (painel). Use-o para gerenciar produtos, pedidos, clientes e acompanhar as vendas.

---

## 1. Acessar o painel

1. No navegador, abra o endereço do site e vá até a **página de login do painel** (geralmente algo como: *endereço-do-site/ssa* ou *endereço-do-site/ssa/login*).
2. Informe seu **Login** e **Senha** de administrador.
3. Clique em **Entrar**.
4. Se os dados estiverem corretos, você será levado ao painel. No canto superior direito aparecem seu usuário e o botão **Sair**.

**Dica:** O link “← Voltar para a loja” leva você de volta ao site da loja (área do comprador).

---

## 2. Menu do painel

No topo da tela ficam os itens de navegação:

- **Início** — volta para a primeira tela do painel (Produtos).
- **Produtos** — cadastro e listagem de produtos.
- **Pedidos** — lista e detalhes dos pedidos.
- **Clientes** — lista de clientes e redefinição de senha.
- **Times** — cadastro de times (ex.: Bahia, Vitória).
- **Categorias** — cadastro de categorias de produtos.
- **BI** — ao clicar, abre um submenu com:
  - Relatórios
  - Vendas por período
  - Produtos por período
  - Comparativo
- **Dados da empresa** — e-mail, telefone e endereço exibidos na loja.
- **Alterar senha** — trocar a senha do seu usuário admin.

---

## 3. Produtos

### 3.1 Ver a lista de produtos

1. Clique em **Produtos** no menu.
2. Você verá uma tabela com: **Foto**, **Nome**, **Valor**, **Status** (Visível/Oculto), **Disponível** (Sim/Não) e um link **Editar**.
3. Use o campo **Buscar...** para filtrar por nome ou descrição.
4. Clique em **Adicionar produto** para cadastrar um novo item.

### 3.2 Cadastrar um produto novo

1. Em **Produtos**, clique em **Adicionar produto**.
2. Preencha:
   - **Nome** — obrigatório.
   - **Descrição** — texto que aparece na loja.
   - **Tags** — palavras-chave que ajudam na busca (opcional).
   - **Valor (R$)** — preço (use vírgula para centavos, ex.: 29,90).
   - **Time** — selecione o time do produto (ex.: Bahia).
   - **Categoria** — selecione a categoria (ou “Nenhuma”).
   - **Foto** — escolha uma imagem (jpg, png ou bmp). Tamanho sugerido: 471 x 257 pixels.
3. Clique em **Salvar** para criar o produto. Você voltará à lista de produtos.

### 3.3 Editar um produto

1. Na lista de **Produtos**, clique em **Editar** na linha do produto.
2. Altere os campos desejados (nome, descrição, tags, valor, time, categoria, foto).
3. Clique em **Salvar**. Para desistir, use **Cancelar**.

### 3.4 Deixar produto visível ou oculto (Status)

- Na lista, na coluna **Status**, aparece **Visível** ou **Oculto**.
- Clique nesse botão para **alternar**: se estiver “Visível”, passa a “Oculto” e vice-versa.
- Produto **oculto** não aparece na loja para o comprador.

### 3.5 Liberar ou bloquear a venda (Disponível)

- Na coluna **Disponível** aparece **Sim** ou **Não**.
- Clique para **alternar**: “Sim” = pode ser comprado; “Não” = não pode ser adicionado ao carrinho (mas continua cadastrado).

---

## 4. Pedidos

### 4.1 Ver a lista de pedidos

1. Clique em **Pedidos** no menu.
2. A tabela mostra: **Código**, **Status** e **Data** de cada pedido.
3. Cores ou estilos diferentes podem indicar o status (por exemplo: Carrinho, Fechado, Finalizado).

### 4.2 Ver detalhes de um pedido

1. Na lista de **Pedidos**, clique em **Visualizar** na linha do pedido.
2. Serão exibidos:
   - Dados do cliente (nome, CNPJ, telefone, e-mail, endereço).
   - Lista de itens (produto, quantidade, valor, subtotal).
   - **Total** do pedido.

### 4.3 Finalizar um pedido

- Pedidos com status **Fechado** (em andamento) exibem o botão **Finalizar**.
1. Clique em **Visualizar** para conferir o pedido.
2. Se estiver tudo certo, clique em **Finalizar** (na lista ou no detalhe, conforme a tela).
3. O status passará a **Finalizado**. Esses pedidos entram nos relatórios de vendas (BI).

---

## 5. Clientes

### 5.1 Ver e buscar clientes

1. Clique em **Clientes** no menu.
2. A tabela mostra: **ID**, **Nome**, **CNPJ**, **E-mail**, **Tel** e um botão **Alterar senha**.
3. Use o campo **Buscar...** para filtrar por nome, CNPJ ou e-mail (a lista é atualizada conforme você digita ou ao buscar).

### 5.2 Redefinir a senha de um cliente

1. Na lista de **Clientes**, localize o cliente.
2. Clique em **Alterar senha**.
3. Confirme na mensagem que aparece (a senha será alterada para o valor padrão, por exemplo *fanaticosbahia*).
4. Após a confirmação do sistema, avise o cliente da nova senha para ele acessar a área do cliente.

---

## 6. Times

1. Clique em **Times** no menu.
2. Você verá a lista de times cadastrados (ex.: Bahia, Vitória).
3. Para **adicionar**: digite o nome no campo e clique em **Adicionar** (ou **Adicionar time**).
4. Para **editar**: clique em **Editar** na linha do time, altere o nome e confirme (por exemplo, **Atualizar**).
5. Os times aparecem no menu da loja e são usados ao cadastrar produtos.

---

## 7. Categorias

1. Clique em **Categorias** no menu.
2. Você verá a lista de categorias (ex.: Camisas, Acessórios).
3. Para **adicionar**: digite o nome da categoria e clique em **Adicionar** (ou **Adicionar categoria**).
4. Para **editar**: clique em **Editar** na linha, altere o nome e confirme (por exemplo, **Atualizar**).
5. As categorias aparecem no menu da loja e podem ser escolhidas ao cadastrar produtos.

---

## 8. Dados da empresa

Esses dados são exibidos na loja (lateral ou rodapé) para o comprador entrar em contato.

1. Clique em **Dados da empresa** no menu.
2. Preencha ou altere:
   - **E-mail**
   - **Telefone**
   - **Endereço**
3. Clique em **Salvar**.
4. Uma mensagem confirmará se os dados foram atualizados com sucesso.

---

## 9. Relatórios (BI)

Os relatórios consideram apenas pedidos **Fechados** ou **Finalizados** (não carrinhos abandonados).

### 9.1 Relatórios (visão geral)

1. No menu, clique em **BI** e depois em **Relatórios**.
2. Você verá:
   - **Pedidos por status** — quantidade em cada etapa (Carrinho, Fechado, Finalizado), às vezes com barras ou percentuais.
   - **Vendas por mês** — últimos 6 meses: quantidade de pedidos e valor total por mês.
   - **Produtos mais vendidos** — os 10 produtos mais vendidos em quantidade e valor (pedidos finalizados).

Não é necessário informar datas; os dados são carregados automaticamente.

### 9.2 Vendas por período

1. Clique em **BI** e depois em **Vendas por período**.
2. Informe **Data início** e **Data fim** (no formato da tela, em geral ano-mês-dia).
3. Clique em **Buscar**.
4. O sistema mostrará as vendas mês a mês no período e o total de pedidos e faturamento.

**Atenção:** A data de início deve ser anterior ou igual à data de fim.

### 9.3 Produtos por período

1. Clique em **BI** e depois em **Produtos por período**.
2. Informe **Data início** e **Data fim**.
3. Clique em **Buscar**.
4. Será exibida a lista dos produtos mais vendidos nesse intervalo (até 20 itens), com quantidade e valor.

### 9.4 Comparativo entre dois períodos

1. Clique em **BI** e depois em **Comparativo**.
2. Informe as datas do **Primeiro período** (início e fim) e do **Segundo período** (início e fim).
3. Clique em **Buscar** (ou equivalente).
4. O sistema mostrará, para cada período: total de pedidos, faturamento e produtos mais vendidos, permitindo comparar dois meses ou duas campanhas.

---

## 10. Alterar sua senha (administrador)

1. Clique em **Alterar senha** no menu.
2. Preencha:
   - **Senha atual**
   - **Nova senha**
   - **Confirmar nova senha**
3. Clique em **Alterar senha**.
4. Se a senha atual estiver correta e as duas novas forem iguais, uma mensagem confirmará a alteração. Use a nova senha no próximo login.

---

## 11. Sair do painel

- No canto superior direito, clique em **Sair**.
- Você será deslogado e, em geral, redirecionado para a tela de login do painel. Para entrar de novo, use seu login e senha.

---

*Tutorial do painel administrativo — Fanáticos Licenciados. Em caso de dúvidas, consulte o suporte ou o documento de funcionalidades (FUNCIONALIDADES.md).*

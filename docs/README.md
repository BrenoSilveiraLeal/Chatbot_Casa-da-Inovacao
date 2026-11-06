# Casa da Inovação — Central de Comunicados (demo limpa)

Dashboard demonstrativo para preparar comunicados educacionais destinados a contatos que autorizaram o recebimento de mensagens.

> **Recriação independente**: o código-fonte do aplicativo Windows original **não foi recuperado**. Este projeto não é uma atualização binária do `Casa-da-Inovacao-WhatsApp-v5.1.10.exe`; é uma alternativa nova, limpa e auditável, criada a partir dos requisitos informados.

## Como usar
1. Abra `index.html` em um navegador atualizado (Chrome/Edge/Firefox).
2. Adicione contatos autorizados manualmente ou importe um CSV temporário.
3. Redija o comunicado e escolha um destinatário.
4. Clique em **Abrir WhatsApp**: abre um link oficial `wa.me` com o texto preenchido. **O envio final exige confirmação manual no WhatsApp.**
5. Use **Limpar toda a sessão** para apagar os dados carregados da memória da página.

Exemplo de CSV (NÃO use dados reais no repositório):

```csv
nome,telefone,autorizado
```

## Privacidade e segurança
- Zero banco de dados, cookies, `localStorage`, `sessionStorage`, IndexedDB, telemetria e chamadas a servidores próprios.
- Nenhuma agenda pré-carregada e nenhum nome ou telefone real incluído.
- Não coleta, exibe nem mantém histórico de chamadas, conversas ou mensagens enviadas.
- Nenhum acesso à sessão do WhatsApp Web, QR de autenticação, tokens ou credenciais.
- Exige confirmação de consentimento ao incluir destinatário; importações sem `autorizado=sim` são ignoradas.
- Bloqueia duplicatas, mascara telefones na tabela e valida entradas básicas.
- Não há envio em massa, agendamento automático, simulação de digitação, intervalos aleatórios ou evasão de bloqueios.
- Dados carregados existem somente na memória da aba; recarregar a página apaga a sessão (o WhatsApp é um serviço externo e pode tratar a mensagem segundo suas próprias políticas caso o usuário prossiga).

### Limitações
O link `wa.me` não garante entrega, autorização da conta ou imunidade a bloqueios. Para uma operação com disparos comerciais e maior escala, avaliar a **WhatsApp Business Platform / Cloud API oficial**, opt-in, templates aprovados quando necessários e custos de uso. Não adicione dados reais de alunos ou funcionários ao GitHub. Para dados pessoais em uso operacional, faça avaliação de privacidade e controle de acesso adequados.

## Publicação no GitHub
Crie um repositório e publique **somente** os arquivos `index.html`, `styles.css`, `app.js`, `README.md` e `.gitignore`. Não publique o `.exe` antigo, arquivos `userData`, sessões, logs, capturas com pessoas, contatos, chats ou backups.

```bash
git init
git add index.html styles.css app.js README.md .gitignore
git commit -m "feat: dashboard de comunicados demonstrativo e privado"
```

Este projeto não é afiliado à Meta ou ao WhatsApp.

## Executável para Windows (versão limpa)
O arquivo `Casa-da-Inovacao-Dashboard-Limpo.exe` é um aplicativo Windows x64 independente, compilado em Go com os arquivos HTML, CSS e JS incorporados. Ao abrir, inicia um servidor HTTP apenas em `127.0.0.1`, escolhe uma porta livre e abre o dashboard no navegador padrão. **Não comunica com um servidor remoto próprio, não armazena dados de alunos, histórico de conversas ou credenciais**; o navegador acessa somente o site do WhatsApp ao clicar voluntariamente no link de envio. Feche a janela de console para encerrar o servidor. Por precaução, o programa também termina após duas horas.

O executável foi gerado para Windows x64, mas **não foi possível testá-lo em uma máquina Windows neste ambiente**. A interface embutida foi testada via servidor local em Linux. O código do iniciador está em `desktop/main.go`; para recompilar, instale Go e execute, na pasta `desktop`:

```bash
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o Casa-da-Inovacao-Dashboard-Limpo.exe .
```

O executável não tem assinatura digital; o Windows SmartScreen poderá exibir um aviso. Não execute o instalador antigo do projeto esperando obter a versão limpa.

# Quiz da virada

Quiz de festa: o painel aparece na TV, cada convidado responde pelo próprio celular e o ranking é atualizado sozinho depois de cada pergunta.

- **TV / computador:** `https://cainaq.github.io/quiz-da-virada/`
- **Celulares:** pelo QR code que aparece na TV (sem cadastro e sem aplicativo)

## Configuração (uma vez só)

### 1. Criar o projeto no Firebase

1. Entre em <https://console.firebase.google.com> com a sua conta Google e crie um projeto (pode desativar o Google Analytics). Fique no plano gratuito, **Spark**.
2. Abra **Authentication**, clique em começar e, em *Método de login*, ative **Anônimo**.
3. Abra **Realtime Database** (não é o Firestore), clique em criar banco de dados e escolha o **modo bloqueado**.
4. Na aba **Regras** do Realtime Database, apague tudo, cole o conteúdo de [`regras-firebase.json`](regras-firebase.json) e publique.

### 2. Ligar o jogo ao Firebase

1. Nas **Configurações do projeto** (engrenagem), em *Seus aplicativos*, adicione um app da **Web** (`</>`). Não precisa ativar o Hosting.
2. O Firebase mostra um `firebaseConfig`. Copie os valores para o arquivo [`config.js`](config.js), usando o lápis de edição do GitHub, e salve com *Commit changes*.
3. Confira se o `databaseURL` está preenchido. Se não aparecer, copie o endereço que fica no topo da página do Realtime Database.

Esses valores não são senha e podem ficar públicos: quem protege os dados são as regras do banco.

### 3. Publicar a página

No repositório: **Settings > Pages > Deploy from a branch**, escolha `main` e `/ (root)` e salve. Em alguns minutos o endereço da TV funciona.

## Como jogar

1. Abra o endereço no computador ligado à TV e cadastre os nomes em **Participantes**. Clique em um avatar para mudar o visual ou enviar uma foto.
2. Cada pessoa lê o QR code e escolhe o próprio avatar.
3. Clique em **Começar**. A pergunta fecha quando todos respondem ou o tempo acaba; depois aparecem a resposta e o ranking.
4. Clique em **Próxima pergunta**. No fim, aparece o pódio.

**Pontos:** fácil 100, médio 200, difícil 300, mais até 50 pela rapidez (dá para desligar). A última pergunta vale o dobro. O jogo começa pelas fáceis e termina nas difíceis; o nível de cada pergunta é escolhido em **Perguntas**.

**Quem não tem celular** pode jogar em dupla: cadastre um avatar como "Ana e Theo".

Nomes, fotos e perguntas ficam salvos no navegador do computador da TV, então use sempre o mesmo.

## Depois da festa

Os nomes e as fotos enviados ficam no Realtime Database. Para apagar, abra o banco no console do Firebase e exclua o nó `salas`.

## Arquivos

| Arquivo | Função |
|---|---|
| `index.html`, `tv.js` | Tela da TV: painel, perguntas, pontos e ranking |
| `jogar.html`, `celular.js` | Tela do celular |
| `perguntas.js` | Perguntas iniciais (também editáveis na própria tela) |
| `config.js` | Configuração do Firebase |
| `rede.js` | Conexão com o Firebase |
| `regras-firebase.json` | Regras de segurança do banco |
| `lib/` | Firebase (Apache 2.0) e qrcode-generator (MIT) |

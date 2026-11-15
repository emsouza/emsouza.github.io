# emsouza.github.io

Site pessoal e site de atualização (p2) dos plugins **WildFly Tools** e
**Path Tools** para Eclipse, publicado com GitHub Pages.

- Site: <https://emsouza.github.io/>
- Update site do Path Tools: <https://emsouza.github.io/updates/pathtools/>
- Update site do WildFly Tools: <https://emsouza.github.io/updates/wildfly-tools/>

## Como funciona

O repositório contém apenas o site estático (HTML, CSS e JavaScript, sem etapa
de build). O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)
faz três coisas a cada publicação:

1. Resolve a revisão atual dos repositórios
   [`emsouza/pathtools`](https://github.com/emsouza/pathtools) e
   [`emsouza/wildfly-tools`](https://github.com/emsouza/wildfly-tools).
2. Compila os plugins com Maven/Tycho e copia os repositórios p2 gerados para
   `_site/updates/pathtools/` e `_site/updates/wildfly-tools/`.
3. Publica o conteúdo de `_site/` no GitHub Pages.

As builds ficam em cache pela revisão do código do plugin. Uma alteração no site
não recompila os plugins nem altera as versões publicadas; uma build nova só
aparece quando o repositório do plugin muda (ou quando o cache é descartado).

O workflow roda em pushes para `main`, em execuções manuais e semanalmente
(segunda-feira, 06:00 UTC). Não é necessário nenhum token pessoal: o deploy usa
o `GITHUB_TOKEN` do próprio repositório.

## Primeira publicação

O repositório remoto precisa se chamar exatamente `emsouza.github.io` para o
GitHub Pages usar a URL raiz.

1. Crie o repositório `emsouza/emsouza.github.io` no GitHub (pode ser público e
   vazio, sem README).
2. Envie este projeto:

   ```bash
   git remote add origin git@github.com:emsouza/emsouza.github.io.git
   git add .
   git commit -m "site e update sites dos plugins"
   git push -u origin main
   ```

3. No GitHub, abra **Settings › Pages** e, em **Build and deployment › Source**,
   selecione **GitHub Actions**.
4. Abra a aba **Actions** e acompanhe o workflow **Publicar site e update
   sites**. A primeira execução compila os dois plugins e pode levar alguns
   minutos.
5. Quando o deploy terminar, acesse <https://emsouza.github.io/>.

Se o GitHub Pages ainda não estiver habilitado, o passo
**Configurar GitHub Pages** do workflow falha; habilite a fonte
**GitHub Actions** e execute o workflow novamente.

## Estrutura

```
.
├── index.html                     # página inicial
├── plugins/
│   ├── index.html                 # lista de plugins
│   ├── pathtools/index.html       # página do Path Tools
│   └── wildfly-tools/index.html   # página do WildFly Tools
├── blog/index.html                # índice do blog (sem posts por enquanto)
├── assets/
│   ├── style.css
│   ├── app.js                     # tema, botões de copiar e manifesto
│   └── favicon.svg
├── 404.html
├── .nojekyll
└── .github/workflows/deploy.yml
```

O diretório `_site/` e os diretórios `updates/` são gerados pelo workflow e não
devem ser commitados.

## Desenvolvimento local

Como o site usa caminhos absolutos (`/assets/...`), sirva a raiz por HTTP:

```bash
python3 -m http.server 8000
```

Depois abra <http://localhost:8000>. Sem o manifesto
`/updates/manifest.json`, os blocos de versão e data ficam ocultos — é o
comportamento esperado em pré-visualização local.

## Adicionar um post no blog

1. Crie uma pasta com o slug do post, por exemplo `blog/meu-post/`.
2. Copie a estrutura de `blog/index.html` para `blog/meu-post/index.html` e
   ajuste o título, a descrição e o conteúdo.
3. Adicione o post à lista em `blog/index.html` (a classe `.post-list` e
   `.post-card` já estão prontas no CSS).
4. Faça commit e push: o GitHub Pages publica automaticamente.

## Atualizar os plugins publicados

- **Nova versão do plugin:** faça o push no repositório do plugin. O próximo
  deploy do site detecta a revisão nova, compila o plugin e publica o update
  site correspondente.
- **Republicar sem mudança de código:** execute o workflow manualmente
  (**Actions › Publicar site e update sites › Run workflow**). O cache evita
  recompilar; para forçar uma build nova, altere
  `PLUGIN_CACHE_VERSION` em `.github/workflows/deploy.yml` (`v1` → `v2`).
- **Mudança apenas no site:** faça o push. O deploy restaura as builds do cache
  e publica o site novo rapidamente.

## Personalização

- Nome, textos e links: edite os arquivos HTML. O nome exibido é `emsouza`.
- Cores e tipografia: variáveis CSS no topo de `assets/style.css`.
- Tema claro/escuro: detectado pelo sistema e alternável no botão do cabeçalho.
- Para usar um domínio próprio, adicione um arquivo `CNAME` e configure o DNS.

## WildFly Tools e as releases do Eclipse

O `wildfly-tools` tem perfis Maven para compilar contra o Eclipse 2026-06
(padrão), 2026-09 e 2026-12:

```bash
mvn clean install                          # 2026-06 (padrão)
mvn clean install -Peclipse-2026-09        # 2026-09
mvn clean install -Peclipse-2026-12        # 2026-12
```

O site publica apenas a build padrão, compilada contra o **2026-06**. Essa é a
build com os menores requisitos: o BREE é Java 21 e as versões mínimas dos
bundles vêm da release mais antiga, então ela é aceita pelas três releases. As
builds de 2026-09 e 2026-12 trocam o target platform e servem para validar a
compatibilidade com as releases mais novas.

Publicar um update site por release também é possível, mas tem custos: o deploy
passa a compilar o WildFly Tools três vezes, o usuário precisa escolher a URL
certa e as features têm os mesmos IDs nos três repositórios. Se isso for
necessário, gere `_site/updates/wildfly-tools/2026-06/`, `2026-09/` e `2026-12/`
com cache por release e exponha as três URLs na página do plugin.

## Solução de problemas

- **Página 404 depois do deploy:** confirme que a origem do Pages está em
  **GitHub Actions** e que o workflow terminou com sucesso.
- **Eclipse não encontra o update site:** verifique se
  `https://emsouza.github.io/updates/<plugin>/content.jar` e `artifacts.jar`
  respondem. O diretório raiz do repositório p2 contém um `index.html` de
  redirecionamento, que não interfere no p2.
- **Atualização não aparece:** confira em **Help › About Eclipse IDE ›
  Installation Details** a versão instalada e use **Help › Check for Updates**.
  Cada build publicada tem um qualificador de versão novo.
- **Build do WildFly Tools demorada ou falhando:** o workflow executa
  `mvn -B -ntp clean install` no repositório do plugin. Verifique os logs da
  aba **Actions**; falhas no projeto do plugin impedem a publicação do site.
  O workflow fixa o Maven 3.9.9 porque o Tycho 5.0.3 usado pelo WildFly Tools
  falha com o Maven 3.10.0 pré-instalado no runner (erro
  `Invalid Collect Request`). Ao atualizar o Tycho do plugin, a fixação pode ser
  removida.
- **Cache de build antigo:** o cache é imutável por revisão. Se precisar
  reconstruir a mesma revisão, incremente `PLUGIN_CACHE_VERSION`.

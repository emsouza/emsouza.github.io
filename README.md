# emsouza.github.io

Site pessoal e site de atualização (p2) dos plugins **WildFly Tools** e
**Path Tools** para Eclipse, publicado com GitHub Pages.

- Site: <https://emsouza.github.io/>
- Update site do Path Tools: <https://emsouza.github.io/updates/pathtools/>
- Update sites do WildFly Tools, por release do Eclipse:
  - 2026-06: <https://emsouza.github.io/updates/wildfly-tools/2026-06/>
  - 2026-09: <https://emsouza.github.io/updates/wildfly-tools/2026-09/>
  - 2026-12: <https://emsouza.github.io/updates/wildfly-tools/2026-12/>

## Como funciona

O repositório contém apenas o site estático (HTML, CSS e JavaScript, sem etapa
de build). O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)
faz três coisas a cada publicação:

1. Resolve a revisão atual dos repositórios
   [`emsouza/pathtools`](https://github.com/emsouza/pathtools) e
   [`emsouza/wildfly-tools`](https://github.com/emsouza/wildfly-tools).
2. Compila os plugins com Maven/Tycho: o Path Tools uma vez e o WildFly Tools
   uma vez por release do Eclipse (2026-06 e 2026-09 com JDK 21, 2026-12 com
   JDK 25), em jobs paralelos.
3. Copia os repositórios p2 para `_site/updates/pathtools/` e
   `_site/updates/wildfly-tools/<release>/` e publica `_site/` no GitHub Pages.

As builds ficam em cache pela revisão do código do plugin — no caso do WildFly
Tools, a chave inclui também a release do Eclipse. Uma alteração no site não
recompila os plugins nem altera as versões publicadas; uma build nova só aparece
quando o repositório do plugin muda (ou quando o cache é descartado).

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
   sites**. A primeira execução compila os dois plugins (o WildFly Tools três
   vezes) e pode levar vários minutos.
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
devem ser commitados. O deploy monta `_site/updates/pathtools/` e
`_site/updates/wildfly-tools/{2026-06,2026-09,2026-12}/`.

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
  site correspondente. No WildFly Tools, as três releases são recompiladas.
- **Republicar sem mudança de código:** execute o workflow manualmente
  (**Actions › Publicar site e update sites › Run workflow**). O cache evita
  recompilar; para forçar builds novas, altere `PLUGIN_CACHE_VERSION` em
  `.github/workflows/deploy.yml` (`v2` → `v3`).
- **Mudança apenas no site:** faça o push. O deploy restaura as builds do cache
  e publica o site novo rapidamente.

## Personalização

- Nome, textos e links: edite os arquivos HTML. O nome exibido é `emsouza`.
- Cores e tipografia: variáveis CSS no topo de `assets/style.css`.
- Tema claro/escuro: detectado pelo sistema e alternável no botão do cabeçalho.
- Para usar um domínio próprio, adicione um arquivo `CNAME` e configure o DNS.

## WildFly Tools e as releases do Eclipse

O `wildfly-tools` tem perfis Maven que trocam o target platform para cada release
do Eclipse:

```bash
mvn clean install -Peclipse-2026-06        # 2026-06 (4.40) — JDK 21
mvn clean install -Peclipse-2026-09        # 2026-09 (4.41) — JDK 21
mvn clean install -Peclipse-2026-12        # 2026-12 (4.42) — JDK 25
```

O site publica **um update site por release**, com as três builds geradas a
partir da mesma revisão do código:

- `/updates/wildfly-tools/2026-06/` — build contra o Eclipse 2026-06, JDK 21.
- `/updates/wildfly-tools/2026-09/` — build contra o Eclipse 2026-09, JDK 21.
- `/updates/wildfly-tools/2026-12/` — build contra o Eclipse 2026-12, JDK 25.

As features têm os mesmos IDs nos três repositórios. Por isso a página do plugin
orienta o usuário a registrar **apenas** o update site da release que ele usa:
o p2 não deve enxergar duas versões da mesma feature ao mesmo tempo. O manifesto
`/updates/manifest.json` expõe a versão publicada em cada release.

O workflow usa uma matrix (`2026-06`/JDK 21, `2026-09`/JDK 21, `2026-12`/JDK 25)
e um cache por release. Adicionar uma release nova exige:

1. Criar o perfil `eclipse-<release>` e o target platform correspondente no
   repositório do plugin.
2. Incluir a release na matrix de `wildfly`, na lista `releases` do passo
   **Montar o site** e na página `plugins/wildfly-tools/index.html`.
3. Ajustar o JDK da matrix se a release exigir uma versão diferente.

## Solução de problemas

- **Página 404 depois do deploy:** confirme que a origem do Pages está em
  **GitHub Actions** e que o workflow terminou com sucesso.
- **Eclipse não encontra o update site:** verifique se
  `https://emsouza.github.io/updates/pathtools/content.jar`,
  `https://emsouza.github.io/updates/wildfly-tools/2026-06/content.jar` (e as
  demais releases) respondem. O `index.html` de redirecionamento na raiz do
  repositório p2 não interfere no p2.
- **Atualização não aparece:** confira em **Help › About Eclipse IDE ›
  Installation Details** a versão instalada e use **Help › Check for Updates**.
  Cada build publicada tem um qualificador de versão novo. Confirme também que
  você está usando o update site da release correta.
- **Build do WildFly Tools demorada ou falhando:** o workflow executa
  `mvn -B -ntp clean install -Peclipse-<release>` no repositório do plugin,
  com o JDK definido na matrix. Verifique os logs do job da release na aba
  **Actions**; falhas em uma release não impedem as outras (a matrix usa
  `fail-fast: false`), mas impedem o deploy.
  O workflow fixa o Maven 3.9.9 porque o Tycho 5.0.3 usado pelo WildFly Tools
  falha com o Maven 3.10.0 pré-instalado no runner (erro
  `Invalid Collect Request`). Ao atualizar o Tycho do plugin, a fixação pode ser
  removida.
- **Cache de build antigo:** o cache é imutável por revisão e release. Se
  precisar reconstruir a mesma revisão, incremente `PLUGIN_CACHE_VERSION`.
